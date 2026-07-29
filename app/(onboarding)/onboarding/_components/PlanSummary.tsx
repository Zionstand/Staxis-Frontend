"use client";

import { ShoppingCart, Tag, Zap } from "lucide-react";
import type { BundleInfo } from "./BundleSection";
import type { BillingCycle } from "@/lib/billing-cycle";

// Re-exported so existing importers of this module keep working; the single
// definition now lives in lib/billing-cycle.ts alongside the rates.
export type { BillingCycle };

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
    <section className="ob-summary">
      <div className="ob-section-head">
        <span className="ob-section-icon">
          <ShoppingCart />
        </span>
        <div>
          <p className="ob-section-title">Your Selection</p>
          <p className="ob-section-sub">
            {selectedRows.length === 0
              ? "No plans selected yet. Pick from the tracks above."
              : hasBillingDiscount
                ? `${config.label} billing — ${config.discountRate * 100}% discount applied!`
                : "Monthly billing — no discount."}
          </p>
        </div>
      </div>

      {selectedRows.length === 0 ? (
        <div className="ob-sum-empty">
          Click any plan card above to add it to your selection.
        </div>
      ) : (
        <div className={`ob-sum-card${hasAnyDiscount ? " discounted" : ""}`}>
          {hasAnyDiscount && (
            <div className="ob-sum-flag">
              {hasBundleDiscount && <Zap />}
              {hasBundleDiscount && !hasBillingDiscount
                ? `${activeBundle!.name} bundle pricing`
                : hasBundleDiscount
                  ? `Bundle + ${config.label} billing`
                  : `${config.label} billing — ${config.discountRate * 100}% off`}
            </div>
          )}

          <div className="ob-sum-body">
            {selectedRows.map((row) => (
              <div key={row.planId} className="ob-sum-row">
                <div>
                  <p className="ob-sum-plan">{row.planName}</p>
                  <p className="ob-sum-track">{row.trackTitle}</p>
                </div>
                <span
                  className={`ob-sum-amount${hasBundleDiscount ? " struck" : ""}`}
                >
                  ₦{row.price.toLocaleString()}/mo
                </span>
              </div>
            ))}

            <div className="ob-sum-lines">
              {/* Bundle discount line */}
              {hasBundleDiscount && (
                <>
                  <div className="ob-sum-line struck">
                    <span>Plans subtotal</span>
                    <span>₦{subtotal.toLocaleString()}/mo</span>
                  </div>
                  <div className="ob-sum-line bundle">
                    <span className="with-icon">
                      <Zap />
                      Bundle savings ({activeBundle!.name})
                    </span>
                    <span>− ₦{bundleDiscountAmount.toLocaleString()}/mo</span>
                  </div>
                  <div className="ob-sum-line">
                    <span>Bundle price</span>
                    <span>₦{baseMonthlyPrice.toLocaleString()}/mo</span>
                  </div>
                </>
              )}

              {/* Non-bundle path: just show monthly base */}
              {!hasBundleDiscount && (
                <div className="ob-sum-line">
                  <span>Monthly base</span>
                  <span>₦{subtotal.toLocaleString()}/mo</span>
                </div>
              )}

              {config.multiplier > 1 && (
                <div className="ob-sum-line">
                  <span>
                    {config.label} total (×{config.multiplier})
                  </span>
                  <span>₦{periodTotal.toLocaleString()}</span>
                </div>
              )}

              {hasBillingDiscount && (
                <div className="ob-sum-line saving">
                  <span className="with-icon">
                    <Tag />
                    {config.label} discount ({config.discountRate * 100}%)
                  </span>
                  <span>− ₦{billingDiscountAmount.toLocaleString()}</span>
                </div>
              )}

              <div className="ob-sum-total">
                <span className="ob-sum-total-label">Total charged</span>
                <span className="ob-sum-total-value">
                  ₦{finalAmount.toLocaleString()}
                  <span className="unit">{config.periodSuffix}</span>
                </span>
              </div>

              {hasAnyDiscount && (
                <div className="ob-sum-save">
                  <span className="ob-tag ob-tag-success">
                    You save ₦
                    {(bundleDiscountAmount + billingDiscountAmount).toLocaleString()}{" "}
                    {hasBillingDiscount
                      ? `per ${config.label.toLowerCase()} period`
                      : "per month"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
