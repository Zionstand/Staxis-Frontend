"use client";

import { useEffect, useState } from "react";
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
import { usePaystackPayment } from "react-paystack";
import { env } from "@/lib/env";

const BILLING_OPTIONS: {
  value: BillingCycle;
  label: string;
  badge?: string;
}[] = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly", badge: "5% off" },
  { value: "annually", label: "Annually", badge: "10% off" },
];

const BILLING_MULTIPLIERS: Record<BillingCycle, number> = {
  monthly: 1,
  quarterly: 3,
  annually: 12,
};

const BILLING_DISCOUNTS: Record<BillingCycle, number> = {
  monthly: 0,
  quarterly: 0.05,
  annually: 0.1,
};

const generateRef = () =>
  `REF_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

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
  const { user, setUser } = useAuth();
  const [tracks, setTracks] = useState<ApiTrack[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(true);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  // trackId → planId
  const [selectedPlans, setSelectedPlans] = useState<Record<string, string>>(
    {},
  );
  const [pending, setPending] = useState(false);
  const [paystackRef, setPaystackRef] = useState(generateRef);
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
            const { selectedPlansByTrack, billingCycle: savedCycle } =
              JSON.parse(saved) as {
                selectedPlansByTrack: Record<string, { id: string }>;
                billingCycle: BillingCycle;
              };
            const prefilled: Record<string, string> = {};
            for (const [trackId, plan] of Object.entries(
              selectedPlansByTrack,
            )) {
              prefilled[trackId] = plan.id;
            }
            setSelectedPlans(prefilled);
            setBillingCycle(savedCycle);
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

  // Called by BundleSection — merges all bundle plan selections + locks in bundle price
  const handleBundleSelect = (
    plansByTrack: Record<string, string>,
    bundleInfo: BundleInfo,
  ) => {
    setSelectedPlans((prev) => ({ ...prev, ...plansByTrack }));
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
  const subtotal = selectedPlanIds.reduce(
    (sum, id) => sum + (planMap[id]?.price ?? 0),
    0,
  );

  // Two-level pricing: bundle discount (admin-set price) + billing cycle discount
  const bundleDiscountAmount = activeBundle
    ? Math.max(0, subtotal - activeBundle.bundlePrice)
    : 0;
  const baseMonthlyPrice = activeBundle ? activeBundle.bundlePrice : subtotal;
  const multiplier = BILLING_MULTIPLIERS[billingCycle];
  const discountRate = BILLING_DISCOUNTS[billingCycle];
  const periodTotal = baseMonthlyPrice * multiplier;
  const billingDiscountAmount = Math.round(periodTotal * discountRate);
  const discountAmount = bundleDiscountAmount + billingDiscountAmount;
  const finalAmount = periodTotal - billingDiscountAmount;

  const selectedRows = selectedPlanIds.map((id) => ({
    planId: id,
    planName: planMap[id]?.name ?? id,
    trackTitle: planMap[id]?.trackTitle ?? "",
    price: planMap[id]?.price ?? 0,
  }));

  // Paystack recurring plan only for single monthly subscription
  const singlePlanPaystackId =
    billingCycle === "monthly" && selectedPlanIds.length === 1
      ? planMap[selectedPlanIds[0]]?.paystackMonthlyId
      : undefined;

  const paystackConfig = {
    reference: paystackRef,
    email: user?.email ?? "",
    amount: finalAmount * 100,
    publicKey: env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    currency: "NGN",
    ...(singlePlanPaystackId ? { plan: singlePlanPaystackId } : {}),
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initializePayment = usePaystackPayment(paystackConfig as any);

  const onPaymentSuccess = async (response: any) => {
    setPending(true);
    try {
      const data = await api.post("/payment/verify", {
        reference: response.reference ?? paystackRef,
        selectedPlans: selectedPlanIds,
        amount: finalAmount,
        discountAmount,
        billingCycle,
      });
      if (data.data?.user) setUser(data.data.user as User);
      toast.success("Payment successful! Welcome aboard.");
      onFinish();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Payment verification failed",
      );
    } finally {
      setPending(false);
    }
  };

  const onPaymentClose = () => {
    setPaystackRef(generateRef());
    toast.info(
      "Payment skipped. You can subscribe anytime from your dashboard.",
      { duration: 5000 },
    );
    onFinish();
  };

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
      setPending(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (initializePayment as any)({
        onSuccess: onPaymentSuccess,
        onClose: onPaymentClose,
      });
    } catch (error: any) {
      setPending(false);
      toast.error(
        error?.response?.data?.message || "Failed to save plan selection",
      );
    }
  };

  const handleStartTrial = async () => {
    if (selectedPlanIds.length === 0) {
      toast.error("Please select at least one plan to start your trial");
      return;
    }
    setPending(true);
    try {
      const data = await api.post("/onboarding/trial", {
        selectedPlans: selectedPlanIds,
        billingCycle,
      });
      if (data.data?.user) setUser(data.data.user as User);
      toast.success("30-day free trial started! Welcome aboard.");
      onFinish();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to start trial");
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
      toast.success("Setup complete! You can subscribe to a plan anytime from your dashboard.");
      onFinish();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to complete setup");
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
            Track {idx + 1}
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
                    ₦{plan.price.toLocaleString()}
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
        subtotal={subtotal}
        activeBundle={activeBundle}
        bundleDiscountAmount={bundleDiscountAmount}
        billingDiscountAmount={billingDiscountAmount}
        finalAmount={finalAmount}
        billingCycle={billingCycle}
      />

      {billingCycle === "monthly" && singlePlanPaystackId && (
        <p className="ob-note ob-note-success">
          Recurring — Paystack will auto-renew monthly
        </p>
      )}
      {billingCycle !== "monthly" && selectedPlanIds.length > 0 && (
        <p className="ob-note">
          One-time {billingCycle === "quarterly" ? "3-month" : "annual"} payment
          no auto-renewal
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
          <button
            type="button"
            className="btn btn-ember"
            disabled={selectedPlanIds.length === 0 || pending}
            onClick={handleStartTrial}
          >
            {pending ? <Loader text="Starting..." /> : "Start 30-Day Free Trial"}
          </button>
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
