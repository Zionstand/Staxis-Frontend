"use client";

import { useEffect, useState } from "react";
import { Check, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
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

interface ApiPlan {
  id: string;
  name: string;
  price: number;
  setupFee?: number;
  forLabel: string;
  features: string[];
  highlight: boolean;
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
  const { user } = useAuth();
  const [tracks, setTracks] = useState<ApiTrack[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(true);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  // trackId → planId
  const [selectedPlans, setSelectedPlans] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [paystackRef, setPaystackRef] = useState(generateRef);

  useEffect(() => {
    api
      .get("/plans")
      .then((res) => setTracks(res.data))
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

  // Flat lookup map: planId → plan + trackTitle
  const planMap: Record<string, ApiPlan & { trackTitle: string }> = {};
  for (const track of tracks) {
    for (const plan of track.plans) {
      planMap[plan.id] = { ...plan, trackTitle: track.title };
    }
  }

  const selectedPlanIds = Object.values(selectedPlans);
  const subtotal = selectedPlanIds.reduce((sum, id) => sum + (planMap[id]?.price ?? 0), 0);
  const isBundle = selectedPlanIds.length >= 2;
  const discountAmount = isBundle ? Math.round(subtotal * BUNDLE_DISCOUNT_RATE) : 0;
  const finalAmount = subtotal - discountAmount;

  const selectedRows = selectedPlanIds.map((id) => ({
    planId: id,
    planName: planMap[id]?.name ?? id,
    trackTitle: planMap[id]?.trackTitle ?? "",
    price: planMap[id]?.price ?? 0,
  }));

  const singlePlanPaystackId =
    !isBundle && selectedPlanIds.length === 1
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
        isBundle,
      });
      toast.success("Payment successful! Welcome aboard.");
      onFinish();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Payment verification failed");
    } finally {
      setPending(false);
    }
  };

  const onPaymentClose = () => {
    setPaystackRef(generateRef());
    toast.info("Payment cancelled. You can try again.");
  };

  const handleSubmit = async () => {
    if (selectedPlanIds.length === 0) {
      toast.error("Please select at least one plan");
      return;
    }
    setPending(true);
    try {
      await api.post("/onboarding/plan", { selectedPlans: selectedPlanIds });
      setPending(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (initializePayment as any)({ onSuccess: onPaymentSuccess, onClose: onPaymentClose });
    } catch (error: any) {
      setPending(false);
      toast.error(error?.response?.data?.message || "Failed to save plan selection");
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
                <Badge className={cn(activeTrack.color)}>{activeTrack.label}</Badge>
              </CardTitle>
              <CardDescription>{activeTrack.subtitle}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {activeTrack.plans.map((plan) => {
                const isSelected = selectedPlans[activeTrack.id] === plan.id;
                return (
                  <Card
                    key={plan.id}
                    onClick={() => togglePlan(activeTrack.id, plan.id)}
                    className={cn(
                      "cursor-pointer relative transition-all duration-200",
                      isSelected
                        ? "border-primary ring-2 ring-primary/20"
                        : "hover:border-slate-300"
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
                      <CardDescription className="text-xs">{plan.forLabel}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                      <div className="mb-6">
                        <h3 className="text-2xl font-bold text-slate-900">
                          ₦{plan.price.toLocaleString()}
                          <span className="text-sm font-normal text-slate-400">/mo</span>
                        </h3>
                        {plan.setupFee && (
                          <p className="text-xs font-bold text-rose-600 mt-1 italic">
                            + ₦{plan.setupFee.toLocaleString()} setup fee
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
                          <div key={i} className="flex gap-2 text-xs text-slate-600 font-medium leading-tight">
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
        )}

        <PlanSummary
          selectedRows={selectedRows}
          subtotal={subtotal}
          discountAmount={discountAmount}
          finalAmount={finalAmount}
          applyDiscount={isBundle}
        />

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

        <div className="flex items-center justify-between pt-10 border-t border-slate-100">
          <Button variant="secondary" onClick={onBack} disabled={pending}>
            Back to Company Info
          </Button>
          <Button disabled={selectedPlanIds.length === 0 || pending} onClick={handleSubmit}>
            {pending ? <Loader text="Processing..." /> : "Proceed to Payment"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
