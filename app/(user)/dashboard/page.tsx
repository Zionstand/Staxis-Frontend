"use client";

import React, { useEffect, useState } from "react";
import { IconCreditCard, IconTicket, IconActivity } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardDetails } from "./_components/DashboardDetails";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import Link from "next/link";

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

interface Company {
  name: string;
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
}

const DashboardPage = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/user/dashboard")
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader text="Loading dashboard..." />
      </div>
    );
  }

  const company = data?.company;
  const planLabel =
    company?.plans?.map((p) => p.name).join(" + ") || "No plan selected";
  const amount = company?.amount ?? 0;
  const status = company?.status ?? "ACTIVE";
  const isTrial = status === "TRIAL";
  const nextBilling = company?.nextBilling
    ? new Date(company.nextBilling).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
  const trialEndsAt = company?.trialEndsAt ? new Date(company.trialEndsAt) : null;
  const trialDaysLeft = trialEndsAt
    ? Math.max(0, Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;
  const trialEndsFormatted = trialEndsAt
    ? trialEndsAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "—";
  const paymentVerified = company?.paymentVerified ?? false;
  const renewalSub = isTrial
    ? `Trial ends ${trialEndsFormatted}`
    : paymentVerified
      ? "Renews on " + nextBilling
      : "Payment pending";

  return (
    <div className="space-y-4">
      {isTrial && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <span className="text-amber-500 text-lg leading-none shrink-0">⏳</span>
            <div>
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                Free Trial — {trialDaysLeft} day{trialDaysLeft !== 1 ? "s" : ""} remaining
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                Your trial expires on {trialEndsFormatted}. Upgrade to a paid plan to keep full access.
              </p>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        <StatCard
          icon={<IconCreditCard className="size-5 text-primary" />}
          label="Active Plan"
          title={planLabel}
          sub={renewalSub}
          footer={
            <div className="flex gap-2 flex-wrap">
              <Badge
                className={
                  "border-none px-2 py-0 text-[10px] font-bold " +
                  (status === "ACTIVE"
                    ? "bg-green-100 text-green-700 hover:bg-green-100"
                    : status === "TRIAL"
                      ? "bg-amber-100 text-amber-700 hover:bg-amber-100"
                      : status === "PAST_DUE"
                        ? "bg-rose-100 text-rose-700 hover:bg-rose-100"
                        : "bg-slate-100 text-slate-500 hover:bg-slate-100")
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
          }
        />
        <StatCard
          icon={<IconTicket className="size-5 text-primary" />}
          label="Open Tickets"
          title={String(data?.openTicketsCount ?? 0)}
          sub="Awaiting resolution"
          // footer={
          //   <button className="text-primary text-sm font-bold flex items-center hover:underline">
          //     View Tickets
          //   </button>
          // }
        />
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
              ? "Bundle discount: ₦" +
                company.bundleDiscount.toLocaleString() +
                " saved"
              : "Standard pricing"
          }
          footer={
            <div className="space-y-2 w-full pt-2">
              <Progress value={99.9} className="h-2 bg-slate-100" />
              <p className="text-[10px] text-slate-400 font-medium">
                99.9% uptime guarantee
              </p>
            </div>
          }
        />
      </div>
      <DashboardDetails
        transactions={data?.transactions ?? []}
        plans={company?.plans ?? []}
        amount={amount}
      />
    </div>
  );
};

export default DashboardPage;

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  title: string;
  sub: string;
  footer?: React.ReactNode;
}

const StatCard = ({ icon, label, title, sub, footer }: StatCardProps) => (
  <Card>
    <CardContent>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-medium">{label}</p>
        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">
          {icon}
        </div>
      </div>
      <div className="mb-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
          {title}
        </h3>
        <p className="text-xs text-slate-400 font-medium">{sub}</p>
      </div>
      <div className="pt-2">{footer}</div>
    </CardContent>
  </Card>
);
