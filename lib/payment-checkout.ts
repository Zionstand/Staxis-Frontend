export function isTrustedPaystackCheckoutUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "checkout.paystack.com" &&
      url.port === "" &&
      url.username === "" &&
      url.password === ""
    );
  } catch {
    return false;
  }
}

export function readPaymentReference(params: URLSearchParams): string | null {
  const reference = params.get("reference");
  const trxref = params.get("trxref");
  if (reference && trxref && reference !== trxref) return null;
  const value = reference || trxref;
  return value && value.length <= 200 && /^[A-Za-z0-9._-]+$/.test(value)
    ? value
    : null;
}

export function openPaystackCheckout(authorizationUrl: unknown) {
  if (!isTrustedPaystackCheckoutUrl(authorizationUrl)) {
    throw new Error("The payment provider returned an invalid checkout URL.");
  }
  window.location.assign(authorizationUrl);
}

export function paymentErrorMessage(error: unknown, fallback: string): string {
  const response = (
    error as { response?: { data?: { message?: unknown } } } | null
  )?.response;
  const message = response?.data?.message;
  if (typeof message === "string" && message.trim()) return message;
  if (Array.isArray(message)) {
    const first = message.find(
      (item): item is string => typeof item === "string" && !!item.trim(),
    );
    if (first) return first;
  }
  return fallback;
}

/**
 * Set in sessionStorage just before onboarding hands off to Paystack. Paystack
 * returns to /billing, which reads it to greet a first-time client with what
 * happens next instead of only a toast.
 */
export const WELCOME_FLAG = "staxis_welcome_after_payment";
