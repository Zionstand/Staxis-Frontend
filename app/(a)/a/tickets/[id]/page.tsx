"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { TicketMarkdown } from "@/components/TicketMarkdown";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import { cn, formatDate } from "@/lib/utils";
import api from "@/lib/api";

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
  assignedTo: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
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
      const res = await api.post(`/tickets/admin/${id}/reply`, {
        body: replyBody,
        isInternal,
      });
      setTicket((prev) =>
        prev ? { ...prev, messages: [...prev.messages, res.data] } : prev,
      );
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
      <div className="flex items-center justify-center h-48">
        <Loader text="Loading ticket..." />
      </div>
    );
  }

  if (!ticket) return null;

  const sc = STATUS_CONFIG[ticket.status];
  const pc = PRIORITY_CONFIG[ticket.priority];

  return (
    <div className="space-y-2">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-1">
        <PageHeader
          title={
            <>
              Ticket #{ticket.ticketNumber}{" "}
              <span
                className={cn(
                  "text-xs font-bold px-2 py-1 rounded",
                  pc.className,
                )}
              >
                {pc.label}
              </span>
            </>
          }
          description={ticket.subject}
          back
        />
        <div className="flex gap-2 items-center flex-wrap w-full lg:w-auto">
          <Select
            value={ticket.status}
            onValueChange={(v) => handleStatusChange(v as TicketStatus)}
            disabled={updatingStatus}
          >
            <SelectTrigger className="w-full md:w-40 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Thread */}
        <div className="lg:col-span-2 space-y-3">
          {/* Original description */}
          <Card>
            <CardHeader className="border-b">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">
                    {ticket.createdBy.firstName} {ticket.createdBy.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {ticket.createdBy.email}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  {new Date(ticket.createdAt).toLocaleString("en-GB")}
                </p>
              </div>
            </CardHeader>
            <CardContent>
              <TicketMarkdown>{ticket.description}</TicketMarkdown>
            </CardContent>
          </Card>

          {/* Messages */}
          {ticket.messages.map((msg) => {
            const isAdmin = msg.senderType === "ADMIN";
            return (
              <Card
                key={msg.id}
                className={cn(
                  "border",
                  msg.isInternal
                    ? "border-amber-200 bg-amber-50/40 dark:bg-amber-950/10"
                    : isAdmin
                      ? "border-primary/20 bg-primary/5"
                      : "",
                )}
              >
                <CardHeader className="border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm">
                        {msg.sender.firstName} {msg.sender.lastName}
                      </p>
                      <span
                        className={cn(
                          "text-[9px] font-bold px-1.5 py-0.5 rounded",
                          msg.isInternal
                            ? "bg-amber-100 text-amber-700"
                            : isAdmin
                              ? "bg-primary/10 text-primary"
                              : "bg-slate-100 text-slate-600",
                        )}
                      >
                        {msg.isInternal
                          ? "Internal Note"
                          : isAdmin
                            ? "Support"
                            : "Customer"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(msg.createdAt, true)}
                    </p>
                  </div>
                </CardHeader>
                <CardContent>
                  <TicketMarkdown>{msg.body}</TicketMarkdown>
                </CardContent>
              </Card>
            );
          })}
          <div ref={bottomRef} />

          {/* Reply form */}
          {ticket.status !== "CLOSED" && (
            <Card>
              <CardHeader className="border-b">
                <CardTitle>Reply</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleReply} className="space-y-3">
                  <Textarea
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={
                      isInternal
                        ? "Write an internal note (not visible to customer)..."
                        : "Write your reply..."
                    }
                    rows={4}
                  />
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="internal"
                        checked={isInternal}
                        onCheckedChange={(c) => setIsInternal(!!c)}
                      />
                      <Label
                        htmlFor="internal"
                        className="text-xs cursor-pointer"
                      >
                        Internal note (admin only)
                      </Label>
                    </div>
                    <Button
                      type="submit"
                      disabled={sending || !replyBody.trim()}
                    >
                      {sending
                        ? "Sending..."
                        : isInternal
                          ? "Add Note"
                          : "Send Reply"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-3">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Ticket Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Row label="Status">
                <span
                  className={cn(
                    "text-xs font-semibold px-2 py-0.5 rounded",
                    sc.className,
                  )}
                >
                  {sc.label}
                </span>
              </Row>
              <Row label="Priority">
                <span
                  className={cn(
                    "text-xs font-semibold px-2 py-0.5 rounded",
                    pc.className,
                  )}
                >
                  {pc.label}
                </span>
              </Row>
              <Row label="Category">
                <span className="text-xs">{ticket.category}</span>
              </Row>
              <Row label="Company">
                <span className="text-xs font-medium">
                  {ticket.company.name}
                </span>
              </Row>
              <Row label="Submitted by">
                <span className="text-xs">
                  {ticket.createdBy.firstName} {ticket.createdBy.lastName}
                </span>
              </Row>
              <Row label="Created">
                <span className="text-xs text-muted-foreground">
                  {new Date(ticket.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </Row>
              {ticket.resolvedAt && (
                <Row label="Resolved">
                  <span className="text-xs text-muted-foreground">
                    {new Date(ticket.resolvedAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </Row>
              )}
              {ticket.assignedTo && (
                <Row label="Assigned to">
                  <span className="text-xs font-medium">
                    {ticket.assignedTo.firstName} {ticket.assignedTo.lastName}
                  </span>
                </Row>
              )}
            </CardContent>
          </Card>

          {/* Quick status actions */}
          {ticket.status !== "CLOSED" && ticket.status !== "RESOLVED" && (
            <Card>
              <CardHeader className="border-b">
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full text-green-700 border-green-200 hover:bg-green-50"
                  size="sm"
                  onClick={() => handleStatusChange("RESOLVED")}
                  disabled={updatingStatus}
                >
                  Mark Resolved
                </Button>
                {ticket.status !== "ON_HOLD" && (
                  <Button
                    variant="outline"
                    className="w-full text-purple-700 border-purple-200 hover:bg-purple-50"
                    size="sm"
                    onClick={() => handleStatusChange("ON_HOLD")}
                    disabled={updatingStatus}
                  >
                    Put On Hold
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="w-full text-slate-600"
                  size="sm"
                  onClick={() => handleStatusChange("CLOSED")}
                  disabled={updatingStatus}
                >
                  Close Ticket
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground text-xs">{label}</span>
      {children}
    </div>
  );
}
