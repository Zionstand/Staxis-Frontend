"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/PageHeader";
import { Loader } from "@/components/Loader";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import api from "@/lib/api";
import { useAuth } from "@/store/useAuth";
import { usePaystackPayment } from "react-paystack";
import { env } from "@/lib/env";
import {
  PlanSummary,
  type BillingCycle,
} from "@/app/(onboarding)/onboarding/_components/PlanSummary";

// ── Types ─────────────────────────────────────────────────────────────────────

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

// ── Constants ─────────────────────────────────────────────────────────────────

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

// ── Page ─────────────────────────────────────────────────────────────────────

export default function BillingPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [tracks, setTracks] = useState<ApiTrack[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(true);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [selectedPlans, setSelectedPlans] = useState<Record<string, string>>(
    {},
  );
  const [pending, setPending] = useState(false);
  const [paystackRef, setPaystackRef] = useState(generateRef);
  const [currentPlanIds, setCurrentPlanIds] = useState<string[]>([]);

  useEffect(() => {
    // Load plans + company's current selection in parallel
    Promise.all([api.get("/plans"), api.get("/user/dashboard")])
      .then(([plansRes, dashRes]) => {
        const tracksData: ApiTrack[] = plansRes.data;
        setTracks(tracksData);

        // Pre-select company's current plans
        const company = dashRes.data?.company;
        if (company) {
          const existingPlanIds: string[] =
            company.plans?.map((p: ApiPlan) => p.id) ?? [];
          setCurrentPlanIds(existingPlanIds);

          // Map planId → trackId for pre-selection
          const prefilled: Record<string, string> = {};
          for (const track of tracksData) {
            const match = track.plans.find((p) =>
              existingPlanIds.includes(p.id),
            );
            if (match) prefilled[track.id] = match.id;
          }
          setSelectedPlans(prefilled);

          // Pre-fill billing cycle from last subscription type
          if (company.subscriptionType === "annually")
            setBillingCycle("annually");
          else if (company.subscriptionType === "quarterly")
            setBillingCycle("quarterly");
        }
      })
      .catch(() => toast.error("Failed to load plans"))
      .finally(() => setLoadingTracks(false));
  }, []);

  const activeTrack = tracks[activeTrackIndex];

  const togglePlan = (trackId: string, planId: string) => {
    setSelectedPlans((prev) => {
      if (prev[trackId] === planId) {
        const next = { ...prev };
        delete next[trackId];
        return next;
      }
      return { ...prev, [trackId]: planId };
    });
  };

  // Flat plan lookup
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
  const multiplier = BILLING_MULTIPLIERS[billingCycle];
  const discountRate = BILLING_DISCOUNTS[billingCycle];
  const periodTotal = subtotal * multiplier;
  const bundleDiscount =
    selectedPlanIds.length >= 2 ? Math.round(periodTotal * 0.075) : 0;
  const cycleDiscount = Math.round(periodTotal * discountRate);
  const totalDiscount = bundleDiscount + cycleDiscount;
  const finalAmount = periodTotal - totalDiscount;

  const selectedRows = selectedPlanIds.map((id) => ({
    planId: id,
    planName: planMap[id]?.name ?? id,
    trackTitle: planMap[id]?.trackTitle ?? "",
    price: planMap[id]?.price ?? 0,
  }));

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
      await api.post("/payment/verify", {
        reference: response.reference ?? paystackRef,
        selectedPlans: selectedPlanIds,
        amount: finalAmount,
        discountAmount: totalDiscount,
        billingCycle,
      });
      toast.success("Subscription renewed successfully!");
      router.push("/dashboard");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ?? "Payment verification failed",
      );
    } finally {
      setPending(false);
    }
  };

  const onPaymentClose = () => {
    setPaystackRef(generateRef());
    toast.info("Payment cancelled. You can try again anytime.");
  };

  const handleRenew = () => {
    if (selectedPlanIds.length === 0) {
      toast.error("Please select at least one plan");
      return;
    }
    setPending(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (initializePayment as any)({
      onSuccess: onPaymentSuccess,
      onClose: onPaymentClose,
    });
    setPending(false);
  };

  if (loadingTracks) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading your plans..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Renew Subscription"
        description="Your current plans are pre-selected. You can adjust before paying."
        back
      />

      {/* Billing cycle selector */}
      <div className="flex gap-2 flex-wrap">
        {BILLING_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setBillingCycle(opt.value)}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border transition-colors",
              billingCycle === opt.value
                ? "bg-primary text-white border-primary"
                : "border-border text-muted-foreground hover:border-primary/40",
            )}
          >
            {opt.label}
            {opt.badge && (
              <Badge className="text-[9px] px-1.5 py-0 bg-green-100 text-green-700 border-none">
                {opt.badge}
              </Badge>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Plan selector */}
        <div className="lg:col-span-2 space-y-4">
          {/* Track tabs */}
          <div className="flex gap-1 flex-wrap">
            {tracks.map((track, i) => (
              <button
                key={track.id}
                onClick={() => setActiveTrackIndex(i)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors",
                  activeTrackIndex === i
                    ? "bg-primary text-white border-primary"
                    : "border-border text-muted-foreground hover:border-primary/30",
                )}
              >
                {track.label}
                {selectedPlans[track.id] && (
                  <span className="ml-1.5 inline-flex size-1.5 rounded-full bg-green-400" />
                )}
              </button>
            ))}
          </div>

          {/* Plan cards */}
          {activeTrack && (
            <div>
              <p className="text-xs text-muted-foreground mb-3 font-medium">
                {activeTrack.title} — {activeTrack.subtitle}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeTrack.plans
                  .filter((p) => !p.isCustom)
                  .map((plan) => {
                    const isSelected =
                      selectedPlans[activeTrack.id] === plan.id;
                    const displayPrice =
                      plan.price * BILLING_MULTIPLIERS[billingCycle];
                    const isCurrent = currentPlanIds.includes(plan.id);

                    return (
                      <Card
                        key={plan.id}
                        onClick={() => togglePlan(activeTrack.id, plan.id)}
                        className={cn(
                          "cursor-pointer transition-all",
                          isSelected
                            ? "border-primary ring-1 ring-primary bg-primary/5"
                            : "hover:border-primary/30",
                          plan.highlight && !isSelected
                            ? "border-primary/40"
                            : "",
                        )}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <CardTitle className="text-base">
                                {plan.name}
                              </CardTitle>
                              {isCurrent && (
                                <Badge className="text-[9px] px-1.5 py-0 bg-blue-100 text-blue-700 border-none">
                                  Current
                                </Badge>
                              )}
                              {plan.highlight && (
                                <Badge className="text-[9px] px-1.5 py-0 bg-amber-100 text-amber-700 border-none">
                                  Popular
                                </Badge>
                              )}
                            </div>
                            <div
                              className={cn(
                                "size-5 rounded-full border-2 flex items-center justify-center shrink-0",
                                isSelected
                                  ? "border-primary bg-primary"
                                  : "border-muted-foreground/30",
                              )}
                            >
                              {isSelected && (
                                <Check className="size-3 text-white" />
                              )}
                            </div>
                          </div>
                          <CardDescription className="text-xs">
                            {plan.forLabel}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <span className="text-2xl font-bold">
                              ₦{displayPrice.toLocaleString()}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              /
                              {billingCycle === "monthly"
                                ? "mo"
                                : billingCycle === "quarterly"
                                  ? "qtr"
                                  : "yr"}
                            </span>
                          </div>
                          <ul className="space-y-1">
                            {plan.features.slice(0, 4).map((f) => (
                              <li
                                key={f}
                                className="flex items-start gap-1.5 text-xs text-muted-foreground"
                              >
                                <Check className="size-3 text-primary mt-0.5 shrink-0" />
                                {f}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    );
                  })}

                {/* Custom plan card */}
                {activeTrack.plans.some((p) => p.isCustom) && (
                  <Card className="border-dashed">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Enterprise</CardTitle>
                      <CardDescription className="text-xs">
                        Custom pricing for large teams
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-3">
                        Need something tailored? Let's talk.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        asChild
                      >
                        <a
                          href={`mailto:${CUSTOM_EMAIL}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Contact Sales
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Summary sidebar */}
        <div className="space-y-3">
          <PlanSummary
            selectedRows={selectedRows}
            billingCycle={billingCycle}
            subtotal={subtotal}
            activeBundle={null}
            bundleDiscountAmount={bundleDiscount}
            billingDiscountAmount={cycleDiscount}
            finalAmount={finalAmount}
          />
          <Button
            className="w-full"
            size="lg"
            onClick={handleRenew}
            disabled={pending || selectedPlanIds.length === 0}
          >
            {pending
              ? "Processing..."
              : `Pay ₦${finalAmount.toLocaleString()} & Renew`}
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            Secured by Paystack · Your invoice will be emailed on payment
          </p>
        </div>
      </div>
    </div>
  );
}
