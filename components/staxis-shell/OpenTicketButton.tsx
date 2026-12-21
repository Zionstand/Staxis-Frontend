"use client";

import Link from "next/link";
import { useSubscription } from "@/hooks/use-subscription";
import "./ticket-gate.css";

/**
 * The "Open a ticket" control, gated on subscription.
 *
 * The backend already refuses to create a general ticket without an active
 * subscription (SubscriptionGuard → 402). This mirrors that in the UI so a
 * customer is told up front instead of filling in a form and being rejected.
 *
 * The billing exception is deliberate and matches the guard: someone whose
 * payment has lapsed must still be able to reach us ABOUT that payment,
 * otherwise the people we most need to hear from are the ones we've silenced.
 * `TicketModal` forces `category: "BILLING"` when gated, and the guard checks
 * the stored category on replies so it can't be spoofed.
 */
export function OpenTicketButton({
  onOpen,
  className = "btn btn-primary",
  label = "Open a ticket",
  children,
  style,
  showBillingEscape = false,
  hidePlanLink = false,
}: {
  /** Opens the ticket modal. */
  onOpen: () => void;
  className?: string;
  label?: string;
  /** Icon + label markup for the ungated button; falls back to `label`. */
  children?: React.ReactNode;
  style?: React.CSSProperties;
  /** Also offer the billing-ticket route when gated. */
  showBillingEscape?: boolean;
  /** When gated, drop the plan link: the page already shows the next step. */
  hidePlanLink?: boolean;
}) {
  const { subscription, loading } = useSubscription();

  // While we don't know yet, show the normal control rather than flashing the
  // locked state at subscribed users. The server is still the real gate.
  const gated = !loading && subscription ? !subscription.allowed : false;

  if (!gated) {
    return (
      <button className={className} type="button" onClick={onOpen} style={style}>
        {children ?? label}
      </button>
    );
  }

  return (
    <div className="ticket-gate" style={style}>
      {!hidePlanLink && (
        <Link href="/billing/renew" className={className}>
          Create a subscription plan
        </Link>
      )}
      {showBillingEscape && (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onOpen}
          title="Tickets about payment stay open even without an active plan"
        >
          Having a payment problem?
        </button>
      )}
    </div>
  );
}
