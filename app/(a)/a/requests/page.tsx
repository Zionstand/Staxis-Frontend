"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader } from "@/components/Loader";
import api from "@/lib/api";
import {
  ServiceRequest,
  ServiceRequestStatus,
  STATUS_CONFIG,
  formatNaira,
  formatDate,
  requesterName,
  requesterEmail,
} from "@/lib/ondemand";
import "./requests.css";

const STATUS_FILTERS: (ServiceRequestStatus | "ALL")[] = [
  "ALL",
  "REQUESTED",
  "SCOPING",
  "QUOTED",
  "APPROVED",
  "INVOICED",
  "PAID",
  "IN_PROGRESS",
  "DELIVERED",
  "CLOSED",
];

/* STAXIS pill class per request status. Labels still come from
   STATUS_CONFIG so copy stays in one place. */
const REQUEST_TAG: Record<ServiceRequestStatus, string> = {
  REQUESTED: "tag-neutral",
  SCOPING: "tag-neutral",
  QUOTED: "tag-warn",
  APPROVED: "tag-info",
  INVOICED: "tag-info",
  PAID: "tag-success",
  IN_PROGRESS: "tag-info",
  DELIVERED: "tag-success",
  CLOSED: "tag-neutral",
  DECLINED: "tag-danger",
  CANCELLED: "tag-neutral",
};

export default function AdminRequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [status, setStatus] = useState<ServiceRequestStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    const qs = status === "ALL" ? "" : `?status=${status}`;
    api
      .get(`/admin/services/requests${qs}`)
      .then((r) => setRequests(r.data))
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
          <h1 className="page-title">On-Demand Requests</h1>
          <p className="page-sub">
            Scope, quote, and deliver pay-as-you-go service engagements
          </p>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Quote requests</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              Custom work waiting to be scoped, quoted, or delivered
            </div>
          </div>
          <div className="filters">
            <select
              className="filter-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as ServiceRequestStatus | "ALL")}
            >
              {STATUS_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All statuses" : STATUS_CONFIG[s].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading requests…" />
          </div>
        ) : requests.length === 0 ? (
          <div className="empty">
            <div className="empty-title">
              No requests
              {status === "ALL"
                ? " yet"
                : ` with status ${STATUS_CONFIG[status as ServiceRequestStatus].label}`}
              .
            </div>
            <div className="empty-sub">Try a different status filter.</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>Requester</th>
                <th>Summary</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Amount</th>
                <th>Submitted</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => {
                const s = STATUS_CONFIG[req.status];
                const email = requesterEmail(req);
                return (
                  <tr
                    key={req.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => router.push(`/a/requests/${req.id}`)}
                  >
                    <td className="td-mono">#{req.requestNumber}</td>
                    <td>
                      <div className="td-primary">{requesterName(req)}</div>
                      {email && <div className="td-sub">{email}</div>}
                    </td>
                    <td>
                      <div className="req-clamp">{req.summary}</div>
                    </td>
                    <td>
                      <span className={`tag ${REQUEST_TAG[req.status] ?? "tag-neutral"}`}>
                        {s.label}
                      </span>
                    </td>
                    <td className="td-mono" style={{ textAlign: "right" }}>
                      {req.quotedAmount != null ? formatNaira(req.quotedAmount) : "—"}
                    </td>
                    <td className="td-mono">{formatDate(req.createdAt)}</td>
                    <td className="td-actions" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/a/requests/${req.id}`} className="btn btn-primary btn-sm">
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
