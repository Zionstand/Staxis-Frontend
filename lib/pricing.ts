// Shared billing-cycle math for the plan checkout flow (PlanCheckoutPanel + the
// /checkout page). Ported verbatim from the pre-redesign homepage pricing sheet
// so the numbers a guest sees while picking a plan match what they're charged.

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

export interface SelectedRow {
  planId: string;
  planName: string;
  trackTitle: string;
  price: number;
}

export interface CheckoutTotals {
  subtotal: number;
  bundleDiscountAmount: number;
  billingDiscountAmount: number;
  discountAmount: number;
  finalAmount: number;
}

/**
 * subtotal is the sum of monthly plan prices; bundlePrice (if a bundle is
 * active) overrides that sum as the base before the billing-cycle multiplier
 * and discount are applied.
 */
export function computeTotals(
  selectedRows: SelectedRow[],
  billingCycle: BillingCycle,
  activeBundlePrice: number | null,
): CheckoutTotals {
  const subtotal = selectedRows.reduce((s, r) => s + r.price, 0);
  const multiplier = BILLING_MULTIPLIERS[billingCycle];
  const discountRate = BILLING_DISCOUNTS[billingCycle];

  const bundleDiscountAmount =
    activeBundlePrice != null ? Math.max(0, subtotal - activeBundlePrice) : 0;
  const baseMonthlyPrice =
    activeBundlePrice != null ? activeBundlePrice : subtotal;

  const periodTotal = baseMonthlyPrice * multiplier;
  const billingDiscountAmount = Math.round(periodTotal * discountRate);
  const discountAmount = bundleDiscountAmount + billingDiscountAmount;
  const finalAmount = periodTotal - billingDiscountAmount;

  return {
    subtotal,
    bundleDiscountAmount,
    billingDiscountAmount,
    discountAmount,
    finalAmount,
  };
}

export const PENDING_CHECKOUT_KEY = "care_pending_checkout";

export interface ApiPlan {
  id: string;
  name: string;
  price: number;
  setupFee?: number | null;
  forLabel: string;
  features: string[];
  highlight: boolean;
  isCustom: boolean;
  responseTime: string;
  paystackMonthlyId?: string | null;
}

export interface ApiTrack {
  id: string;
  label: string;
  color: string;
  title: string;
  subtitle: string;
  plans: ApiPlan[];
}

export interface ApiBundlePlan {
  id: string;
  name: string;
  price: number;
  isCustom: boolean;
  paystackMonthlyId?: string | null;
  highlight: boolean;
  track: { id: string; title: string };
}

export interface ApiBundle {
  id: string;
  name: string;
  description: string | null;
  groupLabel: string;
  groupTitle: string;
  groupDesc: string | null;
  layout: string;
  plans: { order: number; plan: ApiBundlePlan }[];
  bundlePrice: number;
  highlight: boolean;
  order: number;
}

export interface PendingCheckout {
  selectedPlansByTrack: Record<string, ApiPlan & { trackTitle: string }>;
  billingCycle: BillingCycle;
  activeBundle: { id: string; name: string; bundlePrice: number } | null;
}
