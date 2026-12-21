"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useAuth, type User } from "@/store/useAuth";
import { postData } from "@/lib/api";
import {
  paymentErrorMessage,
  openPaystackCheckout,
  readPaymentReference,
} from "@/lib/payment-checkout";
import {
  BILLING_OPTIONS,
  PENDING_CHECKOUT_KEY,
  bundleIdFor,
  computeTotals,
  type PendingCheckout,
  type SelectedRow,
} from "@/lib/pricing";
import "./checkout.css";

/**
 * Restored order-summary + payment screen (was the old homepage's
 * `CheckoutDialog`, a centered modal — this is its full-page STAXIS
 * equivalent, reached via `/checkout` after PlanCheckoutPanel).
 *
 * Reads the pending selection dropped by PlanCheckoutPanel in
 * `PENDING_CHECKOUT_KEY` (localStorage). Works whether the visitor arrives
 * straight from the panel (already logged in) or via a round trip through
 * /auth (login or fresh registration) — the selection survives in
 * localStorage across that trip either way.
 */

interface SuccessInfo {
  planNames: string;
  reference: string;
  total: number;
  date: string;
  needsOnboarding: boolean;
}

interface VerifyResponse {
  message: string;
  user?: User;
  alreadyProcessed?: boolean;
}

export default function CheckoutClient() {
  const { user, _hasHydrated, setUser } = useAuth();
  const searchParams = useSearchParams();
  const handledReference = useRef<string | null>(null);
  const [pending, setPending] = useState<PendingCheckout | null>(null);
  const [checkedStorage, setCheckedStorage] = useState(false);
  const [paying, setPaying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessInfo | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const raw = localStorage.getItem(PENDING_CHECKOUT_KEY);
      if (raw) {
        try {
          setPending(JSON.parse(raw) as PendingCheckout);
        } catch {
          localStorage.removeItem(PENDING_CHECKOUT_KEY);
        }
      }
      setCheckedStorage(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const selectedRows: SelectedRow[] = useMemo(
    () =>
      pending
        ? Object.values(pending.selectedPlansByTrack).map((plan) => ({
            planId: plan.id,
            planName: plan.name,
            trackTitle: plan.trackTitle,
            price: plan.price,
          }))
        : [],
    [pending],
  );

  // Sent to the server, which only applies the bundle price when it gets the
  // id and the plans match. A selection saved before bundle ids were stored
  // has no planIds, so it is priced (and charged) as a plain multi-plan order.
  const bundleId = useMemo(
    () =>
      pending?.activeBundle?.planIds
        ? bundleIdFor(
            {
              id: pending.activeBundle.id,
              planIds: pending.activeBundle.planIds,
            },
            selectedRows.map((r) => r.planId),
          )
        : undefined,
    [pending, selectedRows],
  );
  const pricedBundle = bundleId ? (pending?.activeBundle ?? null) : null;

  const totals = useMemo(
    () =>
      pending
        ? computeTotals(
            selectedRows,
            pending.billingCycle,
            pricedBundle?.bundlePrice ?? null,
          )
        : null,
    [pending, selectedRows, pricedBundle],
  );

  const reconcile = useCallback(
    async (reference: string) => {
      const data = await postData<VerifyResponse>("/payment/reconcile", {
        reference,
      });
      if (data.user) setUser(data.user);
      localStorage.removeItem(PENDING_CHECKOUT_KEY);
      setSuccess({
        planNames: selectedRows.map((r) => r.planName).join(" + "),
        reference,
        total: totals?.finalAmount ?? 0,
        date: new Date().toLocaleDateString("en-NG", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        needsOnboarding: data.user?.onboardingCompleted === false,
      });
    },
    [selectedRows, totals, setUser],
  );

  useEffect(() => {
    const reference = readPaymentReference(searchParams);
    if (
      !reference ||
      !checkedStorage ||
      !_hasHydrated ||
      !user ||
      handledReference.current === reference
    )
      return;
    const timer = window.setTimeout(() => {
      handledReference.current = reference;
      setPaying(true);
      setVerifyError(null);
      reconcile(reference)
        .catch(() => {
          setVerifyError(reference);
          toast.error(
            "Payment is not confirmed yet. Keep this reference and check again or contact Support.",
          );
        })
        .finally(() => setPaying(false));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [searchParams, reconcile, checkedStorage, _hasHydrated, user]);

  const handlePay = async () => {
    if (!user || !pending || selectedRows.length === 0) return;
    setPaying(true);
    setVerifyError(null);
    try {
      const data = await postData<{ authorizationUrl: string }>(
        "/payment/initialize",
        {
          selectedPlans: selectedRows.map((row) => row.planId),
          billingCycle: pending.billingCycle,
          ...(bundleId ? { bundleId } : {}),
          autoRenew:
            pending.billingCycle === "monthly" &&
            selectedRows.length === 1 &&
            !pricedBundle,
        },
      );
      openPaystackCheckout(data.authorizationUrl);
    } catch (error: unknown) {
      setVerifyError(
        paymentErrorMessage(
          error,
          "Could not start checkout. Please try again.",
        ),
      );
      setPaying(false);
    }
  };

  if (!checkedStorage || !_hasHydrated) {
    return (
      <div className="plans-checkout-page">
        <div className="pco-loading">Loading your order…</div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="plans-checkout-page">
        <div className="pco-wrap pco-wrap-narrow">
          <div className="pco-success">
            <div className="pco-success-icon">✓</div>
            <h1>Payment successful!</h1>
            <p>Welcome aboard — your subscription is now active.</p>
            <div className="pco-success-details">
              <div>
                <span>Plan(s)</span>
                <strong>{success.planNames}</strong>
              </div>
              <div>
                <span>Reference</span>
                <strong className="mono">{success.reference}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{success.date}</strong>
              </div>
              <div>
                <span>Total paid</span>
                <strong>₦{success.total.toLocaleString()}</strong>
              </div>
            </div>
            <Link
              href={success.needsOnboarding ? "/onboarding" : "/dashboard"}
              className="btn btn-primary btn-block"
            >
              {success.needsOnboarding
                ? "Continue to set up your account →"
                : "Go to dashboard →"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!pending || selectedRows.length === 0) {
    return (
      <div className="plans-checkout-page">
        <div className="pco-wrap pco-wrap-narrow">
          <div className="pco-empty">
            <h1>Nothing to check out yet.</h1>
            <p>
              Pick a plan from one of our solution pages and it&apos;ll show up
              here.
            </p>
            <Link href="/" className="btn btn-primary">
              Browse plans →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const cycleLabel = BILLING_OPTIONS.find(
    (o) => o.value === pending.billingCycle,
  )?.label;

  return (
    <div className="plans-checkout-page">
      <div className="pco-wrap pco-wrap-narrow">
        <div className="pco-head">
          <h1>Confirm and pay.</h1>
          <p>Review your selection, then pay securely with Paystack.</p>
        </div>

        <div className="pco-panel">
          <h2>Your order</h2>
          {pricedBundle && (
            <div className="pco-bundle-tag">
              {pricedBundle.name} bundle active
            </div>
          )}
          {selectedRows.map((row) => (
            <div className="pco-line" key={row.planId}>
              <span>
                {row.planName}
                <span className="pco-line-track">{row.trackTitle}</span>
              </span>
              <span>₦{row.price.toLocaleString()}</span>
            </div>
          ))}
          {totals && totals.discountAmount > 0 && (
            <div className="pco-line discount">
              <span>
                {totals.bundleDiscountAmount > 0 &&
                totals.billingDiscountAmount > 0
                  ? "Bundle + billing discount"
                  : totals.bundleDiscountAmount > 0
                    ? "Bundle discount"
                    : totals.multiPlanDiscountAmount > 0 &&
                        totals.billingDiscountAmount > 0
                      ? `Multi-plan (7.5%) + ${cycleLabel?.toLowerCase()} discount`
                      : totals.multiPlanDiscountAmount > 0
                        ? "Multi-plan discount (7.5%)"
                        : `${cycleLabel} discount`}
              </span>
              <span>−₦{totals.discountAmount.toLocaleString()}</span>
            </div>
          )}
          <div className="pco-total">
            <span>{cycleLabel} total</span>
            <span>₦{(totals?.finalAmount ?? 0).toLocaleString()}</span>
          </div>
          <p className="pco-note">
            {pending.billingCycle === "monthly" &&
            selectedRows.length === 1 &&
            !pricedBundle
              ? "Automatic renewal applies when this monthly plan supports recurring billing. Check the confirmed status or stop future renewals in Billing."
              : pending.billingCycle === "monthly"
                ? "One-time monthly payment for these plans. Renew manually when this period ends."
                : `One-time ${pending.billingCycle === "quarterly" ? "3-month" : "annual"} payment. Renew manually when your period ends.`}
          </p>
        </div>

        <div className="pco-panel">
          {!user ? (
            <>
              <h2>Sign in to pay</h2>
              <p className="pco-sub">
                Your selection is saved — sign in or create an account and
                you&apos;ll land right back here to finish paying.
              </p>
              <div className="pco-auth-ctas">
                <Link href="/auth" className="btn btn-primary btn-block">
                  Log in →
                </Link>
                <Link
                  href="/auth?view=register"
                  className="btn btn-ghost btn-block"
                >
                  Create an account →
                </Link>
              </div>
            </>
          ) : (
            <>
              <h2>Pay with Paystack</h2>
              <div className="pco-signed-in">
                Signed in as{" "}
                <strong>
                  {user.firstName} {user.lastName}
                </strong>{" "}
                ({user.email})
              </div>
              {verifyError && (
                <div className="pco-verify-error">
                  Payment was received (reference{" "}
                  <strong className="mono">{verifyError}</strong>) but we
                  couldn&apos;t confirm it automatically. Contact support with
                  this reference and we&apos;ll activate your subscription
                  manually.
                </div>
              )}
              <button
                type="button"
                className="btn btn-primary btn-block"
                disabled={paying}
                onClick={handlePay}
              >
                {paying
                  ? "Opening payment…"
                  : `Pay ₦${(totals?.finalAmount ?? 0).toLocaleString()} with Paystack`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
