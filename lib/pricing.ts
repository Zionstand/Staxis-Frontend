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
  /** Sum of the selected plans' monthly catalogue prices. */
  subtotal: number;
  /** subtotal for the whole billing period, before any discount. */
  periodSubtotal: number;
  /** Period saving from an admin-set bundle price. */
  bundleDiscountAmount: number;
  /** Period saving the server gives any 2+ plans bought without a bundle. */
  multiPlanDiscountAmount: number;
  /** Period saving from paying quarterly or annually. */
  billingDiscountAmount: number;
  /** All three discounts together. */
  discountAmount: number;
  /** What Paystack is asked to charge. */
  finalAmount: number;
}

/** The server takes this off 2+ plans bought together without a bundle. */
export const MULTI_PLAN_DISCOUNT = 0.075;

/**
 * Mirrors the backend's `initializePayment` pricing exactly (payment.service.ts),
 * so the total shown is the total charged:
 *
 * - With a bundle, the bundle price replaces the plans' monthly sum.
 * - Without one, 2+ plans get MULTI_PLAN_DISCOUNT off the period subtotal.
 * - The billing-cycle discount is then taken off the (bundle or catalogue)
 *   period price, rounded to whole naira.
 *
 * The bundle only counts when the checkout also sends its id (`bundleId`);
 * without it the server prices the plans as a plain multi-plan order.
 */
export function computeTotals(
  selectedRows: SelectedRow[],
  billingCycle: BillingCycle,
  activeBundlePrice: number | null,
): CheckoutTotals {
  const subtotal = selectedRows.reduce((s, r) => s + r.price, 0);
  const multiplier = BILLING_MULTIPLIERS[billingCycle];
  const discountRate = BILLING_DISCOUNTS[billingCycle];

  const periodSubtotal = subtotal * multiplier;
  const basePeriod =
    activeBundlePrice != null ? activeBundlePrice * multiplier : periodSubtotal;

  const billingDiscountAmount = Math.round(basePeriod * discountRate);
  const bundleDiscountAmount =
    activeBundlePrice != null ? periodSubtotal - basePeriod : 0;
  const multiPlanDiscountAmount =
    activeBundlePrice == null && selectedRows.length >= 2
      ? Math.round(basePeriod * MULTI_PLAN_DISCOUNT)
      : 0;

  const discountAmount =
    billingDiscountAmount + bundleDiscountAmount + multiPlanDiscountAmount;

  return {
    subtotal,
    periodSubtotal,
    bundleDiscountAmount,
    multiPlanDiscountAmount,
    billingDiscountAmount,
    discountAmount,
    finalAmount: periodSubtotal - discountAmount,
  };
}

/**
 * Whether a bundle can be offered. The server refuses a bundle with fewer than
 * two plans, a price of zero, or a price above its plans' combined price, and a
 * bundle whose plans were removed comes back from /bundles with none, which
 * otherwise shows as "₦0/mo, save ₦-1,512,000/yr".
 */
export function isUsableBundle(bundle: {
  bundlePrice: number;
  plans: { plan: { price: number; isCustom?: boolean } }[];
}): boolean {
  if (bundle.plans.length < 2) return false;
  if (bundle.plans.some(({ plan }) => plan.isCustom)) return false;
  const regular = bundle.plans.reduce((s, { plan }) => s + plan.price, 0);
  return bundle.bundlePrice > 0 && bundle.bundlePrice <= regular;
}

/**
 * The bundle id to send to /payment/initialize: only while the selection is
 * still exactly the bundle's plans, which is the only case the server accepts.
 */
export function bundleIdFor(
  bundle: { id: string; planIds: string[] } | null,
  selectedPlanIds: string[],
): string | undefined {
  if (!bundle) return undefined;
  const same =
    bundle.planIds.length === selectedPlanIds.length &&
    bundle.planIds.every((id) => selectedPlanIds.includes(id));
  return same ? bundle.id : undefined;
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
  activeBundle: {
    id: string;
    name: string;
    bundlePrice: number;
    planIds?: string[];
  } | null;
}
