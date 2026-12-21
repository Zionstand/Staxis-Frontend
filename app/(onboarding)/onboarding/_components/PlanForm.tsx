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
} from "@/lib/payment-checkout";
import { BILLING_OPTIONS } from "@/lib/billing-cycle";
import { bundleIdFor, computeTotals } from "@/lib/pricing";

const CUSTOM_EMAIL = "staxis@zionstand.com";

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

  useEffect(() => {
    api
      .get("/plans")
      .then((res) => {
        setTracks(res.data);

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
            toast.info("Your plan selection has been restored.");
          } catch {
            // malformed — ignore
          } finally {
            localStorage.removeItem("care_pending_checkout");
          }
        }

        // Pre-fill from audit recommendations
        const auditRaw = localStorage.getItem("auditRecommendedPlans");
        if (auditRaw && !saved) {
          try {
            const recommendedPlanIds: string[] = JSON.parse(auditRaw);
            const prefilled: Record<string, string> = {};
            for (const track of res.data as ApiTrack[]) {
              const match = track.plans.find((p) =>
                recommendedPlanIds.includes(p.id),
              );
              if (match) prefilled[track.id] = match.id;
            }
            if (Object.keys(prefilled).length > 0) {
              setSelectedPlans(prefilled);
              setShowAuditBanner(false);
              toast.info("Plans pre-selected based on your audit results.");
            }
          } catch {
            // malformed — ignore
          } finally {
            localStorage.removeItem("auditRecommendedPlans");
          }
        }
      })
      .catch(() => toast.error("Failed to load plans"))
      .finally(() => setLoadingTracks(false));
  }, []);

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
      openPaystackCheckout(checkout.data.authorizationUrl);
    } catch (error: unknown) {
      setPending(false);
      toast.error(paymentErrorMessage(error, "Failed to save plan selection"));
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
        <h2 className="ob-form-title">Choose Your Care Level</h2>
        <p className="ob-form-sub">
          Pick one plan per track, then choose your billing cycle below.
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
              <strong>Not sure which plan you need?</strong> Take our free audit
              first and we&apos;ll pre-select the right plans for you.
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
                      <a
                        href={`mailto:${CUSTOM_EMAIL}`}
                        className="btn btn-primary btn-block"
                      >
                        Request Custom Proposal
                      </a>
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
                    {plan.price.toLocaleString()}
                    <span className="unit">/mo</span>
                  </p>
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
          Back to Company Info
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
