"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "ON_HOLD" | "RESOLVED" | "CLOSED";
type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

interface Ticket {
  id: string;
  ticketNumber: number;
  subject: string;
  category: string;
  priority: Priority;
  status: TicketStatus;
  createdAt: string;
  company: { id: string; name: string };
  createdBy: { id: string; firstName: string; lastName: string; email: string };
}
interface Stats {
  open: number;
  inProgress: number;
  onHold: number;
  resolved: number;
}

const STATUS_TAG: Record<TicketStatus, { label: string; cls: string }> = {
  OPEN: { label: "Open", cls: "tag-info" },
  IN_PROGRESS: { label: "In progress", cls: "tag-warn" },
  ON_HOLD: { label: "On hold", cls: "tag-neutral" },
  RESOLVED: { label: "Resolved", cls: "tag-success" },
  CLOSED: { label: "Closed", cls: "tag-neutral" },
};
const PRIORITY_TAG: Record<Priority, { label: string; cls: string }> = {
  LOW: { label: "Low", cls: "tag-neutral" },
  MEDIUM: { label: "Medium", cls: "tag-info" },
  HIGH: { label: "High", cls: "tag-warn" },
  URGENT: { label: "Urgent", cls: "tag-danger" },
};

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function AdminTicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "ALL">("ALL");

  const fetchTickets = useCallback(
    (q = "", status: TicketStatus | "ALL" = "ALL", priority: Priority | "ALL" = "ALL") => {
      setLoading(true);
      const params: Record<string, string> = {};
      if (q) params.search = q;
      if (status !== "ALL") params.status = status;
      if (priority !== "ALL") params.priority = priority;
      api
        .get("/tickets/admin", { params })
        .then((res) => setTickets(res.data))
        .catch(() => toast.error("Failed to load tickets"))
        .finally(() => setLoading(false));
    },
    [],
  );

  useEffect(() => {
    fetchTickets();
    api
      .get("/tickets/admin/stats")
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, [fetchTickets]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchTickets(search, statusFilter, priorityFilter);
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tickets</h1>
          <p className="page-sub">Manage and respond to customer support requests</p>
        </div>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Open</span></div>
          <div className="metric-value">{stats?.open ?? 0}</div>
          <div className="metric-foot">Awaiting response</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">In progress</span></div>
          <div className="metric-value" style={{ color: "var(--info)" }}>{stats?.inProgress ?? 0}</div>
          <div className="metric-foot">Engineers working</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">On hold</span></div>
          <div className="metric-value">{stats?.onHold ?? 0}</div>
          <div className="metric-foot">Blocked or waiting</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Resolved</span></div>
          <div className="metric-value" style={{ color: "var(--success)" }}>{stats?.resolved ?? 0}</div>
          <div className="metric-foot">Closed out</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <form onSubmit={handleSearch} style={{ flex: 1, minWidth: 200 }}>
            <input
              className="search-input"
              placeholder="Search tickets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          <div className="filters">
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => {
                const v = e.target.value as TicketStatus | "ALL";
                setStatusFilter(v);
                fetchTickets(search, v, priorityFilter);
              }}
            >
              <option value="ALL">All statuses</option>
              {Object.entries(STATUS_TAG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <select
              className="filter-select"
              value={priorityFilter}
              onChange={(e) => {
                const v = e.target.value as Priority | "ALL";
                setPriorityFilter(v);
                fetchTickets(search, statusFilter, v);
              }}
            >
              <option value="ALL">All priorities</option>
              {Object.entries(PRIORITY_TAG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading tickets..." />
          </div>
        ) : tickets.length === 0 ? (
          <div className="empty">
            <div className="empty-title">No tickets in this view.</div>
            <div className="empty-sub">Try a different search or filter.</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Ticket</th><th>Company</th><th>Category</th><th>Priority</th><th>Status</th><th>Opened</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => {
                const st = STATUS_TAG[t.status];
                const pr = PRIORITY_TAG[t.priority];
                return (
                  <tr key={t.id} style={{ cursor: "pointer" }} onClick={() => router.push(`/a/tickets/${t.id}`)}>
                    <td>
                      <div className="td-primary">{t.subject}</div>
                      <div className="td-sub">
                        #{t.ticketNumber} · {t.createdBy?.firstName} {t.createdBy?.lastName}
                      </div>
                    </td>
                    <td><div className="td-sub">{t.company?.name ?? "—"}</div></td>
                    <td>{t.category}</td>
                    <td><span className={`tag ${pr.cls}`}>{pr.label}</span></td>
                    <td><span className={`tag ${st.cls}`}>{st.label}</span></td>
                    <td className="td-mono">{fmtDate(t.createdAt)}</td>
                    <td className="td-actions" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/a/tickets/${t.id}`} className="btn btn-primary btn-sm">Open</Link>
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
