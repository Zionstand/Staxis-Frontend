/**
 * Subscription billing cycles and their prepayment discounts.
 *
 * Mirrors `backend/src/utils/billing-cycle.ts`. The rates live in both places
 * because the customer must see the figure before they are charged it — but the
 * server recomputes independently and its number is the one that is billed. If
 * you change a rate, change it on both sides in the same commit.
 */

export type BillingCycle = "monthly" | "quarterly" | "annually";

export const BILLING_OPTIONS: {
  value: BillingCycle;
  label: string;
  badge?: string;
}[] = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly", badge: "5% off" },
  { value: "annually", label: "Annually", badge: "10% off" },
];

/** Months of service bought in one payment. */
export const BILLING_MULTIPLIERS: Record<BillingCycle, number> = {
  monthly: 1,
  quarterly: 3,
  annually: 12,
};

export const BILLING_DISCOUNTS: Record<BillingCycle, number> = {
  monthly: 0,
  quarterly: 0.05,
  annually: 0.1,
};

/** Short unit for a price headline: "/mo", "/qtr", "/yr". */
export const PER_LABEL: Record<BillingCycle, string> = {
  monthly: "mo",
  quarterly: "qtr",
  annually: "yr",
};

/** Plain-English period name used in "billed annually" style copy. */
export const CYCLE_ADVERB: Record<BillingCycle, string> = {
  monthly: "monthly",
  quarterly: "quarterly",
  annually: "annually",
};

export const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;

/**
 * Price a combined monthly subtotal for one billing period.
 *
 * Rounding matches the backend exactly (`Math.round` on the discount, not on the
 * total) so the amount shown is the amount charged to the kobo.
 */
export function computePeriodAmount(monthlySubtotal: number, cycle: BillingCycle) {
  const multiplier = BILLING_MULTIPLIERS[cycle] ?? 1;
  const discountRate = BILLING_DISCOUNTS[cycle] ?? 0;

  const periodSubtotal = monthlySubtotal * multiplier;
  const discountAmount = Math.round(periodSubtotal * discountRate);
  const finalAmount = periodSubtotal - discountAmount;

  return {
    multiplier,
    discountRate,
    periodSubtotal,
    discountAmount,
    finalAmount,
    /**
     * What the headline shows: the per-month cost after the cycle discount, so
     * tiers stay comparable when the customer switches tabs.
     */
    monthlyEquivalent: finalAmount / multiplier,
  };
}
