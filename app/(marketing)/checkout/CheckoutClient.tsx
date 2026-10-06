"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePaystackPayment } from "react-paystack";
import { toast } from "sonner";
import { useAuth, type User } from "@/store/useAuth";
import { postData } from "@/lib/api";
import { env } from "@/lib/env";
import {
  BILLING_OPTIONS,
  PENDING_CHECKOUT_KEY,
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

const generateRef = () =>
  `STX_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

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
  const [pending, setPending] = useState<PendingCheckout | null>(null);
  const [checkedStorage, setCheckedStorage] = useState(false);
  const [paystackRef, setPaystackRef] = useState(generateRef);
  const [paying, setPaying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessInfo | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(PENDING_CHECKOUT_KEY);
    if (raw) {
      try {
        setPending(JSON.parse(raw) as PendingCheckout);
      } catch {
        localStorage.removeItem(PENDING_CHECKOUT_KEY);
      }
    }
    setCheckedStorage(true);
  }, []);

  const selectedRows: SelectedRow[] = pending
    ? Object.values(pending.selectedPlansByTrack).map((plan) => ({
        planId: plan.id,
        planName: plan.name,
        trackTitle: plan.trackTitle,
        price: plan.price,
      }))
    : [];

  const totals = pending
    ? computeTotals(
        selectedRows,
        pending.billingCycle,
        pending.activeBundle?.bundlePrice ?? null,
      )
    : null;

  const singlePlanPaystackId =
    pending &&
    !pending.activeBundle &&
    pending.billingCycle === "monthly" &&
    selectedRows.length === 1
      ? Object.values(pending.selectedPlansByTrack)[0]?.paystackMonthlyId
      : undefined;

  const config = {
    reference: paystackRef,
    email: user?.email ?? "",
    amount: (totals?.finalAmount ?? 0) * 100,
    publicKey: env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    currency: "NGN",
    ...(singlePlanPaystackId ? { plan: singlePlanPaystackId } : {}),
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initializePayment = usePaystackPayment(config as any);

  // Paystack has already charged the card by the time this runs — a transient
  // network blip here must not look like a lost payment, so retry a couple of
  // times before surfacing the reference for manual support reconciliation.
  async function verifyWithRetry(
    reference: string,
    attemptsLeft = 3,
  ): Promise<VerifyResponse> {
    try {
      return await postData<VerifyResponse>("/payment/verify", {
        reference,
        selectedPlans: selectedRows.map((r) => r.planId),
        amount: totals?.finalAmount ?? 0,
        discountAmount: totals?.discountAmount ?? 0,
        billingCycle: pending?.billingCycle ?? "monthly",
      });
    } catch (err) {
      if (attemptsLeft > 1) {
        await new Promise((r) => setTimeout(r, 1500));
        return verifyWithRetry(reference, attemptsLeft - 1);
      }
      throw err;
    }
  }

  const handlePay = () => {
    if (!user || !pending || selectedRows.length === 0) return;
    setPaying(true);
    setVerifyError(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (initializePayment as any)({
      onSuccess: async (response: { reference?: string }) => {
        const reference = response?.reference ?? paystackRef;
        try {
          const data = await verifyWithRetry(reference);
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
        } catch {
          // Never discard `pending` here — the card was charged, so a refresh
          // must not lose the selection. The reference is the reconciliation
          // handle if this needs a manual fix.
          setVerifyError(reference);
          toast.error(
            "Payment went through but we couldn't confirm it automatically. Contact support with your reference — we'll sort it.",
            { duration: 8000 },
          );
        } finally {
          setPaying(false);
        }
      },
      onClose: () => {
        setPaying(false);
        setPaystackRef(generateRef());
      },
    });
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
            <p>Pick a plan from one of our solution pages and it&apos;ll show up here.</p>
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
          {pending.activeBundle && (
            <div className="pco-bundle-tag">
              {pending.activeBundle.name} bundle active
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
                {totals.bundleDiscountAmount > 0 && totals.billingDiscountAmount > 0
                  ? "Bundle + billing discount"
                  : totals.bundleDiscountAmount > 0
                    ? "Bundle discount"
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
            {pending.billingCycle === "monthly"
              ? "Recurring monthly subscription via Paystack. Cancel anytime from your dashboard."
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
