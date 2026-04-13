"use client";

import { ShoppingCart, Tag, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { BundleInfo } from "./BundleSection";

export type BillingCycle = "monthly" | "quarterly" | "annually";

interface SelectedPlanRow {
  planId: string;
  planName: string;
  trackTitle: string;
  price: number;
}

interface PlanSummaryProps {
  selectedRows: SelectedPlanRow[];
  subtotal: number; // sum of monthly plan prices
  activeBundle: BundleInfo | null; // set when a bundle is selected
  bundleDiscountAmount: number; // savings from admin-set bundle price
  billingDiscountAmount: number; // savings from billing cycle (quarterly/annual)
  finalAmount: number; // amount actually charged
  billingCycle: BillingCycle;
}

const BILLING_CONFIG: Record<
  BillingCycle,
  {
    label: string;
    multiplier: number;
    discountRate: number;
    periodSuffix: string;
  }
> = {
  monthly: {
    label: "Monthly",
    multiplier: 1,
    discountRate: 0,
    periodSuffix: "/mo",
  },
  quarterly: {
    label: "Quarterly",
    multiplier: 3,
    discountRate: 0.05,
    periodSuffix: "/3 mo",
  },
  annually: {
    label: "Annually",
    multiplier: 12,
    discountRate: 0.1,
    periodSuffix: "/yr",
  },
};

export const PlanSummary = ({
  selectedRows,
  subtotal,
  activeBundle,
  bundleDiscountAmount,
  billingDiscountAmount,
  finalAmount,
  billingCycle,
}: PlanSummaryProps) => {
  const config = BILLING_CONFIG[billingCycle];
  const hasBillingDiscount = config.discountRate > 0;
  const hasBundleDiscount = bundleDiscountAmount > 0;
  const hasAnyDiscount = hasBundleDiscount || hasBillingDiscount;
  const baseMonthlyPrice = activeBundle ? activeBundle.bundlePrice : subtotal;
  const periodTotal = baseMonthlyPrice * config.multiplier;

  return (
    <div className="mt-10 space-y-4 mx-4">
      <div className="flex items-center gap-3">
        <div className="bg-amber-100 p-2 rounded-lg">
          <ShoppingCart className="size-5 text-amber-600" />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white">
            Your Selection
          </h3>
          <p className="text-sm text-slate-500">
            {selectedRows.length === 0
              ? "No plans selected yet. Pick from the tracks above."
              : hasBillingDiscount
                ? `${config.label} billing — ${config.discountRate * 100}% discount applied!`
                : "Monthly billing — no discount."}
          </p>
        </div>
      </div>

      {selectedRows.length === 0 ? (
        <Card className="border-dashed border-slate-200 bg-slate-50/50">
          <CardContent className="py-8 text-center text-slate-400 text-sm">
            Click any plan card above to add it to your selection.
          </CardContent>
        </Card>
      ) : (
        <Card
          className={cn(
            "overflow-hidden transition-all",
            hasAnyDiscount
              ? "border-amber-300 ring-2 ring-amber-100"
              : "border-slate-200",
          )}
        >
          {hasAnyDiscount && (
            <div className="bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest text-center py-1 flex items-center justify-center gap-1.5">
              {hasBundleDiscount && <Zap className="size-3 fill-white" />}
              {hasBundleDiscount && !hasBillingDiscount
                ? `${activeBundle!.name} bundle pricing`
                : hasBundleDiscount
                  ? `Bundle + ${config.label} billing`
                  : `${config.label} billing — ${config.discountRate * 100}% off`}
            </div>
          )}

          <CardContent className="p-5 space-y-3">
            {selectedRows.map((row) => (
              <div
                key={row.planId}
                className="flex items-center justify-between text-sm border-b border-slate-100 pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-semibold text-slate-800">{row.planName}</p>
                  <p className="text-[11px] text-slate-400">{row.trackTitle}</p>
                </div>
                <span
                  className={cn(
                    "font-bold",
                    hasBundleDiscount
                      ? "line-through text-slate-400"
                      : "text-slate-900",
                  )}
                >
                  ₦{row.price.toLocaleString()}/mo
                </span>
              </div>
            ))}

            <div className="pt-3 space-y-2 border-t border-slate-100">
              {/* Bundle discount line */}
              {hasBundleDiscount && (
                <>
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Plans subtotal</span>
                    <span className="line-through">
                      ₦{subtotal.toLocaleString()}/mo
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-violet-600 font-semibold">
                    <span className="flex items-center gap-1">
                      <Zap className="size-3.5 fill-violet-600" />
                      Bundle savings ({activeBundle!.name})
                    </span>
                    <span>− ₦{bundleDiscountAmount.toLocaleString()}/mo</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Bundle price</span>
                    <span className="font-semibold">
                      ₦{baseMonthlyPrice.toLocaleString()}/mo
                    </span>
                  </div>
                </>
              )}

              {/* Non-bundle path: just show monthly base */}
              {!hasBundleDiscount && (
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Monthly base</span>
                  <span>₦{subtotal.toLocaleString()}/mo</span>
                </div>
              )}

              {config.multiplier > 1 && (
                <div className="flex justify-between text-sm text-slate-500">
                  <span>
                    {config.label} total (×{config.multiplier})
                  </span>
                  <span>₦{periodTotal.toLocaleString()}</span>
                </div>
              )}

              {hasBillingDiscount && (
                <div className="flex justify-between text-sm text-emerald-600 font-semibold">
                  <span className="flex items-center gap-1">
                    <Tag className="size-3.5" />
                    {config.label} discount ({config.discountRate * 100}%)
                  </span>
                  <span>− ₦{billingDiscountAmount.toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between text-base font-black text-slate-900 pt-1">
                <span>Total charged</span>
                <span>
                  ₦{finalAmount.toLocaleString()}
                  <span className="text-sm font-normal text-slate-400">
                    {config.periodSuffix}
                  </span>
                </span>
              </div>

              {hasAnyDiscount && (
                <Badge
                  variant="outline"
                  className="border-emerald-200 bg-emerald-50 text-emerald-700 font-bold text-xs"
                >
                  You save ₦{(bundleDiscountAmount + billingDiscountAmount).toLocaleString()}{" "}
                  {hasBillingDiscount
                    ? `per ${config.label.toLowerCase()} period`
                    : "per month"}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
