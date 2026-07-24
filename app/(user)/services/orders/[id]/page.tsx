"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { usePaystackPayment } from "react-paystack";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import api from "@/lib/api";
import { env } from "@/lib/env";
import { useAuth } from "@/store/useAuth";
import {
  ServiceOrder,
  ServiceOrderStatus,
  ORDER_STATUS_CONFIG,
  formatNaira,
  formatDate,
  formatDateTime,
} from "@/lib/ondemand";
import "../../services.css";

const generateRef = () =>
  `ODO_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

/* STAXIS pill class per order status. Labels still come from
   ORDER_STATUS_CONFIG so copy stays in one place. */
const ORDER_TAG: Record<ServiceOrderStatus, string> = {
  PENDING_PAYMENT: "tag-warn",
  PAID: "tag-success",
  IN_PROGRESS: "tag-info",
  DELIVERED: "tag-success",
  CLOSED: "tag-neutral",
  CANCELLED: "tag-danger",
};

export default function ServiceOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [payRef, setPayRef] = useState(generateRef);

  const load = useCallback(() => {
    api
      .get(`/services/orders/${id}`)
      .then((r) => setOrder(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const due = order?.total ?? 0;

  const initializePayment = usePaystackPayment({
    reference: payRef,
    email: user?.email ?? "",
    amount: Math.round(due * 100),
    publicKey: env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    currency: "NGN",
  } as never);

  // An order can sit in PENDING_PAYMENT if a checkout was abandoned after the
  // order was created — let the signed-in owner settle it from here.
  const pay = () => {
    if (!user?.email) return toast.error("Your account has no email to bill.");
    setPaying(true);
    (initializePayment as never as (o: unknown) => void)({
      onSuccess: async (resp: { reference?: string }) => {
        try {
          const { data } = await api.post(`/services/orders/${id}/pay`, {
            reference: resp?.reference ?? payRef,
          });
          setOrder(data);
          toast.success("Payment confirmed — we're on it.");
        } catch (err: any) {
          toast.error(
            err?.response?.data?.message ??
              "We couldn't confirm the payment. If you were charged, contact support.",
          );
        } finally {
          setPaying(false);
        }
      },
      onClose: () => {
        setPaying(false);
        setPayRef(generateRef());
        toast.info("Payment cancelled.");
      },
    });
  };

  if (loading) {
    return (
      <div
        style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}
      >
        <Loader text="Loading order…" />
      </div>
    );
  }

  if (!order) {
    return (
      <>
        <div className="page-header">
          <div>
            <Link
              href="/services"
              className="card-link"
              style={{ fontSize: 13 }}
            >
              ← Back to services
            </Link>
            <h1 className="page-title" style={{ marginTop: 6 }}>
              Order
            </h1>
          </div>
        </div>
        <div className="card">
          <div className="empty">
            <div className="empty-title">We couldn&apos;t load this order.</div>
            <div className="empty-sub">
              It may have been removed, or the link is wrong.
            </div>
          </div>
        </div>
      </>
    );
  }

  const s = ORDER_STATUS_CONFIG[order.status];
  const unpaid = order.status === "PENDING_PAYMENT";

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/services" className="card-link" style={{ fontSize: 13 }}>
            ← Back to services
          </Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            Order #{order.orderNumber}
          </h1>
          <p className="page-sub">
            Placed {formatDate(order.createdAt)}
            {order.paidAt ? ` · Paid ${formatDate(order.paidAt)}` : ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className={`tag ${ORDER_TAG[order.status] ?? "tag-neutral"}`}>
            {s.label}
          </span>
        </div>
      </div>

      <div className="csvc-detail">
        {/* Items */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">What you ordered</div>
              <div className="card-sub">Fixed price, agreed up front</div>
            </div>
          </div>
          {order.items.map((item) => (
            <div className="csvc-line" key={item.id}>
              <span>
                {item.name}
                {item.quantity > 1 && (
                  <span className="csvc-qty-x"> × {item.quantity}</span>
                )}
              </span>
              <span className="csvc-amt">{formatNaira(item.lineTotal)}</span>
            </div>
          ))}
          <div className="csvc-total">
            <span className="csvc-total-label">{unpaid ? "Due" : "Paid"}</span>
            <span className="csvc-total-value">{formatNaira(order.total)}</span>
          </div>

          {unpaid ? (
            <>
              <button
                type="button"
                className="btn btn-primary btn-lg btn-block"
                style={{ marginTop: 16 }}
                onClick={pay}
                disabled={paying}
              >
                {paying ? "Processing…" : `Pay ${formatNaira(order.total)}`}
              </button>
              <div className="info-line" style={{ marginTop: 12 }}>
                This order isn&apos;t paid yet, so nothing has started. Secured
                by Paystack.
              </div>
            </>
          ) : (
            <div className="info-line" style={{ marginTop: 16 }}>
              Paid — your receipt is in your inbox and on the billing page.
              We&apos;re on it.
            </div>
          )}
        </div>

        {/* Timeline */}
        {order.events.length > 0 && (
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Progress</div>
                <div className="card-sub">Every step, as it happens</div>
              </div>
            </div>
            <ol className="csvc-timeline">
              {order.events.map((ev) => (
                <li key={ev.id}>
                  <div className="csvc-t-label">
                    {ORDER_STATUS_CONFIG[ev.status]?.label ?? ev.status}
                  </div>
                  <div className="csvc-t-meta">
                    {formatDateTime(ev.createdAt)}
                    {ev.note ? ` · ${ev.note}` : ""}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </>
  );
}
