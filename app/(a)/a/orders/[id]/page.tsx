"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import api from "@/lib/api";
import {
  ServiceOrder,
  ServiceOrderStatus,
  ORDER_STATUS_CONFIG,
  formatNaira,
  formatDate,
  formatDateTime,
  requesterName,
  requesterEmail,
} from "@/lib/ondemand";
import "../orders.css";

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

function nextActions(
  status: ServiceOrderStatus,
): { to: ServiceOrderStatus; label: string; variant?: "destructive" | "default" }[] {
  switch (status) {
    case "PENDING_PAYMENT":
      return [{ to: "CANCELLED", label: "Cancel order", variant: "destructive" }];
    case "PAID":
      return [
        { to: "IN_PROGRESS", label: "Start work" },
        { to: "CANCELLED", label: "Cancel", variant: "destructive" },
      ];
    case "IN_PROGRESS":
      return [
        { to: "DELIVERED", label: "Mark delivered" },
        { to: "CANCELLED", label: "Cancel", variant: "destructive" },
      ];
    case "DELIVERED":
      return [{ to: "CLOSED", label: "Close" }];
    default:
      return [];
  }
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api
      .get(`/admin/services/orders/${id}`)
      .then((r) => setOrder(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const transition = async (to: ServiceOrderStatus, label: string) => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/admin/services/orders/${id}/status`, { status: to });
      setOrder(data);
      toast.success(`${label} — done.`);
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Could not update the order.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading order…" />
      </div>
    );
  }
  if (!order) {
    return (
      <>
        <div className="page-header">
          <div>
            <Link href="/a/orders" className="card-link" style={{ fontSize: 13 }}>
              ← Back to orders
            </Link>
            <h1 className="page-title" style={{ marginTop: 6 }}>
              Order
            </h1>
          </div>
        </div>
        <div className="card">
          <div className="empty">
            <div className="empty-title">We couldn&apos;t load this order.</div>
            <div className="empty-sub">It may have been removed, or the link is wrong.</div>
          </div>
        </div>
      </>
    );
  }

  const s = ORDER_STATUS_CONFIG[order.status];
  const email = requesterEmail(order);
  const actions = nextActions(order.status);
  const isGuest = !order.user && !order.company;

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/a/orders" className="card-link" style={{ fontSize: 13 }}>
            ← Back to orders
          </Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            Order #{order.orderNumber}
          </h1>
          <p className="page-sub">
            {requesterName(order)} · Placed {formatDate(order.createdAt)}
            {order.paidAt ? ` · Paid ${formatDate(order.paidAt)}` : ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className={`tag ${ORDER_TAG[order.status] ?? "tag-neutral"}`}>{s.label}</span>
        </div>
      </div>

      <div className="detail-grid">
        {/* Main column */}
        <div className="ord-stack">
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Line items</div>
                <div className="card-sub">{order.items.length} service{order.items.length === 1 ? "" : "s"} on this order</div>
              </div>
            </div>
            {order.items.map((it) => (
              <div className="ord-line" key={it.id}>
                <span>
                  {it.name}
                  {it.quantity > 1 && <span className="ord-qty"> × {it.quantity}</span>}
                </span>
                <span className="ord-amt">{formatNaira(it.lineTotal)}</span>
              </div>
            ))}
            <div className="ord-total">
              <span className="ord-total-label">Total</span>
              <span className="ord-total-value">{formatNaira(order.total)}</span>
            </div>
          </div>

          {order.events.length > 0 && (
            <div className="card card-lg">
              <div className="card-header">
                <div>
                  <div className="card-title">History</div>
                  <div className="card-sub">Every status change on this order</div>
                </div>
              </div>
              <ol className="ord-timeline">
                {order.events.map((ev) => (
                  <li key={ev.id}>
                    <div className="ord-t-label">
                      {ORDER_STATUS_CONFIG[ev.status]?.label ?? ev.status}
                    </div>
                    <div className="ord-t-meta">
                      {formatDateTime(ev.createdAt)}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="ord-stack">
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Customer</div>
                <div className="card-sub">{isGuest ? "Guest checkout" : "Account holder"}</div>
              </div>
            </div>
            {[
              ["Name", requesterName(order)],
              ["Email", email ?? "—"],
              ["Phone", order.guestPhone ?? "—"],
              ["Placed", formatDate(order.createdAt)],
              ["Paid", order.paidAt ? formatDate(order.paidAt) : "—"],
            ].map(([k, v]) => (
              <div className="kv-row" key={k}>
                <span className="k">{k}</span>
                <span className="v">{v}</span>
              </div>
            ))}
          </div>

          {actions.length > 0 && (
            <div className="card card-lg">
              <div className="card-header">
                <div>
                  <div className="card-title">Fulfilment</div>
                  <div className="card-sub">Move this order along</div>
                </div>
              </div>
              <div className="ord-actions">
                {actions.map((a) => (
                  <button
                    key={a.to}
                    type="button"
                    className={`btn btn-sm ${a.variant === "destructive" ? "btn-outline-danger" : "btn-primary"}`}
                    disabled={busy}
                    onClick={() => transition(a.to, a.label)}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
