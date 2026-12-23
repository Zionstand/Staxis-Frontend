/**
 * The one rule for how a company's subscription is shown. `status` alone is not
 * enough: a company that has never paid is stored as ACTIVE. Mirrors the
 * backend's evaluateSubscription, which decides what the company may do.
 */
export type SubscriptionState =
  | "ACTIVE"
  | "AWAITING_PAYMENT"
  | "TRIAL"
  | "PAST_DUE"
  | "CANCELLED";

export function subscriptionState(company: {
  status: string;
  paymentVerified: boolean;
}): SubscriptionState {
  if (company.status === "ACTIVE") {
    return company.paymentVerified ? "ACTIVE" : "AWAITING_PAYMENT";
  }
  return company.status as SubscriptionState;
}

export const SUBSCRIPTION_STATE_LABEL: Record<SubscriptionState, string> = {
  ACTIVE: "Active",
  AWAITING_PAYMENT: "Awaiting payment",
  TRIAL: "Trial",
  PAST_DUE: "Past due",
  CANCELLED: "Cancelled",
};

export const SUBSCRIPTION_STATE_TAG: Record<SubscriptionState, string> = {
  ACTIVE: "tag-success",
  AWAITING_PAYMENT: "tag-warn",
  TRIAL: "tag-info",
  PAST_DUE: "tag-danger",
  CANCELLED: "tag-neutral",
};
