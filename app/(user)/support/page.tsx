"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";
import { env } from "@/lib/env";
import { Loader } from "@/components/Loader";
import { TicketModal } from "@/components/staxis-shell/TicketModal";
import { OpenTicketButton } from "@/components/staxis-shell/OpenTicketButton";
import "./support.css";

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

export default function SupportPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "ALL">("ALL");
  const [modalOpen, setModalOpen] = useState(false);

  const email = env.NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS;
  const phone = env.NEXT_PUBLIC_SUPPORT_PHONE_NUMBER;
  const phoneDigits = phone.replace(/[^\d]/g, "");

  useEffect(() => {
    api
      .get("/tickets/my")
      .then((res) => setTickets(res.data))
      .catch(() => toast.error("Failed to load tickets"))
      .finally(() => setLoading(false));
  }, []);

  const count = (s: TicketStatus) => tickets.filter((t) => t.status === s).length;
  const visible =
    statusFilter === "ALL" ? tickets : tickets.filter((t) => t.status === statusFilter);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Support</h1>
          <p className="page-sub">
            Get help from our engineering team, review your tickets, and check your SLA
          </p>
        </div>
        <OpenTicketButton onOpen={() => setModalOpen(true)}>
          <svg viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          Open a ticket
        </OpenTicketButton>
      </div>

      {/* Hero */}
      <div className="support-hero">
        <div>
          <h2>Need help? <span className="accent">We&apos;re on it.</span></h2>
          <p>
            Critical issues get a response within 4 hours, high-priority within 8
            hours, everything else within a business day. Open a ticket below, or
            reach us directly through the channels on the right.
          </p>
          <OpenTicketButton
            onOpen={() => setModalOpen(true)}
            label="Open a ticket now →"
            showBillingEscape
          />
        </div>
        <div className="contact-options">
          <a className="contact-opt" href={`mailto:${email}`}>
            <div className="contact-opt-icon"><svg viewBox="0 0 20 20" fill="none"><path d="M3 6a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V6zm0 0l7 5 7-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
            <div className="contact-opt-body">
              <div className="contact-opt-name">Email</div>
              <div className="contact-opt-sub">{email}</div>
            </div>
          </a>
          <a className="contact-opt" href={`tel:${phone.replace(/\s/g, "")}`}>
            <div className="contact-opt-icon"><svg viewBox="0 0 20 20" fill="none"><path d="M4 4h4l2 4-2 2a10 10 0 004 4l2-2 4 2v4a2 2 0 01-2 2A14 14 0 012 6a2 2 0 012-2z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
            <div className="contact-opt-body">
              <div className="contact-opt-name">Phone (business hours)</div>
              <div className="contact-opt-sub">{phone}</div>
            </div>
          </a>
          <a className="contact-opt" href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer">
            <div className="contact-opt-icon"><svg viewBox="0 0 20 20" fill="none"><path d="M2 10a8 8 0 0114-5l3-3v6h-6l2-2a5 5 0 108 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
            <div className="contact-opt-body">
              <div className="contact-opt-name">WhatsApp</div>
              <div className="contact-opt-sub">Fastest for quick questions</div>
            </div>
          </a>
        </div>
      </div>

      {/* Metrics */}
      <div className="metrics four">
        <div className="metric"><div className="metric-head"><span className="metric-label">Open tickets</span></div><div className="metric-value">{count("OPEN")}</div><div className="metric-foot">{count("OPEN") ? "Awaiting us" : "No pending items"}</div></div>
        <div className="metric"><div className="metric-head"><span className="metric-label">In progress</span></div><div className="metric-value" style={{ color: "var(--info)" }}>{count("IN_PROGRESS")}</div><div className="metric-foot">Engineers working</div></div>
        <div className="metric"><div className="metric-head"><span className="metric-label">Resolved</span></div><div className="metric-value" style={{ color: "var(--success)" }}>{count("RESOLVED")}</div><div className="metric-foot">All time</div></div>
        <div className="metric"><div className="metric-head"><span className="metric-label">Response SLA</span></div><div className="metric-value mono">≤4h</div><div className="metric-foot">Critical issues</div></div>
      </div>

      {/* Ticket history */}
      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Your tickets</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              All support tickets you&apos;ve raised
            </div>
          </div>
          <div className="filters">
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TicketStatus | "ALL")}
            >
              <option value="ALL">All statuses</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="ON_HOLD">On hold</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading tickets..." />
          </div>
        ) : visible.length === 0 ? (
          <div className="empty">
            <svg className="empty-icon" viewBox="0 0 48 48" fill="none"><path d="M8 16a2 2 0 012-2h28a2 2 0 012 2v4a4 4 0 100 8v4a2 2 0 01-2 2H10a2 2 0 01-2-2v-4a4 4 0 100-8v-4z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
            <div className="empty-title">No tickets in this view.</div>
            <div className="empty-sub">Try changing the filter, or open a new ticket if you need help.</div>
            <OpenTicketButton
              onOpen={() => setModalOpen(true)}
              style={{ marginTop: 12 }}
            />
          </div>
        ) : (
          <table>
            <thead>
              <tr><th>Ticket</th><th>Category</th><th>Priority</th><th>Status</th><th>Opened</th><th style={{ textAlign: "right" }}>Actions</th></tr>
            </thead>
            <tbody>
              {visible.map((t) => {
                const st = STATUS_TAG[t.status];
                const pr = PRIORITY_TAG[t.priority];
                return (
                  <tr
                    key={t.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => router.push(`/support/${t.id}`)}
                  >
                    <td>
                      <div className="td-primary">{t.subject}</div>
                      <div className="td-sub">#{t.ticketNumber}</div>
                    </td>
                    <td>{t.category}</td>
                    <td><span className={`tag ${pr.cls}`}>{pr.label}</span></td>
                    <td><span className={`tag ${st.cls}`}>{st.label}</span></td>
                    <td className="td-mono">{fmtDate(t.createdAt)}</td>
                    <td className="td-actions" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/support/${t.id}`} className="btn btn-ghost btn-sm">View thread</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <TicketModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onCreated={(ticket) => router.push(`/support/${ticket.id}`)}
      />
    </>
  );
}
