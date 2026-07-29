"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { usePaystackPayment } from "react-paystack";
import api from "@/lib/api";
import { env } from "@/lib/env";
import { useAuth, type User } from "@/store/useAuth";
import {
  CheckoutLoginForm,
  CheckoutRegisterForm,
} from "@/components/auth/CheckoutAuthForm";
import {
  computePeriodAmount,
  naira,
  PER_LABEL,
  type BillingCycle,
} from "@/lib/billing-cycle";
import "./checkout-modal.css";

/** The plan a visitor picked on a solution page. */
export type CheckoutSelection = {
  planId: string;
  /** Owning track id — the key onboarding's restore logic requires. */
  trackId: string;
  planName: string;
  trackTitle: string;
  monthlyPrice: number;
  isCustom: boolean;
};

/**
 * Written when a visitor picks a plan but cannot pay yet. `PlanForm` in
 * onboarding already reads this key and pre-selects the plan and cycle — this
 * is the writer that went missing in the redesign, so the shape below must stay
 * exactly what that reader parses.
 */
const PENDING_CHECKOUT_KEY = "care_pending_checkout";

type CheckoutContext = {
  email: string;
  hasCompany: boolean;
  canPayNow: boolean;
  companyName?: string;
  subscriptionStatus?: string;
  paymentVerified?: boolean;
  currentPlans: {
    id: string;
    name: string;
    price: number;
    trackId: string;
    trackTitle: string;
  }[];
};

const generateRef = () =>
  `REF_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

const CUSTOM_EMAIL = "staxis@zionstand.com";

/**
 * Returns false if the selection could not be stored, so the caller can avoid
 * promising a restore that will not happen.
 *
 * The key MUST be the real track id. PlanForm restores with
 * `prefilled[trackId] = plan.id` and then matches on `selectedPlans[track.id]`;
 * key it by anything else and the restore silently pre-selects nothing while
 * still clearing the stored value — the customer loses their pick and is told
 * it was restored.
 */
function savePendingCheckout(
  selection: CheckoutSelection,
  cycle: BillingCycle,
): boolean {
  if (!selection.trackId) return false;
  try {
    localStorage.setItem(
      PENDING_CHECKOUT_KEY,
      JSON.stringify({
        selectedPlansByTrack: {
          [selection.trackId]: { id: selection.planId },
        },
        billingCycle: cycle,
      }),
    );
    return true;
  } catch {
    // Private browsing or a full quota — the customer can still pick the plan
    // again in onboarding, so this must never block the redirect.
    return false;
  }
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function CheckoutModal({
  open,
  onClose,
  selection,
  billingCycle,
}: {
  open: boolean;
  onClose: () => void;
  selection: CheckoutSelection | null;
  billingCycle: BillingCycle;
}) {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const titleId = useId();

  const [context, setContext] = useState<CheckoutContext | null>(null);
  const [loadingContext, setLoadingContext] = useState(false);
  const [pending, setPending] = useState(false);
  const [authView, setAuthView] = useState<"login" | "register">("login");
  const [paystackRef, setPaystackRef] = useState(generateRef);
  const modalRef = useRef<HTMLDivElement>(null);

  // Fetch what the signed-in visitor already holds. Runs on open (and again if
  // they sign in inside the modal) because the answer decides which of the
  // three states below renders.
  const loadContext = useCallback(async () => {
    setLoadingContext(true);
    try {
      const res = await api.get("/payment/checkout-context");
      setContext(res.data as CheckoutContext);
    } catch {
      setContext(null);
    } finally {
      setLoadingContext(false);
    }
  }, []);

  useEffect(() => {
    if (open && user) void loadContext();
    if (!open) {
      setContext(null);
      setAuthView("login");
    }
  }, [open, user, loadContext]);

  // Persist the pick as soon as a signed-out visitor opens checkout, rather than
  // on submit. It survives them registering, verifying email, or wandering off
  // to /auth in another tab — and the register flow reads this key to decide its
  // post-signup message, which it does before our onSuccess would fire.
  useEffect(() => {
    if (open && !user && selection && !selection.isCustom) {
      savePendingCheckout(selection, billingCycle);
    }
  }, [open, user, selection, billingCycle]);

  // Lock background scroll while the dialog is up.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Focus into the dialog on open and hand it back on close. Deliberately keyed
  // on `open` alone — folding this into the keydown effect below would re-run it
  // whenever the parent hands down a new `onClose`, yanking focus out of
  // whatever field the visitor was typing in.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    modalRef.current?.focus();
    return () => opener?.focus?.();
  }, [open]);

  // Escape to close, Tab kept inside the dialog. Without the trap, tabbing walks
  // off into the pricing table behind the overlay, which is unusable with a
  // keyboard or a screen reader.
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !modalRef.current) return;
      const items = Array.from(
        modalRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === modalRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const pricing = computePeriodAmount(selection?.monthlyPrice ?? 0, billingCycle);

  // A plan already held on this track is being upgraded, not added alongside —
  // the backend enforces the same one-per-track rule when it merges.
  const displacedPlan = context?.currentPlans.find(
    (p) => p.trackTitle === selection?.trackTitle && p.id !== selection?.planId,
  );
  const alreadyOnThisPlan = context?.currentPlans.some(
    (p) => p.id === selection?.planId,
  );

  const paystackConfig = {
    reference: paystackRef,
    email: context?.email ?? user?.email ?? "",
    amount: Math.round(pricing.finalAmount * 100),
    publicKey: env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    currency: "NGN",
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initializePayment = usePaystackPayment(paystackConfig as any);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onPaymentSuccess = async (response: any) => {
    if (!selection) return;
    setPending(true);
    try {
      const res = await api.post("/payment/verify", {
        reference: response?.reference ?? paystackRef,
        selectedPlans: [selection.planId],
        amount: pricing.finalAmount,
        discountAmount: pricing.discountAmount,
        billingCycle,
        // The visitor only saw this one track. 'merge' keeps every other track
        // they already pay for instead of replacing the whole subscription.
        mode: "merge",
      });
      if (res.data?.user) setUser(res.data.user as User);
      toast.success("Payment successful. Your plan is active.");
      onClose();
      router.push("/dashboard");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "We couldn't confirm that payment. If you were charged, contact support and quote your reference.",
      );
    } finally {
      setPending(false);
    }
  };

  const onPaymentClose = () => {
    // Paystack reuses a reference only once; a fresh one lets them retry.
    setPaystackRef(generateRef());
    toast.info("Payment cancelled. Your selection is still here.");
  };

  const handlePay = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (initializePayment as any)({
      onSuccess: onPaymentSuccess,
      onClose: onPaymentClose,
    });
  };

  /** Not enough account set up to charge — hand off to onboarding, carrying the pick. */
  const handleContinueToOnboarding = () => {
    if (!selection) return;
    const saved = savePendingCheckout(selection, billingCycle);
    toast.info(
      saved
        ? "Finish setting up your company, then you can pay."
        : "Finish setting up your company, then pick your plan again.",
    );
    onClose();
    router.push("/onboarding");
  };

  if (!open || !selection) return null;

  const perLabel = PER_LABEL[billingCycle];

  /**
   * The one-line price recap that rides above every pre-payment state. Signed-out
   * visitors previously saw the plan name and nothing else while filling in a
   * login form — no price, no cycle — which is the moment they are most likely
   * to abandon. It is deliberately not shown for custom plans (no price exists)
   * or on the final step (the full breakdown is right there).
   */
  const priceRecap = (
    <div className="ck-recap">
      <div className="ck-recap-main">
        <span className="ck-recap-k">Your plan</span>
        <span className="ck-recap-v">
          {naira(pricing.finalAmount)}
          <small>/{perLabel}</small>
        </span>
      </div>
      <div className="ck-recap-meta">
        <span className="ck-chip">{billingCycle}</span>
        {pricing.discountAmount > 0 && (
          <span className="ck-chip ck-chip--save">
            {Math.round(pricing.discountRate * 100)}% off
          </span>
        )}
      </div>
    </div>
  );

  // ── Body states ───────────────────────────────────────────────────────────
  let body: React.ReactNode;

  if (selection.isCustom) {
    body = (
      <div className="ck-state">
        <p className="ck-lead">
          {selection.planName} is scoped per engagement, so there is no fixed
          price to charge up front.
        </p>
        <p className="ck-note">
          Tell us about your environment and we&apos;ll come back with a written
          proposal.
        </p>
        <a href={`mailto:${CUSTOM_EMAIL}`} className="ck-submit ck-submit--link">
          Request a custom proposal
        </a>
      </div>
    );
  } else if (!user) {
    body = (
      <div className="ck-state">
        {priceRecap}

        <div className="ck-tabs" role="tablist" aria-label="Account">
          <button
            type="button"
            role="tab"
            id="ck-tab-login"
            aria-selected={authView === "login"}
            aria-controls="ck-panel-auth"
            className={`ck-tab${authView === "login" ? " is-active" : ""}`}
            onClick={() => setAuthView("login")}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            id="ck-tab-register"
            aria-selected={authView === "register"}
            aria-controls="ck-panel-auth"
            className={`ck-tab${authView === "register" ? " is-active" : ""}`}
            onClick={() => setAuthView("register")}
          >
            Create account
          </button>
        </div>

        <p className="ck-note ck-note--tight">
          {authView === "login"
            ? "Sign in and we'll take you straight to payment. Your selection is saved."
            : "New accounts finish a short company setup before payment. Your selection is saved."}
        </p>

        <div
          className="ck-panel"
          id="ck-panel-auth"
          role="tabpanel"
          aria-labelledby={
            authView === "login" ? "ck-tab-login" : "ck-tab-register"
          }
        >
          {authView === "login" ? (
            <CheckoutLoginForm onSuccess={() => void loadContext()} />
          ) : (
            <CheckoutRegisterForm
              onSuccess={() => {
                // The selection was already stored when the modal opened (see
                // the effect above) — the register hook reads that key to word
                // its own toast, and it does so before calling this callback.
                onClose();
                router.push("/onboarding");
              }}
            />
          )}
        </div>
      </div>
    );
  } else if (loadingContext) {
    body = (
      <div className="ck-state ck-loading" role="status">
        <span className="ck-spinner" aria-hidden />
        Checking your account…
      </div>
    );
  } else if (!context) {
    body = (
      <div className="ck-state">
        <p className="ck-lead">We couldn&apos;t reach your account just now.</p>
        <p className="ck-note">
          Check your connection and try again — nothing has been charged.
        </p>
        <button
          type="button"
          className="ck-submit"
          onClick={() => void loadContext()}
        >
          Try again
        </button>
      </div>
    );
  } else if (!context.hasCompany) {
    body = (
      <div className="ck-state">
        {priceRecap}
        <p className="ck-lead">
          One step first — we need your company details before we can bill you.
        </p>
        <p className="ck-note">
          Your {selection.planName} selection is saved and will be waiting at the
          payment step.
        </p>
        <button
          type="button"
          className="ck-submit"
          onClick={handleContinueToOnboarding}
        >
          Continue to setup
        </button>
      </div>
    );
  } else if (alreadyOnThisPlan) {
    body = (
      <div className="ck-state">
        <p className="ck-lead">
          You&apos;re already subscribed to {selection.planName}.
        </p>
        <p className="ck-note">
          Manage renewals and billing cycles from your billing page.
        </p>
        <button
          type="button"
          className="ck-submit"
          onClick={() => {
            onClose();
            router.push("/billing");
          }}
        >
          Go to billing
        </button>
      </div>
    );
  } else {
    body = (
      <>
        <div className="ck-summary">
          <div className="ck-row">
            <span className="ck-k">Plan</span>
            <span className="ck-v">
              {selection.planName}
              <small>{selection.trackTitle}</small>
            </span>
          </div>

          {displacedPlan && (
            <div className="ck-row ck-upgrade">
              <span className="ck-k">Replaces</span>
              <span className="ck-v">
                {displacedPlan.name}
                <small>one plan per track</small>
              </span>
            </div>
          )}

          <div className="ck-row">
            <span className="ck-k">Billing</span>
            <span className="ck-v ck-cap">{billingCycle}</span>
          </div>

          <div className="ck-row">
            <span className="ck-k">
              {naira(selection.monthlyPrice)} × {pricing.multiplier} month
              {pricing.multiplier > 1 ? "s" : ""}
            </span>
            <span className="ck-v">{naira(pricing.periodSubtotal)}</span>
          </div>

          {pricing.discountAmount > 0 && (
            <div className="ck-row ck-save">
              <span className="ck-k">
                {Math.round(pricing.discountRate * 100)}% prepay discount
              </span>
              <span className="ck-v">−{naira(pricing.discountAmount)}</span>
            </div>
          )}

          <div className="ck-row ck-total">
            <span className="ck-k">Due today</span>
            <span className="ck-v">
              {naira(pricing.finalAmount)}
              <small>/{perLabel}</small>
            </span>
          </div>
        </div>

        {context.currentPlans.length > 0 && !displacedPlan && (
          <p className="ck-note ck-adds">
            Adds to your existing subscription —{" "}
            {context.currentPlans.map((p) => p.name).join(", ")} stays active.
          </p>
        )}

        <button
          type="button"
          className="ck-submit"
          onClick={handlePay}
          disabled={pending}
        >
          {pending ? "Confirming…" : `Pay ${naira(pricing.finalAmount)}`}
        </button>
        <p className="ck-fine">
          Secured by Paystack. Cancel anytime from your billing page.
        </p>
      </>
    );
  }

  return (
    <div
      className="ck-overlay"
      // mousedown, not click: a text selection that starts inside the dialog and
      // ends on the backdrop fires `click` on the overlay and would close it
      // mid-form.
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ck-modal"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="ck-head">
          <div className="ck-head-text">
            <span className="ck-eyebrow">{selection.trackTitle}</span>
            <h3 id={titleId}>{selection.planName}</h3>
          </div>
          <button
            type="button"
            className="ck-close"
            onClick={onClose}
            aria-label="Close checkout"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
              <path
                d="M6 6l12 12M18 6L6 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <div className="ck-body">{body}</div>
      </div>
    </div>
  );
}
