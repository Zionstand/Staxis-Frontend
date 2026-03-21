"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  IconSearch,
  IconEye,
  IconTicket,
  IconClock,
  IconCircleCheck,
  IconMessageCirclePause,
} from "@tabler/icons-react";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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

export default function AdminTicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "ALL">("ALL");

  const fetchTickets = useCallback(
    (
      q = "",
      status: TicketStatus | "ALL" = "ALL",
      priority: Priority | "ALL" = "ALL",
    ) => {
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
    <div className="space-y-4">
      <PageHeader
        title="Support Tickets"
        description="Manage and respond to customer support requests"
        back
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {[
          {
            label: "Open",
            value: stats?.open ?? "—",
            icon: <IconTicket className="size-4 text-blue-600" />,
            bg: "bg-blue-50",
          },
          {
            label: "In Progress",
            value: stats?.inProgress ?? "—",
            icon: <IconClock className="size-4 text-amber-600" />,
            bg: "bg-amber-50",
          },
          {
            label: "On Hold",
            value: stats?.onHold ?? "—",
            icon: <IconMessageCirclePause className="size-4 text-purple-600" />,
            bg: "bg-purple-50",
          },
          {
            label: "Resolved",
            value: stats?.resolved ?? "—",
            icon: <IconCircleCheck className="size-4 text-green-600" />,
            bg: "bg-green-50",
          },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-3">
              <div className={cn("p-2 rounded-lg", s.bg)}>{s.icon}</div>
              <div>
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subject, company, person..."
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v as TicketStatus | "ALL");
            fetchTickets(search, v as TicketStatus | "ALL", priorityFilter);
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
        <Select
          value={priorityFilter}
          onValueChange={(v) => {
            setPriorityFilter(v as Priority | "ALL");
            fetchTickets(search, statusFilter, v as Priority | "ALL");
          }}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All Priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Priorities</SelectItem>
            {Object.entries(PRIORITY_CONFIG).map(([k, v]) => (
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

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader text="Loading tickets..." />
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">
          No tickets found.
        </div>
      ) : (
        <Card className="p-0">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((t) => {
                  const sc = STATUS_CONFIG[t.status];
                  const pc = PRIORITY_CONFIG[t.priority];
                  return (
                    <TableRow
                      key={t.id}
                      className="cursor-pointer hover:bg-muted/40"
                    >
                      <TableCell className="text-xs text-muted-foreground font-mono">
                        #{t.ticketNumber}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-sm">{t.subject}</div>
                        <div className="text-xs text-muted-foreground">
                          {t.createdBy.firstName} {t.createdBy.lastName}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {t.company.name}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded",
                            pc.className,
                          )}
                        >
                          {pc.label}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "text-[10px] font-semibold px-2 py-0.5 rounded",
                            sc.className,
                          )}
                        >
                          {sc.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(t.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => router.push(`/a/tickets/${t.id}`)}
                        >
                          <IconEye className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
