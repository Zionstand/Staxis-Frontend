"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { usePaystackPayment } from "react-paystack";
import { toast } from "sonner";
import axios from "axios";
import { env } from "@/lib/env";
import {
  ORDER_STATUS_CONFIG,
  ServiceOrder,
  ServiceOrderStatus,
  formatDate,
  formatNaira,
} from "@/lib/ondemand";
import "../../checkout/checkout.css";

/**
 * Magic-link order tracking for guest buyers — the page the receipt email
 * links to. Read-only apart from one thing: an order that was never paid for
 * can still be paid here, so an abandoned checkout is recoverable.
 */

const publicApi = axios.create({ baseURL: env.NEXT_PUBLIC_BACKEND_URL });

const generateRef = () =>
  `ODG_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

const PILL: Record<ServiceOrderStatus, string> = {
  PENDING_PAYMENT: "is-due",
  PAID: "is-paid",
  IN_PROGRESS: "",
  DELIVERED: "is-paid",
  CLOSED: "",
  CANCELLED: "is-dead",
};

export default function TrackOrderClient() {
  const { token } = useParams<{ token: string }>();
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState(generateRef);

  const load = useCallback(() => {
    publicApi
      .get<ServiceOrder>(`/services/orders/track/${token}`)
      .then((r) => setOrder(r.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const initializePayment = usePaystackPayment({
    reference: ref,
    email: order?.guestEmail ?? order?.user?.email ?? "guest@staxis.io",
    amount: Math.round((order?.total ?? 0) * 100),
    publicKey: env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    currency: "NGN",
  } as never);

  const pay = () => {
    setBusy(true);
    (initializePayment as never as (o: unknown) => void)({
      onSuccess: async (resp: { reference?: string }) => {
        try {
          const { data } = await publicApi.post<ServiceOrder>(
            `/services/orders/track/${token}/pay`,
            { reference: resp?.reference ?? ref },
          );
          setOrder(data);
          toast.success("Payment confirmed. We're on it.");
        } catch (e) {
          const m = axios.isAxiosError(e) ? e.response?.data?.message : null;
          toast.error(
            m ?? "We couldn't confirm the payment. If you were charged, email us.",
          );
        } finally {
          setBusy(false);
        }
      },
      onClose: () => {
        setBusy(false);
        setRef(generateRef());
      },
    });
  };

  if (loading) {
    return (
      <div className="ondemand-page">
        <div className="co-loading">Looking up your order…</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="ondemand-page">
        <div className="co-wrap">
          <div className="co-head">
            <h1>We couldn&apos;t find that order.</h1>
            <p>
              The link may be incomplete or out of date. Check the most recent
              email we sent you, or{" "}
              <Link href="/on-demand" className="svc-link">
                browse the catalog
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    );
  }

  const status = ORDER_STATUS_CONFIG[order.status];
  const unpaid = order.status === "PENDING_PAYMENT";

  return (
    <div className="ondemand-page">
      <div className="co-wrap">
        <div className="co-head">
          <Link href="/on-demand" className="svc-link">
            ← On-demand catalog
          </Link>
          <h1>Order #{order.orderNumber}</h1>
          <p>
            Placed {formatDate(order.createdAt)}
            {order.paidAt ? ` · Paid ${formatDate(order.paidAt)}` : ""}
          </p>
          <span
            className={`co-status ${PILL[order.status] ?? ""}`}
            style={{ marginTop: 14 }}
          >
            {status.label}
          </span>
        </div>

        <div className="co-grid">
          <div>
            <div className="co-panel">
              <h2>What you ordered</h2>
              <p className="co-sub">Fixed price, agreed up front.</p>
              {order.items.map((item) => (
                <div className="co-line" key={item.id}>
                  <span className="co-line-name">{item.name}</span>
                  <span className="co-amt">×{item.quantity}</span>
                  <span className="co-amt">{formatNaira(item.lineTotal)}</span>
                </div>
              ))}
              <div className="co-total">
                <span className="co-total-label">
                  {unpaid ? "Due" : "Paid"}
                </span>
                <span className="co-total-value">{formatNaira(order.total)}</span>
              </div>

              {unpaid && (
                <>
                  <button
                    type="button"
                    className="btn btn-primary co-submit"
                    onClick={pay}
                    disabled={busy}
                  >
                    {busy ? "Processing…" : `Pay ${formatNaira(order.total)}`}
                  </button>
                  <p className="co-note">
                    This order isn&apos;t paid yet, so nothing has started. Secured
                    by Paystack.
                  </p>
                </>
              )}
            </div>

            {order.events.length > 0 && (
              <div className="co-panel">
                <h2>Progress</h2>
                <p className="co-sub">Every step, as it happens.</p>
                <ol className="co-steps">
                  {order.events.map((ev) => (
                    <li key={ev.id}>
                      <div className="co-step-label">
                        {ORDER_STATUS_CONFIG[ev.status]?.label ?? ev.status}
                      </div>
                      <div className="co-step-meta">
                        {formatDate(ev.createdAt)}
                        {ev.note ? ` · ${ev.note}` : ""}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <div className="co-panel">
            <h2>Your account</h2>
            <p className="co-sub">Everything in one place.</p>
            <p
              style={{
                fontSize: 14.5,
                lineHeight: 1.7,
                color: "var(--text-mute-dark)",
              }}
            >
              {order.status === "PENDING_PAYMENT"
                ? "Once payment clears we'll set up a Staxis account against your email so you can follow this and anything else you buy from one dashboard."
                : "We've set up a Staxis account against your email. To set a password, use “Forgot password” on the sign-in page."}
            </p>
            <Link
              href="/auth"
              className="btn btn-primary co-submit"
              style={{ display: "inline-flex" }}
            >
              Go to sign in
            </Link>
            <p className="co-note">
              Keep this link — it works without signing in.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
