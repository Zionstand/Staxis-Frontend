"use client";

import { useEffect, useState } from "react";
import { Check, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading plans..." />
      </div>
    );
  }

  return (
    <Card className="border-none bg-none p-0 pt-4 shadow-none">
      <CardHeader className="text-center">
        <CardTitle>Choose Your Care Level</CardTitle>
        <CardDescription>
          Pick one plan per track, then choose your billing cycle below.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {/* Audit banner — shown when user hasn't done the audit yet */}
        {showAuditBanner && (
          <div className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">
                  Not sure which plan you need?
                </span>{" "}
                Take our free audit first and we'll pre-select the right plans
                for you.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                className="border-primary/30 text-primary hover:bg-primary/10 hover:text-primary text-xs h-7"
                asChild
              >
                <Link href="/audit" target="_blank">
                  Take the Audit
                </Link>
              </Button>
              <button
                onClick={() => setShowAuditBanner(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Dismiss"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        )}
        {/* Billing cycle selector */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-slate-100 rounded-xl p-1 gap-1">
            {BILLING_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setBillingCycle(opt.value)}
                className={cn(
                  "relative px-4 py-2 rounded-lg text-sm font-semibold transition-all",
                  billingCycle === opt.value
                    ? "bg-white shadow-sm text-primary"
                    : "text-slate-500 hover:text-slate-800",
                )}
              >
                {opt.label}
                {opt.badge && (
                  <span
                    className={cn(
                      "ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                      billingCycle === opt.value
                        ? "bg-amber-100 text-amber-700"
                        : "bg-slate-200 text-slate-500",
                    )}
                  >
                    {opt.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Bundle quick-select */}
        <BundleSection onSelectBundle={handleBundleSelect} />

        {/* Track Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8 mt-8">
          {tracks.map((track, idx) => (
            <Button
              key={track.id}
              variant={activeTrackIndex === idx ? "default" : "outline"}
              onClick={() => setActiveTrackIndex(idx)}
              className="relative"
            >
              Track {idx + 1}
              {selectedPlans[track.id] && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 rounded-full size-3" />
              )}
            </Button>
          ))}
        </div>

        {/* Active Track */}
        {activeTrack && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-start gap-2">
                {activeTrack.title}
                <Badge className={cn(activeTrack.color)}>
                  {activeTrack.label}
                </Badge>
              </CardTitle>
              <CardDescription>{activeTrack.subtitle}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-2">
              {activeTrack.plans.map((plan) => {
                const isSelected = selectedPlans[activeTrack.id] === plan.id;

                if (plan.isCustom) {
                  return (
                    <Card
                      key={plan.id}
                      className="relative border-primary/20 bg-violet-50/30 dark:bg-primary/30"
                    >
                      <CardHeader className="border-b">
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-base">
                            {plan.name}
                          </CardTitle>
                          <Badge className="bg-primary/10 text-primary text-[10px] border border-primary/20 font-semibold">
                            Custom
                          </Badge>
                        </div>
                        <CardDescription className="text-xs">
                          {plan.forLabel}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex-1 flex flex-col">
                        <div className="mb-6">
                          <p className="text-lg font-bold text-primary">
                            Custom Pricing
                          </p>
                          <p className="text-xs text-slate-500 dark:text-white mt-1">
                            Scoped per engagement
                          </p>
                          {plan.responseTime && (
                            <p className="text-[10px] text-slate-500 mt-2 font-medium">
                              {plan.responseTime}
                            </p>
                          )}
                        </div>
                        <div className="space-y-3 mb-8">
                          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                            Included Features
                          </p>
                          {plan.features.map((f, i) => (
                            <div
                              key={i}
                              className="flex gap-2 text-xs dark:text-white text-slate-600 font-medium leading-tight"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                              {f}
                            </div>
                          ))}
                        </div>
                        <Button asChild>
                          <a href={`mailto:${CUSTOM_EMAIL}`}>
                            Request Custom Proposal
                          </a>
                        </Button>
                      </CardContent>
                    </Card>
                  );
                }

                return (
                  <Card
                    key={plan.id}
                    onClick={() => togglePlan(activeTrack.id, plan.id)}
                    className={cn(
                      "cursor-pointer relative transition-all duration-200",
                      isSelected
                        ? "border-primary ring-2 ring-primary/20"
                        : "hover:border-slate-300",
                    )}
                  >
                    <CardHeader className="border-b">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base">{plan.name}</CardTitle>
                        {isSelected && (
                          <div className="bg-primary rounded-full p-1 shrink-0">
                            <Check className="size-3 text-white" />
                          </div>
                        )}
                      </div>
                      <CardDescription className="text-xs">
                        {plan.forLabel}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                      <div className="mb-6">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                          ₦{plan.price.toLocaleString()}
                          <span className="text-sm font-normal text-slate-400">
                            /mo
                          </span>
                        </h3>
                        {plan.setupFee && (
                          <p className="text-xs font-bold text-rose-600 mt-1 italic">
                            + ₦{plan.setupFee.toLocaleString()} setup fee
                          </p>
                        )}
                        {plan.responseTime && (
                          <p className="text-[10px] text-slate-500 dark:text-muted-foreground mt-2 font-medium">
                            {plan.responseTime}
                          </p>
                        )}
                      </div>
                      <div className="space-y-3 mb-8">
                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                          Included Features
                        </p>
                        {plan.features.map((f, i) => (
                          <div
                            key={i}
                            className="flex gap-2 text-xs text-slate-600 dark:text-white font-medium leading-tight"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                            {f}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </CardContent>
          </Card>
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
          <p className="text-xs text-center text-emerald-600 font-medium mt-3">
            Recurring — Paystack will auto-renew monthly
          </p>
        )}
        {billingCycle !== "monthly" && selectedPlanIds.length > 0 && (
          <p className="text-xs text-center text-slate-500 font-medium mt-3">
            One-time {billingCycle === "quarterly" ? "3-month" : "annual"}{" "}
            payment no auto-renewal
          </p>
        )}

        <div className="flex flex-col gap-3 pt-10 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <Button variant="secondary" onClick={onBack} disabled={pending}>
              Back to Company Info
            </Button>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                disabled={selectedPlanIds.length === 0 || pending}
                onClick={handleStartTrial}
                className="border-amber-400 text-amber-700 hover:bg-amber-50 hover:text-amber-800"
              >
                {pending ? <Loader text="Starting..." /> : "Start 30-Day Free Trial"}
              </Button>
              <Button
                disabled={selectedPlanIds.length === 0 || pending}
                onClick={handleSubmit}
              >
                {pending ? <Loader text="Processing..." /> : "Proceed to Payment"}
              </Button>
            </div>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            Not ready to commit?{" "}
            <button
              type="button"
              onClick={handleSkipPayment}
              disabled={pending}
              className="text-primary font-semibold hover:underline disabled:opacity-50"
            >
              Skip for now and go to dashboard
            </button>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
