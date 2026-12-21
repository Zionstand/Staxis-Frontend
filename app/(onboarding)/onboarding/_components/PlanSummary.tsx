"use client";

import { ShoppingCart, Tag, Zap } from "lucide-react";
import type { BundleInfo } from "./BundleSection";
import type { BillingCycle } from "@/lib/billing-cycle";
import { MULTI_PLAN_DISCOUNT, type CheckoutTotals } from "@/lib/pricing";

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
  /** Set only while the bundle price actually applies (see PlanForm). */
  activeBundle: BundleInfo | null;
  /** From lib/pricing computeTotals: the same numbers the server charges. */
  totals: CheckoutTotals;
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
  activeBundle,
  totals,
  billingCycle,
}: PlanSummaryProps) => {
  const config = BILLING_CONFIG[billingCycle];
  const {
    subtotal,
    periodSubtotal,
    bundleDiscountAmount,
    multiPlanDiscountAmount,
    billingDiscountAmount,
    discountAmount,
    finalAmount,
  } = totals;
  const hasBillingDiscount = billingDiscountAmount > 0;
  const hasBundleDiscount = activeBundle != null && bundleDiscountAmount > 0;
  const hasMultiPlanDiscount = multiPlanDiscountAmount > 0;
  const hasAnyDiscount = discountAmount > 0;
  const multiPlanPct = `${MULTI_PLAN_DISCOUNT * 100}%`;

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
                : "Monthly billing."}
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
                  : hasMultiPlanDiscount && hasBillingDiscount
                    ? `Multi-plan + ${config.label} billing`
                    : hasMultiPlanDiscount
                      ? `Multi-plan discount (${multiPlanPct})`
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
              {hasBundleDiscount ? (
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
                    <span>
                      − ₦{(subtotal - activeBundle!.bundlePrice).toLocaleString()}
                      /mo
                    </span>
                  </div>
                  <div className="ob-sum-line">
                    <span>Bundle price</span>
                    <span>₦{activeBundle!.bundlePrice.toLocaleString()}/mo</span>
                  </div>
                </>
              ) : (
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
                  <span>
                    ₦{(periodSubtotal - bundleDiscountAmount).toLocaleString()}
                  </span>
                </div>
              )}

              {hasMultiPlanDiscount && (
                <div className="ob-sum-line saving">
                  <span className="with-icon">
                    <Tag />
                    Multi-plan discount ({multiPlanPct})
                  </span>
                  <span>− ₦{multiPlanDiscountAmount.toLocaleString()}</span>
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
                  <span className="naira">₦</span>
                  {finalAmount.toLocaleString()}
                  <span className="unit">{config.periodSuffix}</span>
                </span>
              </div>

              {hasAnyDiscount && (
                <div className="ob-sum-save">
                  <span className="ob-tag ob-tag-success">
                    You save ₦{discountAmount.toLocaleString()}{" "}
                    {
                      {
                        monthly: "a month",
                        quarterly: "every 3 months",
                        annually: "a year",
                      }[billingCycle]
                    }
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
