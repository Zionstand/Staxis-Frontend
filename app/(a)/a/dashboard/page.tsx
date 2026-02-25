"use client";

import React from "react";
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

const data = [
  { month: "Jan", revenue: 4100 },
  { month: "Feb", revenue: 3000 },
  { month: "Mar", revenue: 2000 },
  { month: "Apr", revenue: 2800 },
  { month: "May", revenue: 1900 },
  { month: "Jun", revenue: 2400 },
  { month: "Jul", revenue: 3600 },
];

const AdminOverview = () => {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Overview"
        description={"Manage your platform and subscribers"}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        <OverviewCard
          title="Total Revenue"
          value="₦2,450,000"
          sub="+20.1% from last month"
          subColor="text-emerald-500"
          icon={<IconCurrencyNaira className="size-5 text-slate-400" />}
        />
        <OverviewCard
          title="Active Subscribers"
          value="142"
          sub="+4 new this week"
          subColor="text-emerald-500"
          icon={<IconUsers className="size-5 text-slate-400" />}
        />
        <OverviewCard
          title="Open Tickets"
          value="12"
          sub="Requires attention"
          subColor="text-amber-500"
          icon={<IconAlertCircle className="size-5 text-slate-400" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Revenue Chart - Spans 2 columns */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Revenue Overview</CardTitle>
              <CardDescription>Monthly recurring revenue</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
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
              <CardDescription>Latest system events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div
                    key={item}
                    className="flex justify-between border-b last:border-0 py-4 items-start gap-4"
                  >
                    <div className="flex gap-3">
                      <div className="mt-1.5 size-2 rounded-full bg-primary" />
                      <div>
                        <p className="text-sm font-bold">
                          New subscription added
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Acme Corp subscribed to Business Plan
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-300 whitespace-nowrap">
                      2h ago
                    </span>
                  </div>
                ))}
              </div>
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
      <h3 className="text-2xl font-bold text-slate-900 mb-1">{value}</h3>
      <div
        className={`flex items-center gap-1 text-xs font-medium ${subColor}`}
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
