"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { useSubscription } from "@/hooks/use-subscription";
import {
  IconPlus,
  IconSearch,
  IconChevronRight,
  IconAlertTriangle,
} from "@tabler/icons-react";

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

const CATEGORIES = [
  { value: "GENERAL", label: "General" },
  { value: "BILLING", label: "Billing" },
  { value: "TECHNICAL", label: "Technical Issue" },
  { value: "FEATURE_REQUEST", label: "Feature Request" },
];

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

export default function SupportPage() {
  const router = useRouter();
  const { subscription } = useSubscription();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "ALL">("ALL");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    subject: "",
    description: "",
    category: "GENERAL",
    priority: "LOW" as Priority,
  });
  const [submitting, setSubmitting] = useState(false);

  // Locked out of general tickets — mirror the backend, which still permits a
  // BILLING ticket so a lapsed customer can reach us about their payment.
  const gated = subscription ? !subscription.allowed : false;

  function openNewTicket() {
    // A locked-out user may only file a billing ticket; preselect that category.
    setForm((f) => ({ ...f, category: gated ? "BILLING" : f.category }));
    setShowNew(true);
  }

  const fetchTickets = useCallback(
    (q = "", status: TicketStatus | "ALL" = "ALL") => {
      setLoading(true);
      const params: Record<string, string> = {};
      if (q) params.search = q;
      if (status !== "ALL") params.status = status;
      api
        .get("/tickets/my", { params })
        .then((res) => setTickets(res.data))
        .catch(() => toast.error("Failed to load tickets"))
        .finally(() => setLoading(false));
    },
    [],
  );

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchTickets(search, statusFilter);
  }

  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    // Locked-out users may only file a billing ticket (backend enforces this too).
    const category = gated ? "BILLING" : form.category;
    if (!form.subject.trim() || !form.description.trim()) {
      toast.error("Subject and description are required");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post("/tickets", { ...form, category });
      setTickets((prev) => [res.data, ...prev]);
      setShowNew(false);
      setForm({
        subject: "",
        description: "",
        category: "GENERAL",
        priority: "LOW",
      });
      toast.success("Ticket created successfully");
      router.push(`/support/${res.data.id}`);
    } catch (err) {
      // A 402 (subscription required) is already surfaced by the API interceptor
      // with a "View plans" action — don't stack a misleading generic error on it.
      if ((err as { response?: { status?: number } })?.response?.status !== 402) {
        toast.error("Failed to create ticket");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const open = tickets.filter(
    (t) =>
      t.status === "OPEN" ||
      t.status === "IN_PROGRESS" ||
      t.status === "ON_HOLD",
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row items-start gap-2 md:items-center justify-between">
        <PageHeader
          back
          title="Support Tickets"
          description={`${open} open ticket${open !== 1 ? "s" : ""}`}
        />
        <Button className="w-full md:w-auto" onClick={openNewTicket}>
          <IconPlus className="size-4" /> New Ticket
        </Button>
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets..."
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v as TicketStatus | "ALL");
            fetchTickets(search, v as TicketStatus | "ALL");
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => (
              <SelectItem key={k} value={k}>
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader text="Loading tickets..." />
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">
          <p>No tickets yet.</p>
          <p className="mt-1">
            <button className="text-primary underline" onClick={openNewTicket}>
              Open a new ticket
            </button>{" "}
            to get help from our team.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {tickets.map((t) => {
            const sc = STATUS_CONFIG[t.status];
            const pc = PRIORITY_CONFIG[t.priority];
            return (
              <Card
                key={t.id}
                className="cursor-pointer hover:border-primary/30 transition-colors"
                onClick={() => router.push(`/support/${t.id}`)}
              >
                <CardContent className="flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-sm truncate">
                        {t.subject}
                      </span>
                      <span
                        className={cn(
                          "text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0",
                          sc.className,
                        )}
                      >
                        {sc.label}
                      </span>
                      <span
                        className={cn(
                          "text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0",
                          pc.className,
                        )}
                      >
                        {pc.label}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      #{t.ticketNumber} · {t.category} ·{" "}
                      {new Date(t.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <IconChevronRight className="size-4 text-muted-foreground shrink-0" />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* New Ticket Dialog */}
      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Open a New Ticket</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateTicket} className="space-y-4 pt-2">
            {gated && (
              <div className="flex gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm dark:border-amber-900/50 dark:bg-amber-950/30">
                <IconAlertTriangle className="size-4 shrink-0 text-amber-600 mt-0.5" />
                <div className="space-y-1.5">
                  <p className="text-amber-800 dark:text-amber-200">
                    {subscription?.message ??
                      "Your subscription is inactive. Subscribe to open general support tickets."}{" "}
                    You can still contact us about billing or payment issues below.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 border-amber-300 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:text-amber-200"
                    onClick={() => router.push("/billing")}
                  >
                    View plans
                  </Button>
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Brief summary of the issue"
                maxLength={150}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={gated ? "BILLING" : form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                  disabled={gated}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <Select
                  value={form.priority}
                  onValueChange={(v) =>
                    setForm({ ...form, priority: v as Priority })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe your issue in detail..."
                rows={5}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowNew(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Ticket"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
