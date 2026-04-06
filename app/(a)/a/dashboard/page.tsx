"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  IconCurrencyNaira,
  IconUsers,
  IconTicket,
  IconTrendingUp,
  IconAlertCircle,
  IconUserCheck,
  IconClockExclamation,
  IconUserPlus,
  IconChartBar,
  IconAlertTriangle,
  IconCircleCheck,
  IconClipboardList,
  IconBellRinging,
  IconArrowRight,
  IconBuildingStore,
  IconRefresh,
  IconChartPie,
  IconReportAnalytics,
} from "@tabler/icons-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { PageHeader } from "@/components/PageHeader";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";

// ─── Types ────────────────────────────────────────────────────────────────────

interface OverdueTicket {
  id: string;
  subject: string;
  priority: string;
  company: { name: string };
  createdAt: string;
}

interface AuditLead {
  id: string;
  name: string;
  company: string;
  email: string;
  createdAt: string;
}

interface ActivityItem {
  type: "payment" | "signup";
  label: string;
  sub: string;
  date: string;
  color: string;
}

interface ManagerWorkload {
  adminId: string;
  firstName: string;
  lastName: string;
  image: string | null;
  position: string;
  companyCount: number;
  openTickets: number;
}

interface Stats {
  totalRevenue: number;
  mrr: number;
  activeSubscribers: number;
  trialSubscribers: number;
  pastDueAccounts: number;
  cancelledCount: number;
  newSubscribersThisMonth: number;
  openTickets: number;
  urgentOpenTickets: number;
  arpu: number;
  monthlyRevenue: Array<{ month: string; revenue: number; label: string }>;
  statusBreakdown: {
    ACTIVE: number;
    TRIAL: number;
    PAST_DUE: number;
    CANCELLED: number;
    total: number;
  };
  planAdoption: Array<{
    planId: string;
    name: string;
    count: number;
    trackLabel: string;
    trackColor: string;
  }>;
  bundleVsSolo: { bundle: number; solo: number };
  trialConversion: {
    totalTrials: number;
    converted: number;
    conversionRate: number;
  };
  ticketsByPriority: Array<{ priority: string; count: number }>;
  ticketsByCategory: Array<{ category: string; count: number }>;
  avgResolutionHours: number;
  overdueTickets: OverdueTicket[];
  auditToday: number;
  auditThisWeek: number;
  auditFunnel: Array<{ status: string; count: number }>;
  recentAuditNew: AuditLead[];
  recentTransactions: Array<{
    id: string;
    amount: number;
    description: string;
    date: string;
    company: { name: string };
  }>;
  activityFeed: ActivityItem[];
  managerWorkload: ManagerWorkload[];
}

// ─── Colours & labels ─────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "#10b981",
  TRIAL: "#3b82f6",
  PAST_DUE: "#f59e0b",
  CANCELLED: "#ef4444",
};

const PRIORITY_COLORS: Record<string, string> = {
  URGENT: "#ef4444",
  HIGH: "#f97316",
  MEDIUM: "#f59e0b",
  LOW: "#94a3b8",
};

const FOLLOWUP_LABELS: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  DEMO_BOOKED: "Demo Booked",
  CONVERTED: "Converted",
  NOT_INTERESTED: "Not Interested",
};

const FOLLOWUP_COLORS: Record<string, string> = {
  NEW: "#94a3b8",
  CONTACTED: "#3b82f6",
  DEMO_BOOKED: "#a855f7",
  CONVERTED: "#10b981",
  NOT_INTERESTED: "#ef4444",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(n: number) {
  return n.toLocaleString("en-NG");
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "< 1h ago";
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const StatCard = ({
  title,
  value,
  sub,
  subColor,
  icon,
  alert,
}: {
  title: string;
  value: string;
  sub: string;
  subColor: string;
  icon: React.ReactNode;
  alert?: boolean;
}) => (
  <Card className={alert ? "border-amber-300 dark:border-amber-600" : ""}>
    <CardContent>
      <div className="flex justify-between items-start mb-5">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
        {value}
      </h3>
      <div
        className={"flex items-center gap-1 text-xs font-medium " + subColor}
      >
        {subColor === "text-emerald-500" && (
          <IconTrendingUp className="size-3" />
        )}
        {sub}
      </div>
    </CardContent>
  </Card>
);

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
    {children}
  </p>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const AdminOverview = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get("/admin/stats")
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader text="Loading dashboard..." />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-3">
        <p className="text-muted-foreground text-sm">Failed to load stats</p>
        <button
          onClick={load}
          className="text-xs text-primary underline flex items-center gap-1"
        >
          <IconRefresh className="size-3" /> Retry
        </button>
      </div>
    );
  }

  const hasAlerts = stats.pastDueAccounts > 0 || stats.urgentOpenTickets > 0;

  // Donut data
  const donutData = [
    {
      name: "Active",
      value: stats.statusBreakdown.ACTIVE,
      color: STATUS_COLORS.ACTIVE,
    },
    {
      name: "Trial",
      value: stats.statusBreakdown.TRIAL,
      color: STATUS_COLORS.TRIAL,
    },
    {
      name: "Past Due",
      value: stats.statusBreakdown.PAST_DUE,
      color: STATUS_COLORS.PAST_DUE,
    },
    {
      name: "Cancelled",
      value: stats.statusBreakdown.CANCELLED,
      color: STATUS_COLORS.CANCELLED,
    },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader
          title="Overview"
          description="Manage your platform and subscribers"
        />
        <button
          onClick={load}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <IconRefresh className="size-3.5" />
          Refresh
        </button>
      </div>

      {/* ── Alert Banner ──────────────────────────────────────────────────── */}
      {hasAlerts && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 px-4 py-3 flex flex-wrap gap-x-6 gap-y-2 items-center">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
            <IconBellRinging className="size-4 shrink-0" />
            <span className="text-sm font-semibold">Needs attention</span>
          </div>
          {stats.pastDueAccounts > 0 && (
            <Link
              href="/a/subscribers"
              className="flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400 hover:underline"
            >
              <IconAlertTriangle className="size-3.5" />
              {stats.pastDueAccounts} past-due account
              {stats.pastDueAccounts > 1 ? "s" : ""}
              <IconArrowRight className="size-3" />
            </Link>
          )}
          {stats.urgentOpenTickets > 0 && (
            <Link
              href="/a/tickets"
              className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 hover:underline"
            >
              <IconAlertCircle className="size-3.5" />
              {stats.urgentOpenTickets} urgent ticket
              {stats.urgentOpenTickets > 1 ? "s" : ""}
              <IconArrowRight className="size-3" />
            </Link>
          )}
        </div>
      )}

      {/* ── Quick Actions ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            href: "/a/team",
            icon: <IconUserPlus className="size-3.5" />,
            label: "Add Admin",
          },
          {
            href: "/a/subscribers",
            icon: <IconUsers className="size-3.5" />,
            label: "Subscribers",
          },
          {
            href: "/a/tickets",
            icon: <IconTicket className="size-3.5" />,
            label: "Open Tickets",
          },
          {
            href: "/a/broadcast/new",
            icon: <IconBellRinging className="size-3.5" />,
            label: "Send Broadcast",
          },
          {
            href: "/a/audit",
            icon: <IconClipboardList className="size-3.5" />,
            label: "Audit Leads",
          },
        ].map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors"
          >
            {a.icon}
            {a.label}
          </Link>
        ))}
      </div>

      {/* ── Row 1: Primary KPI Cards ──────────────────────────────────────── */}
      <div>
        <SectionLabel>Key Metrics</SectionLabel>
        <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-6 gap-2">
          <StatCard
            title="Total Revenue"
            value={"₦" + fmt(stats.totalRevenue)}
            sub="All time"
            subColor="text-emerald-500"
            icon={<IconCurrencyNaira className="size-5 text-slate-400" />}
          />
          <StatCard
            title="MRR"
            value={"₦" + fmt(stats.mrr)}
            sub={`ARPU ₦${fmt(stats.arpu)}`}
            subColor="text-emerald-500"
            icon={<IconChartBar className="size-5 text-slate-400" />}
          />
          <StatCard
            title="Active Subscribers"
            value={String(stats.activeSubscribers)}
            sub="Verified & paying"
            subColor="text-emerald-500"
            icon={<IconUsers className="size-5 text-slate-400" />}
          />
          <StatCard
            title="In Trial"
            value={String(stats.trialSubscribers)}
            sub={`${stats.trialConversion.conversionRate}% convert`}
            subColor="text-blue-500"
            icon={<IconUserCheck className="size-5 text-slate-400" />}
          />
          <StatCard
            title="Past Due"
            value={String(stats.pastDueAccounts)}
            sub={stats.pastDueAccounts > 0 ? "Needs follow-up" : "All clear"}
            subColor={
              stats.pastDueAccounts > 0 ? "text-amber-500" : "text-emerald-500"
            }
            icon={<IconAlertTriangle className="size-5 text-slate-400" />}
            alert={stats.pastDueAccounts > 0}
          />
          <StatCard
            title="Open Tickets"
            value={String(stats.openTickets)}
            sub={
              stats.urgentOpenTickets > 0
                ? `${stats.urgentOpenTickets} urgent`
                : "No urgent items"
            }
            subColor={
              stats.urgentOpenTickets > 0 ? "text-red-500" : "text-emerald-500"
            }
            icon={<IconAlertCircle className="size-5 text-slate-400" />}
            alert={stats.urgentOpenTickets > 0}
          />
        </div>
      </div>

      {/* ── Row 2: Secondary KPIs ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard
          title="New This Month"
          value={String(stats.newSubscribersThisMonth)}
          sub="Signed up this month"
          subColor="text-emerald-500"
          icon={<IconUserPlus className="size-5 text-slate-400" />}
        />
        <StatCard
          title="Cancelled"
          value={String(stats.cancelledCount)}
          sub="Total churned"
          subColor={
            stats.cancelledCount > 0 ? "text-red-500" : "text-emerald-500"
          }
          icon={<IconBuildingStore className="size-5 text-slate-400" />}
        />
        <StatCard
          title="Avg Resolution"
          value={
            stats.avgResolutionHours > 0 ? `${stats.avgResolutionHours}h` : "—"
          }
          sub="Ticket resolution time"
          subColor={
            stats.avgResolutionHours <= 4
              ? "text-emerald-500"
              : stats.avgResolutionHours <= 24
                ? "text-amber-500"
                : "text-red-500"
          }
          icon={<IconClockExclamation className="size-5 text-slate-400" />}
        />
        <StatCard
          title="Audit Leads (Week)"
          value={String(stats.auditThisWeek)}
          sub={`${stats.auditToday} today`}
          subColor="text-purple-500"
          icon={<IconClipboardList className="size-5 text-slate-400" />}
        />
      </div>

      {/* ── Row 3: Revenue Chart + Status Donut ──────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Monthly Revenue */}
        <Card className="lg:col-span-8">
          <CardHeader className="border-b">
            <CardTitle>Monthly Revenue</CardTitle>
            <CardDescription>Last 12 months (₦ thousands)</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyRevenue}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "none",
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [`₦${fmt(v)}`, "Revenue"]}
                />
                <Bar
                  dataKey="revenue"
                  fill="#880808"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Donut */}
        <Card className="lg:col-span-4">
          <CardHeader className="border-b">
            <CardTitle>Subscriber Health</CardTitle>
            <CardDescription>
              {stats.statusBreakdown.total} total companies
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            {donutData.length > 0 ? (
              <>
                <PieChart width={180} height={180}>
                  <Pie
                    data={donutData}
                    cx={90}
                    cy={90}
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {donutData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      border: "none",
                      fontSize: 12,
                    }}
                    formatter={(v: number, name: string) => [v, name]}
                  />
                </PieChart>
                <div className="w-full grid grid-cols-2 gap-x-4 gap-y-2 mt-1">
                  {donutData.map((d) => (
                    <div key={d.name} className="flex items-center gap-1.5">
                      <span
                        className="size-2.5 rounded-full shrink-0"
                        style={{ background: d.color }}
                      />
                      <span className="text-xs text-muted-foreground">
                        {d.name}
                      </span>
                      <span className="text-xs font-bold ml-auto">
                        {d.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground py-10 text-center">
                No subscriber data yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Row 4: Ticket Health + Trial Conversion + Plan Adoption ─────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
        {/* Ticket Health */}
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <CardTitle>Ticket Intelligence</CardTitle>
              <Link
                href="/a/tickets"
                className="text-xs text-primary hover:underline flex items-center gap-0.5"
              >
                View all <IconArrowRight className="size-3" />
              </Link>
            </div>
            <CardDescription>Active tickets breakdown</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* By Priority */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">
                By Priority
              </p>
              <div className="space-y-1.5">
                {(["URGENT", "HIGH", "MEDIUM", "LOW"] as const).map((p) => {
                  const item = stats.ticketsByPriority.find(
                    (t) => t.priority === p,
                  );
                  const count = item?.count ?? 0;
                  const total = stats.ticketsByPriority.reduce(
                    (s, t) => s + t.count,
                    0,
                  );
                  return (
                    <div key={p} className="flex items-center gap-2">
                      <span
                        className="size-2 rounded-full shrink-0"
                        style={{ background: PRIORITY_COLORS[p] }}
                      />
                      <span className="text-xs w-14 text-muted-foreground capitalize">
                        {p.toLowerCase()}
                      </span>
                      <div className="flex-1">
                        <Progress
                          value={total > 0 ? (count / total) * 100 : 0}
                          className="h-1.5"
                        />
                      </div>
                      <span className="text-xs font-bold w-4 text-right">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* By Category */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">
                By Category
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {["GENERAL", "BILLING", "TECHNICAL", "FEATURE_REQUEST"].map(
                  (cat) => {
                    const item = stats.ticketsByCategory.find(
                      (t) => t.category === cat,
                    );
                    const count = item?.count ?? 0;
                    return (
                      <div
                        key={cat}
                        className="flex items-center justify-between rounded-md bg-muted/50 px-2.5 py-1.5"
                      >
                        <span className="text-xs text-muted-foreground capitalize">
                          {cat === "FEATURE_REQUEST"
                            ? "Feature"
                            : cat.charAt(0) + cat.slice(1).toLowerCase()}
                        </span>
                        <span className="text-xs font-bold">{count}</span>
                      </div>
                    );
                  },
                )}
              </div>
            </div>

            {/* Overdue */}
            {stats.overdueTickets.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-2 flex items-center gap-1">
                  <IconAlertTriangle className="size-3.5" />
                  Overdue (&gt;48h)
                </p>
                <div className="space-y-1.5">
                  {stats.overdueTickets.slice(0, 3).map((t) => (
                    <Link
                      key={t.id}
                      href={`/a/tickets/${t.id}`}
                      className="flex items-center justify-between gap-2 text-xs rounded-md hover:bg-accent px-2 py-1 transition-colors"
                    >
                      <span
                        className="truncate text-muted-foreground"
                        title={t.subject}
                      >
                        {t.subject}
                      </span>
                      <Badge
                        variant="outline"
                        className="shrink-0 text-[10px] py-0"
                        style={{
                          borderColor: PRIORITY_COLORS[t.priority],
                          color: PRIORITY_COLORS[t.priority],
                        }}
                      >
                        {t.priority}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Trial Conversion */}
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Trial Conversion</CardTitle>
            <CardDescription>Trial → paying funnel</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="text-center py-3">
              <p className="text-5xl font-bold text-slate-900 dark:text-white">
                {stats.trialConversion.conversionRate}
                <span className="text-2xl text-muted-foreground">%</span>
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                conversion rate
              </p>
            </div>
            <Progress
              value={stats.trialConversion.conversionRate}
              className="h-2"
            />
            <div className="grid grid-cols-2 gap-1">
              <div className="rounded-lg bg-muted/50 p-3 text-center">
                <p className="text-2xl font-bold">
                  {stats.trialConversion.totalTrials}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Total trials
                </p>
              </div>
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3 text-center">
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {stats.trialConversion.converted}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Converted
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-muted/50 p-3 text-center">
                <p className="text-2xl font-bold">{stats.trialSubscribers}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Active trials
                </p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3 text-center">
                <p className="text-2xl font-bold">
                  {stats.bundleVsSolo.bundle}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Bundle subs
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Plan Adoption */}
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <CardTitle>Plan Adoption</CardTitle>
              <Link
                href="/a/plans"
                className="text-xs text-primary hover:underline flex items-center gap-0.5"
              >
                Manage <IconArrowRight className="size-3" />
              </Link>
            </div>
            <CardDescription>Subscribers per plan</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.planAdoption.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No plan data yet
              </p>
            ) : (
              <div className="space-y-3">
                {stats.planAdoption.map((p) => {
                  const max = stats.planAdoption[0]?.count ?? 1;
                  return (
                    <div key={p.planId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="size-2 rounded-full shrink-0"
                            style={{ background: p.trackColor || "#888" }}
                          />
                          <span className="font-medium truncate max-w-[130px]">
                            {p.name}
                          </span>
                          {/* <span className="text-muted-foreground text-[10px]">
                            {p.trackLabel}
                          </span> */}
                        </div>
                        <span className="font-bold shrink-0">{p.count}</span>
                      </div>
                      <Progress
                        value={(p.count / max) * 100}
                        className="h-1.5"
                      />
                    </div>
                  );
                })}
              </div>
            )}
            <div className="mt-4 pt-3 border-t flex justify-between text-xs text-muted-foreground">
              <span>
                Bundle:{" "}
                <strong className="text-foreground">
                  {stats.bundleVsSolo.bundle}
                </strong>
              </span>
              <span>
                Solo:{" "}
                <strong className="text-foreground">
                  {stats.bundleVsSolo.solo}
                </strong>
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Row 5: Activity Feed + Audit Leads ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Unified Activity Feed */}
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Activity Feed</CardTitle>
            <CardDescription>Recent payments & signups</CardDescription>
          </CardHeader>
          <CardContent className="divide-y">
            {stats.activityFeed.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No recent activity
              </p>
            ) : (
              stats.activityFeed.map((item, i) => (
                <div key={i} className="flex items-start gap-3 py-3">
                  <div
                    className={`mt-0.5 size-7 rounded-full flex items-center justify-center shrink-0 ${
                      item.color === "emerald"
                        ? "bg-emerald-100 dark:bg-emerald-950/50"
                        : "bg-blue-100 dark:bg-blue-950/50"
                    }`}
                  >
                    {item.type === "payment" ? (
                      <IconCurrencyNaira
                        className={`size-4 ${
                          item.color === "emerald"
                            ? "text-emerald-600"
                            : "text-blue-600"
                        }`}
                      />
                    ) : (
                      <IconUserPlus
                        className={`size-4 ${
                          item.color === "emerald"
                            ? "text-emerald-600"
                            : "text-blue-600"
                        }`}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.sub}</p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0 mt-0.5">
                    {timeAgo(item.date)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Audit Leads */}
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <CardTitle>Audit Leads</CardTitle>
              <Link
                href="/a/audit"
                className="text-xs text-primary hover:underline flex items-center gap-0.5"
              >
                View all <IconArrowRight className="size-3" />
              </Link>
            </div>
            <CardDescription>Follow-up pipeline</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Funnel */}
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(FOLLOWUP_LABELS).map(([key, label]) => {
                const item = stats.auditFunnel.find((f) => f.status === key);
                const count = item?.count ?? 0;
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="size-2 rounded-full shrink-0"
                        style={{ background: FOLLOWUP_COLORS[key] }}
                      />
                      <span className="text-xs text-muted-foreground">
                        {label}
                      </span>
                    </div>
                    <span className="text-xs font-bold">{count}</span>
                  </div>
                );
              })}
            </div>

            {/* New leads that need attention */}
            {stats.recentAuditNew.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">
                  New — needs follow-up
                </p>
                <div className="space-y-1.5">
                  {stats.recentAuditNew.map((lead) => (
                    <Link
                      key={lead.id}
                      href={`/a/audit/${lead.id}`}
                      className="flex items-center justify-between gap-2 rounded-md hover:bg-accent px-2 py-1.5 text-xs transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate">{lead.name}</p>
                        <p className="text-muted-foreground truncate">
                          {lead.company}
                        </p>
                      </div>
                      <span className="text-muted-foreground shrink-0">
                        {timeAgo(lead.createdAt)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {stats.auditFunnel.length === 0 &&
              stats.recentAuditNew.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No audit leads yet
                </p>
              )}
          </CardContent>
        </Card>
      </div>

      {/* ── Row 6: IT Manager Workload ────────────────────────────────────── */}
      {stats.managerWorkload.length > 0 && (
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>IT Manager Workload</CardTitle>
                <CardDescription>
                  Assigned companies & open tickets per manager
                </CardDescription>
              </div>
              <Link
                href="/a/team"
                className="text-xs text-primary hover:underline flex items-center gap-0.5"
              >
                Manage team
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {stats.managerWorkload.map((m) => (
                <div
                  key={m.adminId}
                  className="flex items-center gap-3 rounded-lg border px-3 py-3"
                >
                  <div className="size-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-sm font-bold text-primary">
                    {m.firstName[0]}
                    {m.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {m.firstName} {m.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {m.position.toLowerCase().replace("_", " ")}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold">{m.companyCount}</p>
                    <p className="text-[10px] text-muted-foreground">co.</p>
                  </div>
                  <div
                    className={`text-right shrink-0 ${
                      m.openTickets > 0 ? "text-amber-500" : "text-emerald-500"
                    }`}
                  >
                    <p className="text-sm font-bold">{m.openTickets}</p>
                    <p className="text-[10px] text-muted-foreground">tickets</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminOverview;
