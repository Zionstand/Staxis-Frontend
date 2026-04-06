"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  IconCreditCard,
  IconTicket,
  IconActivity,
  IconUserCheck,
  IconArrowRight,
  IconPlus,
  IconSettings,
  IconAlertTriangle,
  IconCircleCheck,
  IconRefresh,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardDetails } from "./_components/DashboardDetails";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAuth } from "@/store/useAuth";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Transaction {
  id: string;
  amount: number;
  description: string;
  status: string;
  date: string;
  type: string;
}

interface ApiPlan {
  id: string;
  name: string;
  price: number;
  features: string[];
  forLabel: string;
  responseTime: string;
}

interface Manager {
  id: string;
  adminId: string;
  position: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  image: string | null;
  assignedAt: string;
}

interface Company {
  name: string;
  logoUrl: string | null;
  createdAt: string;
  plans: ApiPlan[];
  amount: number;
  bundleDiscount: number;
  status: string;
  nextBilling: string | null;
  trialEndsAt: string | null;
  paymentVerified: boolean;
  subscriptionType: string;
}

interface DashboardData {
  company: Company | null;
  transactions: Transaction[];
  openTicketsCount: number;
  resolvedTicketsCount: number;
  totalSpent: number;
  managers: Manager[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function greeting(firstName: string) {
  const h = new Date().getHours();
  const time = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return `${time}, ${firstName}`;
}

function daysUntil(dateStr: string) {
  return Math.max(
    0,
    Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  );
}

function fmtDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-700 hover:bg-green-100",
  TRIAL: "bg-amber-100 text-amber-700 hover:bg-amber-100",
  PAST_DUE: "bg-rose-100 text-rose-700 hover:bg-rose-100",
  CANCELLED: "bg-slate-100 text-slate-500 hover:bg-slate-100",
};

const POSITION_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "IT Admin",
  MODERATOR: "Moderator",
};

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  title: string;
  sub: string;
  footer?: React.ReactNode;
  href?: string;
}

const StatCard = ({ icon, label, title, sub, footer, href }: StatCardProps) => {
  const inner = (
    <Card className={href ? "transition-shadow hover:shadow-md cursor-pointer" : ""}>
      <CardContent>
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900">{icon}</div>
        </div>
        <div className="mb-3">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
            {title}
          </h3>
          <p className="text-xs text-slate-400 font-medium mt-0.5">{sub}</p>
        </div>
        {footer && <div className="pt-1">{footer}</div>}
      </CardContent>
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
};

// ─── Main ─────────────────────────────────────────────────────────────────────

const DashboardPage = () => {
  const { user: authUser } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get("/user/dashboard")
      .then((res) => setData(res.data))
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

  const company = data?.company;
  const plans = company?.plans ?? [];
  const planLabel = plans.map((p) => p.name).join(" + ") || "No plan selected";
  const amount = company?.amount ?? 0;
  const status = company?.status ?? "ACTIVE";
  const paymentVerified = company?.paymentVerified ?? false;
  const isTrial = status === "TRIAL";
  const isPastDue = status === "PAST_DUE";
  const managers = data?.managers ?? [];
  const primaryManager = managers[0] ?? null;

  // Renewal countdown
  const nextBillingDate = company?.nextBilling ? new Date(company.nextBilling) : null;
  const daysToRenewal = nextBillingDate ? daysUntil(company!.nextBilling!) : null;
  // Progress through 30-day billing cycle
  const renewalProgress =
    nextBillingDate && daysToRenewal !== null
      ? Math.max(0, Math.min(100, ((30 - daysToRenewal) / 30) * 100))
      : 0;

  // Trial
  const trialEndsAt = company?.trialEndsAt ? new Date(company.trialEndsAt) : null;
  const trialDaysLeft = trialEndsAt
    ? Math.max(0, Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;
  const trialProgress = trialEndsAt
    ? Math.max(0, Math.min(100, ((14 - trialDaysLeft) / 14) * 100))
    : 0;

  // Sub line under plan card
  const renewalSub = isTrial
    ? `Trial ends ${company?.trialEndsAt ? fmtDate(company.trialEndsAt) : "—"}`
    : paymentVerified && nextBillingDate
    ? `Renews ${fmtDate(company!.nextBilling!)}`
    : "Payment pending";

  // Member since
  const memberSince = company?.createdAt
    ? new Date(company.createdAt).toLocaleDateString("en-GB", { month: "short", year: "numeric" })
    : null;

  return (
    <div className="space-y-5">

      {/* ── Greeting ──────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {authUser ? greeting(authUser.firstName) : "Welcome back"}
          </h1>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {company && (
              <span className="text-sm font-medium text-muted-foreground">
                {company.name}
              </span>
            )}
            {company && memberSince && (
              <>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span className="text-xs text-muted-foreground">
                  Member since {memberSince}
                </span>
              </>
            )}
            {status && (
              <Badge
                className={
                  "border-none px-2 py-0 text-[10px] font-bold " +
                  (STATUS_STYLES[status] ?? STATUS_STYLES.ACTIVE)
                }
              >
                {status}
              </Badge>
            )}
          </div>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <IconRefresh className="size-3.5" />
          Refresh
        </button>
      </div>

      {/* ── Alert Banners ─────────────────────────────────────────────────── */}
      {isTrial && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <span className="text-amber-500 text-lg leading-none shrink-0">⏳</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                Free Trial — {trialDaysLeft} day{trialDaysLeft !== 1 ? "s" : ""} remaining
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                Expires {company?.trialEndsAt ? fmtDate(company.trialEndsAt) : "—"}. Upgrade to keep full access.
              </p>
              <Progress value={trialProgress} className="h-1.5 mt-2 bg-amber-100" />
            </div>
          </div>
          <Link
            href="/billing"
            className="shrink-0 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-md transition-colors"
          >
            Upgrade Now
          </Link>
        </div>
      )}

      {isPastDue && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-800 px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <IconAlertTriangle className="size-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-rose-800 dark:text-rose-300">
                Payment overdue
              </p>
              <p className="text-xs text-rose-700 dark:text-rose-400 mt-0.5">
                Your subscription is past due. Update your payment to restore full access.
              </p>
            </div>
          </div>
          <Link
            href="/billing"
            className="shrink-0 text-xs font-bold bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-md transition-colors"
          >
            Pay Now
          </Link>
        </div>
      )}

      {/* ── Quick Actions ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" className="gap-1.5 h-8 text-xs">
          <Link href="/support/new">
            <IconPlus className="size-3.5" />
            Open a Ticket
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline" className="gap-1.5 h-8 text-xs">
          <Link href="/billing">
            <IconCreditCard className="size-3.5" />
            Billing
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline" className="gap-1.5 h-8 text-xs">
          <Link href="/it-manager">
            <IconUserCheck className="size-3.5" />
            IT Manager
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline" className="gap-1.5 h-8 text-xs">
          <Link href="/settings">
            <IconSettings className="size-3.5" />
            Settings
          </Link>
        </Button>
      </div>

      {/* ── 4 Stat Cards ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

        {/* Active Plan */}
        <StatCard
          icon={<IconCreditCard className="size-5 text-primary" />}
          label="Active Plan"
          title={planLabel}
          sub={renewalSub}
          footer={
            <div className="space-y-2 w-full pt-1">
              {(isTrial || (paymentVerified && daysToRenewal !== null)) && (
                <>
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>{isTrial ? "Trial usage" : "Billing cycle"}</span>
                    <span className="font-semibold text-foreground">
                      {isTrial
                        ? `${trialDaysLeft}d left`
                        : `${daysToRenewal}d left`}
                    </span>
                  </div>
                  <Progress
                    value={isTrial ? trialProgress : renewalProgress}
                    className="h-1.5"
                  />
                </>
              )}
              <div className="flex gap-2 flex-wrap pt-1">
                <Badge
                  className={
                    "border-none px-2 py-0 text-[10px] font-bold " +
                    (STATUS_STYLES[status] ?? STATUS_STYLES.ACTIVE)
                  }
                >
                  {status}
                </Badge>
                {paymentVerified ? (
                  <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none px-2 py-0 text-[10px] font-bold">
                    PAID
                  </Badge>
                ) : (
                  <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none px-2 py-0 text-[10px] font-bold">
                    UNPAID
                  </Badge>
                )}
              </div>
            </div>
          }
        />

        {/* Support Tickets */}
        <StatCard
          href="/support"
          icon={<IconTicket className="size-5 text-primary" />}
          label="Support Tickets"
          title={String(data?.openTicketsCount ?? 0)}
          sub={
            (data?.openTicketsCount ?? 0) > 0
              ? "Awaiting resolution"
              : "No open tickets"
          }
          footer={
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <IconCircleCheck className="size-3.5 text-emerald-500" />
                <span>
                  {data?.resolvedTicketsCount ?? 0} resolved
                </span>
              </div>
              <Link
                href="/support/new"
                className="text-xs text-primary font-medium flex items-center gap-0.5 hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                New ticket <IconArrowRight className="size-3" />
              </Link>
            </div>
          }
        />

        {/* Monthly Spend */}
        <StatCard
          icon={<IconActivity className="size-5 text-primary" />}
          label="Monthly Spend"
          title={
            amount > 0
              ? "₦" + amount.toLocaleString() + "/mo"
              : "No subscription"
          }
          sub={
            company?.bundleDiscount && company.bundleDiscount > 0
              ? `Bundle savings: ₦${company.bundleDiscount.toLocaleString()}/mo`
              : "Standard pricing"
          }
          footer={
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total spent (lifetime)</span>
                <span className="font-semibold text-foreground">
                  ₦{(data?.totalSpent ?? 0).toLocaleString()}
                </span>
              </div>
              <Progress value={99.9} className="h-1.5 bg-slate-100" />
              <p className="text-[10px] text-slate-400 font-medium">
                99.9% uptime guarantee
              </p>
            </div>
          }
        />

        {/* IT Manager */}
        <StatCard
          href="/it-manager"
          icon={<IconUserCheck className="size-5 text-primary" />}
          label="Your IT Manager"
          title={
            primaryManager
              ? `${primaryManager.firstName} ${primaryManager.lastName}`
              : "Not yet assigned"
          }
          sub={
            primaryManager
              ? POSITION_LABELS[primaryManager.position] ?? primaryManager.position
              : "Our team will assign one soon"
          }
          footer={
            primaryManager ? (
              <div className="space-y-2 pt-1">
                <a
                  href={`mailto:${primaryManager.email}`}
                  className="block text-xs text-primary hover:underline truncate"
                  onClick={(e) => e.stopPropagation()}
                >
                  {primaryManager.email}
                </a>
                {managers.length > 1 && (
                  <p className="text-[10px] text-muted-foreground">
                    +{managers.length - 1} more manager{managers.length > 2 ? "s" : ""} assigned
                  </p>
                )}
                <div className="flex items-center gap-1 text-xs text-primary font-medium">
                  View details <IconArrowRight className="size-3" />
                </div>
              </div>
            ) : (
              <Link
                href="/support/new"
                className="text-xs text-primary font-medium flex items-center gap-0.5 hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                Open a support ticket <IconArrowRight className="size-3" />
              </Link>
            )
          }
        />
      </div>

      {/* ── Dashboard Details (billing history + plan benefits + SLA) ─────── */}
      <DashboardDetails
        transactions={data?.transactions ?? []}
        plans={plans}
        amount={amount}
        totalSpent={data?.totalSpent ?? 0}
      />
    </div>
  );
};

export default DashboardPage;
