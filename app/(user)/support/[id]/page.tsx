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

export default function SupportTicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyBody, setReplyBody] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .get(`/tickets/my/${id}`)
      .then((res) => setTicket(res.data))
      .catch(() => {
        toast.error("Ticket not found");
        router.push("/support");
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
      const res = await api.post(`/tickets/my/${id}/reply`, { body: replyBody });
      setTicket((prev) => (prev ? { ...prev, messages: [...prev.messages, res.data] } : prev));
      setReplyBody("");
      toast.success("Reply sent");
    } catch {
      toast.error("Failed to send reply");
    } finally {
      setSending(false);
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
  const isClosed = ticket.status === "CLOSED" || ticket.status === "RESOLVED";

  const supportStyle: React.CSSProperties = {
    borderColor: "var(--signal-glow)",
    background: "var(--signal-tint)",
  };

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/support" className="card-link" style={{ fontSize: 13 }}>← Back to support</Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>Ticket #{ticket.ticketNumber}</h1>
          <p className="page-sub">{ticket.subject}</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className={`tag ${st.cls}`}>{st.label}</span>
          <span className={`tag ${pr.cls}`}>{pr.label}</span>
        </div>
      </div>

      {/* Metadata */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 12.5, color: "var(--text-2)", marginBottom: 20 }}>
        <span>Category: <b style={{ color: "var(--text)" }}>{ticket.category}</b></span>
        <span style={{ color: "var(--text-3)" }}>·</span>
        <span>Opened: <b style={{ color: "var(--text)" }}>{formatDate(ticket.createdAt, true)}</b></span>
        {ticket.resolvedAt && (
          <>
            <span style={{ color: "var(--text-3)" }}>·</span>
            <span>Resolved: <b style={{ color: "var(--text)" }}>{formatDate(ticket.resolvedAt, true)}</b></span>
          </>
        )}
      </div>

      {/* Thread */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 760 }}>
        {/* Original */}
        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ fontSize: 14 }}>Your message</div>
            <span className="td-mono" style={{ fontSize: 11.5, color: "var(--text-3)" }}>{formatDate(ticket.createdAt, true)}</span>
          </div>
          <p style={{ fontSize: 13.5, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{ticket.description}</p>
        </div>

        {ticket.messages.map((msg) => {
          const isSupport = msg.senderType === "ADMIN";
          return (
            <div className="card" key={msg.id} style={isSupport ? supportStyle : undefined}>
              <div className="card-header">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div className="card-title" style={{ fontSize: 14 }}>
                    {isSupport ? "Support team" : `${msg.sender.firstName} ${msg.sender.lastName}`}
                  </div>
                  <span className={`tag ${isSupport ? "tag-danger" : "tag-neutral"}`}>
                    {isSupport ? "Support" : "You"}
                  </span>
                </div>
                <span className="td-mono" style={{ fontSize: 11.5, color: "var(--text-3)" }}>{formatDate(msg.createdAt, true)}</span>
              </div>
              <p style={{ fontSize: 13.5, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{msg.body}</p>
            </div>
          );
        })}
        <div ref={bottomRef} />

        {/* Reply / closed */}
        {isClosed ? (
          <div className="card" style={{ borderStyle: "dashed", textAlign: "center" }}>
            <p style={{ fontSize: 13.5, color: "var(--text-2)", padding: "8px 0" }}>
              This ticket is {ticket.status.toLowerCase()}.{" "}
              <Link href="/support" className="card-link">Open a new ticket</Link> if you need further help.
            </p>
          </div>
        ) : (
          <div className="card">
            <div className="card-header">
              <div className="card-title" style={{ fontSize: 14 }}>Add a reply</div>
            </div>
            <form onSubmit={handleReply}>
              <div className="form-group">
                <textarea
                  className="form-textarea"
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="Describe your update or question..."
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" className="btn btn-primary" disabled={sending || !replyBody.trim()}>
                  {sending ? "Sending..." : "Send reply"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
