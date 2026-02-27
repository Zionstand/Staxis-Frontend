"use client";

import { useState } from "react";
import { Check, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Plan, tracks } from "@/constants/plans";
import { PlanSummary } from "./PlanSummary";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAuth } from "@/store/useAuth";
import { usePaystackPayment } from "react-paystack";
import { env } from "@/lib/env";

const BUNDLE_DISCOUNT_RATE = 0.075;

const generateRef = () =>
  `REF_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

export const PlanForm = ({
  onFinish,
  onBack,
}: {
  onFinish: () => void;
  onBack: () => void;
}) => {
  const { user } = useAuth();
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [selectedPlans, setSelectedPlans] = useState<Record<number, string>>(
    {},
  );
  const [pending, setPending] = useState(false);
  const [paystackRef, setPaystackRef] = useState(generateRef);

  const activeTrack = tracks[activeTrackIndex];

  const togglePlan = (trackIdx: number, planName: string) => {
    setSelectedPlans((prev) => {
      if (prev[trackIdx] === planName) {
        const next = { ...prev };
        delete next[trackIdx];
        return next;
      }
      return { ...prev, [trackIdx]: planName };
    });
  };

  // Pricing
  const selectedEntries = Object.entries(selectedPlans);
  const selectedPlanNames = selectedEntries.map(([, name]) => name);
  const subtotal = selectedEntries.reduce((sum, [trackIdx, planName]) => {
    const plan = tracks[Number(trackIdx)]?.plans.find(
      (p) => p.name === planName,
    );
    return sum + (plan?.price ?? 0);
  }, 0);
  const isBundle = selectedPlanNames.length >= 2;
  const discountAmount = isBundle
    ? Math.round(subtotal * BUNDLE_DISCOUNT_RATE)
    : 0;
  const finalAmount = subtotal - discountAmount;

  // Find Paystack plan ID for single-plan recurring subscriptions
  const singlePlanPaystackId =
    !isBundle && selectedPlanNames.length === 1
      ? tracks
          .flatMap((t) => t.plans)
          .find((p) => p.name === selectedPlanNames[0])?.paystackIds?.monthly
      : undefined;

  const paystackConfig = {
    reference: paystackRef,
    email: user?.email ?? "",
    amount: finalAmount * 100, // kobo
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
        selectedPlans: selectedPlanNames,
        amount: finalAmount,
        isBundle,
      });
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
    toast.info("Payment cancelled. You can try again.");
  };

  const handleSubmit = async () => {
    if (selectedPlanNames.length === 0) {
      toast.error("Please select at least one plan");
      return;
    }
    setPending(true);
    try {
      await api.post("/onboarding/plan", { selectedPlans: selectedPlanNames });
      setPending(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (initializePayment as any)({
        onSuccess: onPaymentSuccess,
        onClose: onPaymentClose,
      });
    } catch (error: any) {
      console.log(error);
      setPending(false);
      toast.error(
        error?.response?.data?.message || "Failed to save plan selection",
      );
    }
  };

  return (
    <Card className="border-none p-0 pt-4 shadow-none">
      <CardHeader className="text-center">
        <CardTitle>Choose Your Care Level</CardTitle>
        <CardDescription>
          Pick one plan per track. Select plans from multiple tracks and get{" "}
          <span className="font-bold text-amber-600">7.5% off</span> your total.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Track Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {tracks.map((track, idx) => (
            <Button
              key={idx}
              variant={activeTrackIndex === idx ? "default" : "outline"}
              onClick={() => setActiveTrackIndex(idx)}
              className="relative"
            >
              Track {idx + 1}
              {selectedPlans[idx] && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 rounded-full size-3" />
              )}
            </Button>
          ))}
        </div>

        {/* Active Track */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-start gap-2">
              {activeTrack.title}
              <Badge className={cn(activeTrack.trackColor)}>
                {activeTrack.trackLabel}
              </Badge>
            </CardTitle>
            <CardDescription>{activeTrack.subtitle}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {activeTrack.plans.map((plan: Plan) => {
              const isSelected = selectedPlans[activeTrackIndex] === plan.name;
              return (
                <Card
                  key={plan.name}
                  onClick={() => togglePlan(activeTrackIndex, plan.name)}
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
                      <h3 className="text-2xl font-bold text-slate-900">
                        {"\u20A6"}
                        {plan.price.toLocaleString()}
                        <span className="text-sm font-normal text-slate-400">
                          /mo
                        </span>
                      </h3>
                      {plan.setupFee && (
                        <p className="text-xs font-bold text-rose-600 mt-1 italic">
                          + {"\u20A6"}
                          {plan.setupFee.toLocaleString()} setup fee
                        </p>
                      )}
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
                          className="flex gap-2 text-xs text-slate-600 font-medium leading-tight"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#880808] shrink-0" />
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

        {/* Live Summary */}
        <PlanSummary
          selectedPlans={selectedPlans}
          subtotal={subtotal}
          discountAmount={discountAmount}
          finalAmount={finalAmount}
          applyDiscount={isBundle}
        />

        {/* Payment type hint */}
        {isBundle && (
          <p className="text-xs text-center text-amber-600 font-medium mt-3">
            Bundle selected — one-time payment (no auto-renewal)
          </p>
        )}
        {!isBundle && singlePlanPaystackId && (
          <p className="text-xs text-center text-emerald-600 font-medium mt-3">
            Recurring — Paystack will auto-renew monthly
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-10 border-t border-slate-100">
          <Button variant="secondary" onClick={onBack} disabled={pending}>
            Back to Company Info
          </Button>
          <Button
            disabled={selectedPlanNames.length === 0 || pending}
            onClick={handleSubmit}
          >
            {pending ? <Loader text="Processing..." /> : "Proceed to Payment"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
