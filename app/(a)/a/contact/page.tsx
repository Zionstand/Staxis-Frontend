"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import {
  ContactMessage,
  ContactStatus,
  CONTACT_STATUSES,
  CONTACT_STATUS_TAG,
  fmtContactDate,
} from "@/lib/contact";

const preview = (s: string, n = 90) =>
  s.length > n ? `${s.slice(0, n).trimEnd()}…` : s;

export default function AdminContactPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN", "MODERATOR"]);
  const router = useRouter();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ContactStatus | "ALL">("ALL");

  const fetchMessages = useCallback((status: ContactStatus | "ALL" = "ALL") => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (status !== "ALL") params.status = status;
    api
      .get("/admin/contact", { params })
      .then((res) => setMessages(res.data))
      .catch(() => toast.error("Failed to load contact messages"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!allowed) return;
    fetchMessages();
  }, [allowed, fetchMessages]);

  // Search is client-side — the list is small and the backend filters by status.
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.company ?? "").toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q),
    );
  }, [messages, search]);

  const total = messages.length;
  const newCount = messages.filter((m) => m.status === "NEW").length;
  const repliedCount = messages.filter((m) => m.status === "REPLIED").length;

  if (!allowed) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contact messages</h1>
          <p className="page-sub">Enquiries from the website contact form</p>
        </div>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Total</span></div>
          <div className="metric-value">{total}</div>
          <div className="metric-foot">In this view</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">New</span></div>
          <div className="metric-value" style={{ color: "var(--info)" }}>{newCount}</div>
          <div className="metric-foot">Not yet opened</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Replied</span></div>
          <div className="metric-value" style={{ color: "var(--success)" }}>{repliedCount}</div>
          <div className="metric-foot">Handled</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Showing</span></div>
          <div className="metric-value mono">{shown.length}</div>
          <div className="metric-foot">After filters</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Messages</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              Newest first
            </div>
          </div>
          <form
            className="filters"
            style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              className="form-input"
              style={{ width: 200 }}
              placeholder="Search name, email, message…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => {
                const v = e.target.value as ContactStatus | "ALL";
                setStatusFilter(v);
                fetchMessages(v);
              }}
            >
              {CONTACT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All statuses" : CONTACT_STATUS_TAG[s as ContactStatus].label}
                </option>
              ))}
            </select>
          </form>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading messages…" />
          </div>
        ) : shown.length === 0 ? (
          <div className="empty">
            <div className="empty-title">No messages in this view.</div>
            <div className="empty-sub">Enquiries from the contact form land here.</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>From</th>
                <th>Company</th>
                <th>Message</th>
                <th>Status</th>
                <th>Received</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((m) => {
                const st = CONTACT_STATUS_TAG[m.status];
                return (
                  <tr
                    key={m.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => router.push(`/a/contact/${m.id}`)}
                  >
                    <td>
                      <div className="td-primary">{m.name}</div>
                      <div className="td-sub td-mono">{m.email}</div>
                    </td>
                    <td>{m.company || "—"}</td>
                    <td>
                      <div className="td-sub" style={{ maxWidth: 320 }}>
                        {preview(m.message)}
                      </div>
                    </td>
                    <td><span className={`tag ${st.cls}`}>{st.label}</span></td>
                    <td className="td-mono">{fmtContactDate(m.createdAt)}</td>
                    <td className="td-actions" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/a/contact/${m.id}`} className="btn btn-ghost btn-sm">
                        Open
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
