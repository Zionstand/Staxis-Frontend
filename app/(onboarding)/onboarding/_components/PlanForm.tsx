"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, X } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { PlanSummary, type BillingCycle } from "./PlanSummary";
import { BundleSection, type BundleInfo } from "./BundleSection";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAuth } from "@/store/useAuth";
import type { User } from "@/store/useAuth";
import {
  paymentErrorMessage,
  openPaystackCheckout,
  readPaymentReference,
  WELCOME_FLAG,
} from "@/lib/payment-checkout";
import {
  BILLING_DISCOUNTS,
  BILLING_MULTIPLIERS,
  BILLING_OPTIONS,
  PER_LABEL,
  naira,
} from "@/lib/billing-cycle";
import { bundleIdFor, computeTotals } from "@/lib/pricing";
import { bankTransferAvailable, type BankTransfer } from "@/lib/bank-transfer";
import { BankTransferCard } from "@/components/billing/BankTransferCard";

/** The in-progress plan choice, kept so a refresh doesn't lose it. */
const DRAFT_KEY = "staxis_onboarding_plan_draft";

type PlanDraft = {
  selectedPlans: Record<string, string>;
  billingCycle: BillingCycle;
  activeBundle: BundleInfo | null;
};

const ticketMessage = (error: unknown, fallback: string) => {
  const message = (
    error as { response?: { data?: { message?: string | string[] } } }
  )?.response?.data?.message;
  return (Array.isArray(message) ? message[0] : message) || fallback;
};

interface ApiPlan {
  id: string;
  name: string;
  price: number;
  setupFee?: number;
  forLabel: string;
  features: string[];
  highlight: boolean;
  isCustom: boolean;
  responseTime: string;
  paystackMonthlyId?: string;
}

interface ApiTrack {
  id: string;
  label: string;
  color: string;
  title: string;
  subtitle: string;
  plans: ApiPlan[];
}

export const PlanForm = ({
  onFinish,
  onBack,
}: {
  onFinish: () => void;
  onBack: () => void;
}) => {
  const { setUser } = useAuth();
  const handledReference = useRef<string | null>(null);
  const [tracks, setTracks] = useState<ApiTrack[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(true);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  // trackId → planId
  const [selectedPlans, setSelectedPlans] = useState<Record<string, string>>(
    {},
  );
  const [pending, setPending] = useState(false);
  const [showAuditBanner, setShowAuditBanner] = useState(true);
  // Tracks the active bundle — its bundlePrice overrides sum-of-plans as the base price
  const [activeBundle, setActiveBundle] = useState<BundleInfo | null>(null);

  const [transfer, setTransfer] = useState<BankTransfer | null>(null);
  const [transferAvailable, setTransferAvailable] = useState(false);

  // The invoice option only shows where the API has bank details set up.
  useEffect(() => {
    let live = true;
    void bankTransferAvailable().then((ok) => {
      if (live) setTransferAvailable(ok);
    });
    return () => {
      live = false;
    };
  }, []);
  const [draftLoaded, setDraftLoaded] = useState(false);

  // Map audit-recommended plan ids onto tracks. Returns true if any applied.
  const applyAuditPlans = (raw: string | null, allTracks: ApiTrack[]) => {
    if (!raw) return false;
    try {
      const recommendedPlanIds: string[] = JSON.parse(raw);
      const prefilled: Record<string, string> = {};
      for (const track of allTracks) {
        const match = track.plans.find((p) =>
          recommendedPlanIds.includes(p.id),
        );
        if (match) prefilled[track.id] = match.id;
      }
      if (Object.keys(prefilled).length === 0) return false;
      setActiveBundle(null);
      setSelectedPlans(prefilled);
      setShowAuditBanner(false);
      toast.info("Plans pre-selected based on your audit results.");
      return true;
    } catch {
      return false;
    } finally {
      localStorage.removeItem("auditRecommendedPlans");
    }
  };

  useEffect(() => {
    api
      .get("/plans")
      .then(async (res) => {
        setTracks(res.data);
        let restored = false;

        // Pre-fill selections if user came from the home page checkout flow
        const saved = localStorage.getItem("care_pending_checkout");
        if (saved) {
          try {
            const {
              selectedPlansByTrack,
              billingCycle: savedCycle,
              activeBundle: savedBundle,
            } = JSON.parse(saved) as {
              selectedPlansByTrack: Record<string, { id: string }>;
              billingCycle: BillingCycle;
              activeBundle?: BundleInfo | null;
            };
            const prefilled: Record<string, string> = {};
            for (const [trackId, plan] of Object.entries(
              selectedPlansByTrack,
            )) {
              prefilled[trackId] = plan.id;
            }
            setSelectedPlans(prefilled);
            setBillingCycle(savedCycle);
            // Only a bundle saved with its plan list can be priced as a bundle.
            if (savedBundle?.planIds) setActiveBundle(savedBundle);
            restored = true;
            toast.info("Your plan selection has been restored.");
          } catch {
            // malformed — ignore
          } finally {
            localStorage.removeItem("care_pending_checkout");
          }
        }

        // Pre-fill from audit recommendations
        if (!restored) {
          restored = applyAuditPlans(
            localStorage.getItem("auditRecommendedPlans"),
            res.data as ApiTrack[],
          );
        }

        // Otherwise pick up where this client left off before a refresh.
        if (!restored) {
          try {
            const draft = JSON.parse(
              localStorage.getItem(DRAFT_KEY) ?? "null",
            ) as PlanDraft | null;
            if (
              draft?.selectedPlans &&
              Object.keys(draft.selectedPlans).length > 0
            ) {
              restored = true;
              setSelectedPlans(draft.selectedPlans);
              if (draft.billingCycle) setBillingCycle(draft.billingCycle);
              if (draft.activeBundle?.planIds)
                setActiveBundle(draft.activeBundle);
            }
          } catch {
            // malformed: ignore
          }
        }

        // No draft here (another device, or an invoice was already requested):
        // use the plans saved on the account.
        if (!restored) {
          try {
            const { data: saved } = await api.get<{
              company?: {
                plans?: { id: string }[];
                subscriptionType?: string;
              } | null;
            }>("/user/dashboard");
            const ids = saved?.company?.plans?.map((p) => p.id) ?? [];
            const prefilled: Record<string, string> = {};
            for (const track of res.data as ApiTrack[]) {
              const match = track.plans.find((p) => ids.includes(p.id));
              if (match) prefilled[track.id] = match.id;
            }
            if (Object.keys(prefilled).length > 0) {
              setSelectedPlans(prefilled);
              const cycle = BILLING_OPTIONS.find(
                (o) => o.value === saved?.company?.subscriptionType,
              )?.value;
              if (cycle) setBillingCycle(cycle);
            }
          } catch {
            // Not fatal: the client picks plans again.
          }
        }
        setDraftLoaded(true);
      })
      .catch(() => toast.error("Failed to load plans"))
      .finally(() => setLoadingTracks(false));
  }, []);

  // The audit opens in a new tab. When it finishes there, it writes its
  // recommendations to localStorage, which fires this event here, so the
  // client comes back to this tab with the plans already chosen.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "auditRecommendedPlans" && e.newValue) {
        applyAuditPlans(e.newValue, tracks);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [tracks]);

  // Save the choice as it changes (after the first restore, so an empty
  // initial state never overwrites a saved draft).
  useEffect(() => {
    if (!draftLoaded) return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          selectedPlans,
          billingCycle,
          activeBundle,
        } satisfies PlanDraft),
      );
    } catch {
      // storage full or blocked: the draft is a convenience only
    }
  }, [draftLoaded, selectedPlans, billingCycle, activeBundle]);

  const activeTrack = tracks[activeTrackIndex];

  const togglePlan = (trackId: string, planId: string) => {
    // Any manual change exits bundle pricing mode
    setActiveBundle(null);
    setSelectedPlans((prev) => {
      if (prev[trackId] === planId) {
        const next = { ...prev };
        delete next[trackId];
        return next;
      }
      return { ...prev, [trackId]: planId };
    });
  };

  // Called by BundleSection. Replaces the selection with exactly the bundle's
  // plans: the server only honours the bundle price for that exact set.
  const handleBundleSelect = (
    plansByTrack: Record<string, string>,
    bundleInfo: BundleInfo,
  ) => {
    setSelectedPlans(plansByTrack);
    setActiveBundle(bundleInfo);
    toast.success("Bundle plans pre-selected! Review your choices below.");
  };

  // Flat lookup: planId → plan + trackTitle
  const planMap: Record<string, ApiPlan & { trackTitle: string }> = {};
  for (const track of tracks) {
    for (const plan of track.plans) {
      planMap[plan.id] = { ...plan, trackTitle: track.title };
    }
  }

  const selectedPlanIds = Object.values(selectedPlans);
  const selectedRows = selectedPlanIds.map((id) => ({
    planId: id,
    planName: planMap[id]?.name ?? id,
    trackTitle: planMap[id]?.trackTitle ?? "",
    price: planMap[id]?.price ?? 0,
  }));

  // Same rules the server charges by (lib/pricing.ts): the bundle price only
  // while the selection is exactly the bundle, else 7.5% off 2+ plans, then the
  // billing-cycle discount.
  const bundleId = bundleIdFor(activeBundle, selectedPlanIds);
  const pricedBundle = bundleId ? activeBundle : null;
  const totals = computeTotals(
    selectedRows,
    billingCycle,
    pricedBundle?.bundlePrice ?? null,
  );

  useEffect(() => {
    const reference = readPaymentReference(
      new URLSearchParams(window.location.search),
    );
    if (!reference || handledReference.current === reference) return;
    handledReference.current = reference;
    setPending(true);
    api
      .post("/payment/reconcile", { reference })
      .then(({ data }) => {
        if (data?.user) setUser(data.user as User);
        toast.success("Payment status confirmed.");
        onFinish();
      })
      .catch((error) =>
        toast.error(
          paymentErrorMessage(
            error,
            "Payment is not confirmed yet. Check billing or contact Support.",
          ),
        ),
      )
      .finally(() => setPending(false));
  }, [setUser, onFinish]);

  const handleSubmit = async () => {
    if (selectedPlanIds.length === 0) {
      toast.error("Please select at least one plan");
      return;
    }
    setPending(true);
    try {
      const data = await api.post("/onboarding/plan", {
        selectedPlans: selectedPlanIds,
        billingCycle,
      });
      if (data.data?.user) setUser(data.data.user as User);
      const checkout = await api.post("/payment/initialize", {
        selectedPlans: selectedPlanIds,
        billingCycle,
        ...(bundleId ? { bundleId } : {}),
        autoRenew:
          billingCycle === "monthly" &&
          selectedPlanIds.length === 1 &&
          !pricedBundle,
      });
      try {
        sessionStorage.setItem(WELCOME_FLAG, "1");
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // non-essential
      }
      openPaystackCheckout(checkout.data.authorizationUrl);
    } catch (error: unknown) {
      setPending(false);
      toast.error(paymentErrorMessage(error, "Failed to save plan selection"));
    }
  };

  // For organisations that need a proforma approved and pay by bank transfer.
  // The API prices the selection exactly as card checkout would and emails a
  // proforma; the plan starts once staff confirm the money has arrived.
  const handleRequestInvoice = async () => {
    if (selectedPlanIds.length === 0) {
      toast.error("Please select at least one plan");
      return;
    }
    setPending(true);
    try {
      const saved = await api.post("/onboarding/plan", {
        selectedPlans: selectedPlanIds,
        billingCycle,
      });
      if (saved.data?.user) setUser(saved.data.user as User);
      const { data } = await api.post<BankTransfer>("/payment/transfer", {
        selectedPlans: selectedPlanIds,
        billingCycle,
        ...(bundleId ? { bundleId } : {}),
      });
      setTransfer(data);
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // non-essential
      }
      toast.success(
        data.reused
          ? "You already have this invoice. Here it is again."
          : "Invoice ready. We've emailed it to you too.",
      );
    } catch (error: unknown) {
      toast.error(
        paymentErrorMessage(error, "We couldn't create your invoice. Please try again."),
      );
    } finally {
      setPending(false);
    }
  };

  // Custom plans: an in-app request instead of opening the email app.
  const handleRequestCustom = async (plan: ApiPlan, trackTitle: string) => {
    setPending(true);
    try {
      await api.post("/tickets", {
        subject: `Custom proposal: ${plan.name}`,
        description: `Please contact us about a custom ${plan.name} plan (${trackTitle}).`,
        category: "GENERAL",
      });
      toast.success("Request sent. We'll contact you within one working day.");
    } catch (error: unknown) {
      toast.error(
        ticketMessage(error, "We couldn't send your request. Please try again."),
      );
    } finally {
      setPending(false);
    }
  };

  const handleSkipPayment = async () => {
    setPending(true);
    try {
      if (selectedPlanIds.length > 0) {
        // Save plan selection and mark onboarding complete
        const data = await api.post("/onboarding/plan", {
          selectedPlans: selectedPlanIds,
          billingCycle,
        });
        if (data.data?.user) setUser(data.data.user as User);
      } else {
        // No plan selected — just mark onboarding complete
        const data = await api.patch("/onboarding/complete");
        if (data.data?.user) setUser(data.data.user as User);
      }
      toast.success(
        "Setup complete! You can subscribe to a plan anytime from your dashboard.",
      );
      onFinish();
    } catch (error: unknown) {
      toast.error(paymentErrorMessage(error, "Failed to complete setup"));
    } finally {
      setPending(false);
    }
  };

  if (loadingTracks) {
    return (
      <div className="ob-loading">
        <Loader text="Loading plans..." />
      </div>
    );
  }

  return (
    <div>
      <div className="ob-form-head">
        <h2 className="ob-form-title">What should we look after?</h2>
        <p className="ob-form-sub">
          Each tab is a different service. Choose a plan in any you need and
          leave the rest empty. You can add more later.
        </p>
      </div>

      {/* Audit banner — shown when user hasn't done the audit yet */}
      {showAuditBanner && (
        <div className="ob-banner">
          <div className="ob-banner-body">
            <span className="ob-banner-dot">
              <i />
              <b />
            </span>
            <p className="ob-banner-text">
              <strong>Not sure which plan you need?</strong> Take our free
              5-minute audit in a new tab. When you finish, the right plans
              are picked for you here.
            </p>
          </div>
          <div className="ob-banner-actions">
            <Link
              href="/audit"
              target="_blank"
              className="btn btn-ghost btn-sm"
            >
              Take the Audit
            </Link>
            <button
              type="button"
              onClick={() => setShowAuditBanner(false)}
              className="ob-banner-close"
              aria-label="Dismiss"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* Billing cycle selector */}
      <div className="ob-billing">
        <div className="ob-billing-track">
          {BILLING_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setBillingCycle(opt.value)}
              className={cn(
                "ob-billing-opt",
                billingCycle === opt.value && "active",
              )}
            >
              {opt.label}
              {opt.badge && (
                <span className="ob-billing-badge">{opt.badge}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Bundle quick-select */}
      <BundleSection onSelectBundle={handleBundleSelect} />

      {/* Track Tabs */}
      <div className="ob-tracks">
        {tracks.map((track, idx) => (
          <button
            key={track.id}
            type="button"
            onClick={() => setActiveTrackIndex(idx)}
            className={cn("ob-track-tab", activeTrackIndex === idx && "active")}
          >
            {track.title}
            {selectedPlans[track.id] && <span className="ob-track-dot" />}
          </button>
        ))}
      </div>

      {/* Active Track */}
      {activeTrack && (
        <div className="ob-track-panel">
          <div className="ob-track-head">
            <h3 className="ob-track-title">{activeTrack.title}</h3>
            <span className={cn("ob-tag", activeTrack.color)}>
              {activeTrack.label}
            </span>
          </div>
          <p className="ob-track-sub">{activeTrack.subtitle}</p>

          <div className="ob-plan-grid">
            {activeTrack.plans.map((plan) => {
              const isSelected = selectedPlans[activeTrack.id] === plan.id;

              if (plan.isCustom) {
                return (
                  <div key={plan.id} className="ob-plan ob-plan-custom">
                    <div className="ob-plan-head">
                      <div>
                        <p className="ob-plan-name">{plan.name}</p>
                        <p className="ob-plan-for">{plan.forLabel}</p>
                      </div>
                      <span className="ob-tag ob-tag-signal">Custom</span>
                    </div>

                    <p className="ob-plan-price-custom">Custom Pricing</p>
                    <p className="ob-plan-sla">Scoped per engagement</p>
                    {plan.responseTime && (
                      <p className="ob-plan-sla">{plan.responseTime}</p>
                    )}

                    <p className="ob-feat-label">Included Features</p>
                    <ul className="ob-feats">
                      {plan.features.map((f, i) => (
                        <li key={i}>
                          <CheckCircle2 />
                          {f}
                        </li>
                      ))}
                    </ul>

                    <div className="ob-plan-cta">
                      <button
                        type="button"
                        className="btn btn-primary btn-block"
                        disabled={pending}
                        onClick={() =>
                          handleRequestCustom(plan, activeTrack.title)
                        }
                      >
                        Request a call
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => togglePlan(activeTrack.id, plan.id)}
                  className={cn("ob-plan", isSelected && "selected")}
                >
                  <div className="ob-plan-head">
                    <div>
                      <p className="ob-plan-name">{plan.name}</p>
                      <p className="ob-plan-for">{plan.forLabel}</p>
                    </div>
                    {isSelected && (
                      <span className="ob-plan-check">
                        <Check />
                      </span>
                    )}
                  </div>

                  <p className="ob-plan-price">
                    <span className="naira">₦</span>
                    {(
                      plan.price * BILLING_MULTIPLIERS[billingCycle]
                    ).toLocaleString("en-NG")}
                    <span className="unit">/{PER_LABEL[billingCycle]}</span>
                  </p>
                  {billingCycle !== "monthly" && (
                    <p className="ob-plan-setup">
                      {naira(plan.price)}/mo.{" "}
                      {Math.round(BILLING_DISCOUNTS[billingCycle] * 100)}% off
                      at checkout.
                    </p>
                  )}
                  {plan.setupFee && (
                    <p className="ob-plan-setup">
                      + ₦{plan.setupFee.toLocaleString()} setup fee
                    </p>
                  )}
                  {plan.responseTime && (
                    <p className="ob-plan-sla">{plan.responseTime}</p>
                  )}

                  <p className="ob-feat-label">Included Features</p>
                  <ul className="ob-feats">
                    {plan.features.map((f, i) => (
                      <li key={i}>
                        <CheckCircle2 />
                        {f}
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <PlanSummary
        selectedRows={selectedRows}
        activeBundle={pricedBundle}
        totals={totals}
        billingCycle={billingCycle}
      />

      {billingCycle === "monthly" &&
        selectedPlanIds.length === 1 &&
        !pricedBundle && (
          <p className="ob-note ob-note-success">
            Automatic renewal applies when this monthly plan supports recurring
            billing. Billing shows the confirmed status and lets you stop future
            renewals.
          </p>
        )}
      {billingCycle !== "monthly" && selectedPlanIds.length > 0 && (
        <p className="ob-note">
          One-time {billingCycle === "quarterly" ? "3-month" : "annual"}{" "}
          payment. No auto-renewal.
        </p>
      )}

      <div className="ob-actions">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onBack}
          disabled={pending}
        >
          Back
        </button>
        <div className="ob-actions-end">
          {/* <button
            type="button"
            className="btn btn-ember"
            disabled={selectedPlanIds.length === 0 || pending}
            onClick={handleStartTrial}
          >
            {pending ? (
              <Loader text="Starting..." />
            ) : (
              "Start 30-Day Free Trial"
            )}
          </button> */}
          <button
            type="button"
            className="btn btn-primary"
            disabled={selectedPlanIds.length === 0 || pending}
            onClick={handleSubmit}
          >
            {pending ? <Loader text="Processing..." /> : "Proceed to Payment"}
          </button>
        </div>
      </div>

      {transfer ? (
        <>
          <BankTransferCard transfer={transfer} />
          <p className="ob-note">
            You can find this invoice any time under{" "}
            <Link href="/billing">Billing</Link>.
          </p>
        </>
      ) : transferAvailable ? (
        <p className="ob-note">
          Need an invoice approved first, or paying by bank transfer?{" "}
          <button
            type="button"
            onClick={handleRequestInvoice}
            disabled={selectedPlanIds.length === 0 || pending}
            className="ob-skip-link"
          >
            Get an invoice to pay by transfer
          </button>
        </p>
      ) : null}

      <p className="ob-note">
        Not ready to commit?{" "}
        <button
          type="button"
          onClick={handleSkipPayment}
          disabled={pending}
          className="ob-skip-link"
        >
          Skip for now and go to dashboard
        </button>
      </p>
    </div>
  );
};
