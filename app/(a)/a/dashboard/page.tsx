"use client";

import React, { useEffect, useState } from "react";
import {
  IconCurrencyNaira,
  IconUsers,
  IconTicket,
  IconTrendingUp,
  IconAlertCircle,
} from "@tabler/icons-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { PageHeader } from "@/components/PageHeader";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";

interface Stats {
  totalRevenue: number;
  activeSubscribers: number;
  openTickets: number;
  recentTransactions: Array<{
    id: string;
    amount: number;
    description: string;
    date: string;
    company: { name: string };
  }>;
}

const AdminOverview = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader text="Loading..." />
      </div>
    );
  }

  const totalRevenue = stats?.totalRevenue ?? 0;
  const activeSubscribers = stats?.activeSubscribers ?? 0;
  const openTickets = stats?.openTickets ?? 0;
  const recentTx = stats?.recentTransactions ?? [];

  const chartData = recentTx.slice(0, 7).map((tx, i) => ({
    month: new Date(tx.date).toLocaleDateString("en-US", { month: "short" }),
    revenue: tx.amount / 1000,
  }));

  return (
    <div className="space-y-4">
      <PageHeader
        title="Overview"
        description="Manage your platform and subscribers"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        <OverviewCard
          title="Total Revenue"
          value={"₦" + totalRevenue.toLocaleString()}
          sub="All time"
          subColor="text-emerald-500"
          icon={<IconCurrencyNaira className="size-5 text-slate-400" />}
        />
        <OverviewCard
          title="Active Subscribers"
          value={String(activeSubscribers)}
          sub="Verified subscriptions"
          subColor="text-emerald-500"
          icon={<IconUsers className="size-5 text-slate-400" />}
        />
        <OverviewCard
          title="Open Tickets"
          value={String(openTickets)}
          sub={openTickets > 0 ? "Requires attention" : "All clear"}
          subColor={openTickets > 0 ? "text-amber-500" : "text-emerald-500"}
          icon={<IconAlertCircle className="size-5 text-slate-400" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Revenue Overview</CardTitle>
              <CardDescription>
                Recent transactions (thousands NGN)
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={
                    chartData.length > 0
                      ? chartData
                      : [{ month: "—", revenue: 0 }]
                  }
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8" }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8" }}
                  />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{ borderRadius: "12px", border: "none" }}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="#880808"
                    radius={[4, 4, 0, 0]}
                    barSize={50}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card className="gap-0">
            <CardHeader className="border-b">
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest transactions</CardDescription>
            </CardHeader>
            <CardContent>
              {recentTx.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">
                  No transactions yet
                </p>
              ) : (
                recentTx.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex justify-between border-b last:border-0 py-4 items-start gap-4"
                  >
                    <div className="flex gap-3">
                      <div className="mt-1.5 size-2 rounded-full bg-primary" />
                      <div>
                        <p className="text-sm font-bold">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {tx.company.name}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold">
                        ₦{tx.amount.toLocaleString()}
                      </p>
                      <span className="text-xs text-slate-300">
                        {new Date(tx.date).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

const OverviewCard = ({ title, value, sub, subColor, icon }: any) => (
  <Card>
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

export default AdminOverview;
