"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Loader } from "@/components/Loader";
import { TicketMarkdown } from "@/components/TicketMarkdown";
import { toast } from "sonner";
import { cn, formatDate } from "@/lib/utils";
import api from "@/lib/api";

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

const STATUS_CONFIG: Record<
  TicketStatus,
  { label: string; className: string }
> = {
  OPEN: { label: "Open", className: "bg-blue-100 text-blue-700" },
  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-amber-100 text-amber-700",
  },
  ON_HOLD: { label: "On Hold", className: "bg-purple-100 text-purple-700" },
  RESOLVED: { label: "Resolved", className: "bg-green-100 text-green-700" },
  CLOSED: { label: "Closed", className: "bg-slate-100 text-slate-500" },
};

const PRIORITY_CONFIG: Record<Priority, { label: string; className: string }> =
  {
    LOW: { label: "Low", className: "bg-slate-100 text-slate-600" },
    MEDIUM: { label: "Medium", className: "bg-blue-100 text-blue-700" },
    HIGH: { label: "High", className: "bg-orange-100 text-orange-700" },
    URGENT: { label: "Urgent", className: "bg-red-100 text-red-700" },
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
      const res = await api.post(`/tickets/my/${id}/reply`, {
        body: replyBody,
      });
      setTicket((prev) =>
        prev ? { ...prev, messages: [...prev.messages, res.data] } : prev,
      );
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
      <div className="flex items-center justify-center h-48">
        <Loader text="Loading ticket..." />
      </div>
    );
  }

  if (!ticket) return null;

  const sc = STATUS_CONFIG[ticket.status];
  const pc = PRIORITY_CONFIG[ticket.priority];
  const isClosed = ticket.status === "CLOSED" || ticket.status === "RESOLVED";

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
        <PageHeader
          title={`Ticket #${ticket.ticketNumber}`}
          description={ticket.subject}
          back
        />
        <div className="flex gap-2 items-center flex-wrap">
          <span
            className={cn("text-xs font-bold px-2 py-1 rounded", sc.className)}
          >
            {sc.label}
          </span>
          <span
            className={cn("text-xs font-bold px-2 py-1 rounded", pc.className)}
          >
            {pc.label}
          </span>
        </div>
      </div>

      {/* Metadata strip */}
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span>
          Category:{" "}
          <strong className="text-foreground">{ticket.category}</strong>
        </span>
        <span>·</span>
        <span>
          Opened:{" "}
          <strong className="text-foreground">
            {formatDate(ticket.createdAt, true)}
          </strong>
        </span>
        {ticket.resolvedAt && (
          <>
            <span>·</span>
            <span>
              Resolved:{" "}
              <strong className="text-foreground">
                {formatDate(ticket.resolvedAt, true)}
              </strong>
            </span>
          </>
        )}
      </div>

      {/* Thread */}
      <div className="space-y-3">
        {/* Original message */}
        <Card>
          <CardHeader className="border-b flex items-center justify-between">
            <CardTitle>Your message</CardTitle>
            <CardDescription>
              {formatDate(ticket.createdAt, true)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TicketMarkdown>{ticket.description}</TicketMarkdown>
          </CardContent>
        </Card>

        {/* Messages */}
        {ticket.messages.map((msg) => {
          const isSupport = msg.senderType === "ADMIN";
          return (
            <Card
              key={msg.id}
              className={cn(
                "border",
                isSupport ? "border-primary/20 bg-primary/5" : "",
              )}
            >
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CardTitle>
                      {isSupport
                        ? "Support Team"
                        : `${msg.sender.firstName} ${msg.sender.lastName}`}
                    </CardTitle>
                    <span
                      className={cn(
                        "text-[9px] font-bold px-1.5 py-0.5 rounded",
                        isSupport
                          ? "bg-primary/10 text-primary"
                          : "bg-slate-100 text-slate-600",
                      )}
                    >
                      {isSupport ? "Support" : "You"}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(msg.createdAt, true)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <TicketMarkdown>{msg.body}</TicketMarkdown>
              </CardContent>
            </Card>
          );
        })}
        <div ref={bottomRef} />

        {/* Reply or closed notice */}
        {isClosed ? (
          <Card className="border-dashed">
            <CardContent className="text-center py-6 text-sm text-muted-foreground">
              This ticket is {ticket.status.toLowerCase()}.{" "}
              <button
                className="text-primary underline"
                onClick={() => router.push("/support")}
              >
                Open a new ticket
              </button>{" "}
              if you need further assistance.
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="border-b">
              <span className="text-sm font-semibold">Add a Reply</span>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleReply} className="space-y-3">
                <Textarea
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="Describe your update or question..."
                  rows={4}
                />
                <div className="flex justify-end">
                  <Button type="submit" disabled={sending || !replyBody.trim()}>
                    {sending ? "Sending..." : "Send Reply"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
