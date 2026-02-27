"use client";

import { Zap, ShoppingCart, Tag } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { tracks } from "@/constants/plans";
import { cn } from "@/lib/utils";

interface PlanSummaryProps {
  selectedPlans: Record<number, string>;
  subtotal: number;
  discountAmount: number;
  finalAmount: number;
  applyDiscount: boolean;
}

export const PlanSummary = ({
  selectedPlans,
  subtotal,
  discountAmount,
  finalAmount,
  applyDiscount,
}: PlanSummaryProps) => {
  const entries = Object.entries(selectedPlans);

  return (
    <div className="mt-10 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="bg-amber-100 p-2 rounded-lg">
          <ShoppingCart className="size-5 text-amber-600" />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-900">Your Selection</h3>
          <p className="text-sm text-slate-500">
            {entries.length === 0
              ? "No plans selected yet. Pick from the tracks above."
              : entries.length >= 2
              ? "Multi-plan bundle discount (7.5%) applied!"
              : "Select plans from 2 or more tracks to unlock a 7.5% bundle discount."}
          </p>
        </div>
      </div>

      {entries.length === 0 ? (
        <Card className="border-dashed border-slate-200 bg-slate-50/50">
          <CardContent className="py-8 text-center text-slate-400 text-sm">
            Click any plan card above to add it to your selection.
          </CardContent>
        </Card>
      ) : (
        <Card
          className={cn(
            "overflow-hidden transition-all",
            applyDiscount
              ? "border-amber-300 ring-2 ring-amber-100"
              : "border-slate-200"
          )}
        >
          {applyDiscount && (
            <div className="bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest text-center py-1 flex items-center justify-center gap-1.5">
              <Zap className="size-3 fill-white" />
              Bundle discount active — 7.5% off
            </div>
          )}

          <CardContent className="p-5 space-y-3">
            {/* Selected plan rows */}
            {entries.map(([trackIdx, planName]) => {
              const track = tracks[Number(trackIdx)];
              const plan = track?.plans.find((p) => p.name === planName);
              if (!plan) return null;
              return (
                <div
                  key={trackIdx}
                  className="flex items-center justify-between text-sm border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="font-semibold text-slate-800">{plan.name}</p>
                    <p className="text-[11px] text-slate-400">{track.title}</p>
                  </div>
                  <span className="font-bold text-slate-900">
                    ₦{plan.price.toLocaleString()}/mo
                  </span>
                </div>
              );
            })}

            {/* Pricing breakdown */}
            <div className="pt-3 space-y-2 border-t border-slate-100">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Subtotal</span>
                <span>₦{subtotal.toLocaleString()}/mo</span>
              </div>

              {applyDiscount && (
                <div className="flex justify-between text-sm text-emerald-600 font-semibold">
                  <span className="flex items-center gap-1">
                    <Tag className="size-3.5" />
                    Bundle discount (7.5%)
                  </span>
                  <span>− ₦{discountAmount.toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between text-base font-black text-slate-900 pt-1">
                <span>Total</span>
                <span>
                  ₦{finalAmount.toLocaleString()}
                  <span className="text-sm font-normal text-slate-400">/mo</span>
                </span>
              </div>

              {applyDiscount && (
                <Badge
                  variant="outline"
                  className="border-emerald-200 bg-emerald-50 text-emerald-700 font-bold text-xs"
                >
                  You save ₦{discountAmount.toLocaleString()} every month
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
