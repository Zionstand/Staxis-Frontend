"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader } from "@/components/Loader";
import api from "@/lib/api";
import {
  ServiceOrder,
  ServiceOrderStatus,
  ORDER_STATUS_CONFIG,
  formatNaira,
  formatDate,
  requesterName,
  requesterEmail,
} from "@/lib/ondemand";
import "./orders.css";

const FILTERS: (ServiceOrderStatus | "ALL")[] = [
  "ALL",
  "PENDING_PAYMENT",
  "PAID",
  "IN_PROGRESS",
  "DELIVERED",
  "CLOSED",
  "CANCELLED",
];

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

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [status, setStatus] = useState<ServiceOrderStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    const qs = status === "ALL" ? "" : `?status=${status}`;
    api
      .get(`/admin/services/orders${qs}`)
      .then((r) => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-sub">Paid On-Demand purchases to fulfil and deliver</p>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Service orders</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              Direct catalogue purchases, newest first
            </div>
          </div>
          <div className="filters">
            <select
              className="filter-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as ServiceOrderStatus | "ALL")}
            >
              {FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All statuses" : ORDER_STATUS_CONFIG[s].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading orders…" />
          </div>
        ) : orders.length === 0 ? (
          <div className="empty">
            <div className="empty-title">No orders here yet.</div>
            <div className="empty-sub">Try a different status filter.</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Services</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Total</th>
                <th>Placed</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const s = ORDER_STATUS_CONFIG[o.status];
                const email = requesterEmail(o);
                return (
                  <tr
                    key={o.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => router.push(`/a/orders/${o.id}`)}
                  >
                    <td className="td-mono">#{o.orderNumber}</td>
                    <td>
                      <div className="td-primary">{requesterName(o)}</div>
                      {email && <div className="td-sub">{email}</div>}
                    </td>
                    <td>
                      <div className="ord-clamp">{o.items.map((i) => i.name).join(", ")}</div>
                    </td>
                    <td>
                      <span className={`tag ${ORDER_TAG[o.status] ?? "tag-neutral"}`}>{s.label}</span>
                    </td>
                    <td className="td-mono" style={{ textAlign: "right" }}>
                      {formatNaira(o.total)}
                    </td>
                    <td className="td-mono">{formatDate(o.createdAt)}</td>
                    <td className="td-actions" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/a/orders/${o.id}`} className="btn btn-primary btn-sm">
                        Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
