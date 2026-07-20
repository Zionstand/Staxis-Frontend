"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "ON_HOLD" | "RESOLVED" | "CLOSED";
type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

interface Message {
  id: string;
  body: string;
  isInternal: boolean;
  senderType: string;
  createdAt: string;
  sender: { id: string; firstName: string; lastName: string; role: string };
}
interface Ticket {
  id: string;
  ticketNumber: number;
  subject: string;
  description: string;
  category: string;
  priority: Priority;
  status: TicketStatus;
  createdAt: string;
  resolvedAt: string | null;
  company: { id: string; name: string };
  createdBy: { id: string; firstName: string; lastName: string; email: string };
  assignedTo: { id: string; firstName: string; lastName: string; email: string } | null;
  messages: Message[];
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
const STATUSES: TicketStatus[] = ["OPEN", "IN_PROGRESS", "ON_HOLD", "RESOLVED", "CLOSED"];

export default function AdminTicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyBody, setReplyBody] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .get(`/tickets/admin/${id}`)
      .then((res) => setTicket(res.data))
      .catch(() => {
        toast.error("Failed to load ticket");
        router.push("/a/tickets");
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket?.messages]);

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyBody.trim()) return;
    setSending(true);
    try {
      const res = await api.post(`/tickets/admin/${id}/reply`, { body: replyBody, isInternal });
      setTicket((prev) => (prev ? { ...prev, messages: [...prev.messages, res.data] } : prev));
      setReplyBody("");
      setIsInternal(false);
    } catch {
      toast.error("Failed to send reply");
    } finally {
      setSending(false);
    }
  }

  async function handleStatusChange(status: TicketStatus) {
    setUpdatingStatus(true);
    try {
      const res = await api.patch(`/tickets/admin/${id}/status`, { status });
      setTicket((prev) => (prev ? { ...prev, ...res.data } : prev));
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading ticket..." />
      </div>
    );
  }
  if (!ticket) return null;

  const st = STATUS_TAG[ticket.status];
  const pr = PRIORITY_TAG[ticket.priority];
  const internalStyle: React.CSSProperties = {
    borderColor: "var(--warn)",
    background: "var(--warn-tint)",
  };
  const adminStyle: React.CSSProperties = {
    borderColor: "var(--signal-glow)",
    background: "var(--signal-tint)",
  };

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/a/tickets" className="card-link" style={{ fontSize: 13 }}>← Back to tickets</Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>Ticket #{ticket.ticketNumber}</h1>
          <p className="page-sub">{ticket.subject}</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className={`tag ${st.cls}`}>{st.label}</span>
          <span className={`tag ${pr.cls}`}>{pr.label}</span>
          <select
            className="form-select"
            style={{ width: "auto" }}
            value={ticket.status}
            disabled={updatingStatus}
            onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_TAG[s].label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="detail-grid">
        {/* Thread */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="card">
            <div className="card-header">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div className="card-title" style={{ fontSize: 14 }}>
                  {ticket.createdBy.firstName} {ticket.createdBy.lastName}
                </div>
                <span className="tag tag-neutral">Customer</span>
              </div>
              <span className="td-mono" style={{ fontSize: 11.5, color: "var(--text-3)" }}>
                {formatDate(ticket.createdAt, true)}
              </span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{ticket.description}</p>
          </div>

          {ticket.messages.map((msg) => {
            const isAdmin = msg.senderType === "ADMIN";
            return (
              <div
                className="card"
                key={msg.id}
                style={msg.isInternal ? internalStyle : isAdmin ? adminStyle : undefined}
              >
                <div className="card-header">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <div className="card-title" style={{ fontSize: 14 }}>
                      {msg.sender.firstName} {msg.sender.lastName}
                    </div>
                    <span className={`tag ${isAdmin ? "tag-danger" : "tag-neutral"}`}>
                      {isAdmin ? "Support" : "Customer"}
                    </span>
                    {msg.isInternal && <span className="tag tag-warn">Internal note</span>}
                  </div>
                  <span className="td-mono" style={{ fontSize: 11.5, color: "var(--text-3)" }}>
                    {formatDate(msg.createdAt, true)}
                  </span>
                </div>
                <p style={{ fontSize: 13.5, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{msg.body}</p>
              </div>
            );
          })}
          <div ref={bottomRef} />

          {ticket.status !== "CLOSED" && (
            <div className="card">
              <div className="card-header">
                <div className="card-title" style={{ fontSize: 14 }}>
                  {isInternal ? "Add an internal note" : "Reply to customer"}
                </div>
              </div>
              <form onSubmit={handleReply}>
                <div className="form-group">
                  <textarea
                    className="form-textarea"
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={
                      isInternal
                        ? "Write an internal note (not visible to the customer)..."
                        : "Write your reply to the customer..."
                    }
                  />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-2)", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={isInternal}
                      onChange={(e) => setIsInternal(e.target.checked)}
                      style={{ width: 16, height: 16, accentColor: "var(--warn)" }}
                    />
                    Internal note (hidden from customer)
                  </label>
                  <button type="submit" className="btn btn-primary" disabled={sending || !replyBody.trim()}>
                    {sending ? "Sending..." : isInternal ? "Save note" : "Send reply"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Ticket details</div>
                <div className="card-sub">Customer &amp; assignment</div>
              </div>
            </div>
            {[
              ["Company", ticket.company?.name ?? "—"],
              ["Raised by", `${ticket.createdBy.firstName} ${ticket.createdBy.lastName}`],
              ["Email", ticket.createdBy.email],
              ["Category", ticket.category],
              ["Opened", formatDate(ticket.createdAt, true)],
              ...(ticket.resolvedAt ? [["Resolved", formatDate(ticket.resolvedAt, true)]] : []),
              ["Assigned to", ticket.assignedTo ? `${ticket.assignedTo.firstName} ${ticket.assignedTo.lastName}` : "Unassigned"],
            ].map(([k, v]) => (
              <div key={k} className="kv-row">
                <span className="k">{k}</span>
                <span className="v">{v}</span>
              </div>
            ))}
          </div>

          {ticket.status !== "CLOSED" && ticket.status !== "RESOLVED" && (
            <div className="card card-lg">
              <div className="card-header">
                <div className="card-title">Quick actions</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {ticket.status !== "IN_PROGRESS" && (
                  <button className="btn btn-ghost btn-sm" disabled={updatingStatus} onClick={() => handleStatusChange("IN_PROGRESS")}>
                    Mark in progress
                  </button>
                )}
                {ticket.status !== "ON_HOLD" && (
                  <button className="btn btn-ghost btn-sm" disabled={updatingStatus} onClick={() => handleStatusChange("ON_HOLD")}>
                    Put on hold
                  </button>
                )}
                <button className="btn btn-primary btn-sm" disabled={updatingStatus} onClick={() => handleStatusChange("RESOLVED")}>
                  Mark resolved
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
