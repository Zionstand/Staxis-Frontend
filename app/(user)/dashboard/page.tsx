"use client";

import React from "react";
import {
  IconCreditCard,
  IconTicket,
  IconActivity,
  IconChevronRight,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress"; // shadcn progress component
import { Card, CardContent } from "@/components/ui/card";
import { DashboardDetails } from "./_components/DashboardDetails";

const DashboardPage = () => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        {/* Active Plan Card */}
        <StatCard
          icon={<IconCreditCard className="size-5 text-primary" />}
          label="Active Plan"
          title="Business Plan"
          sub="Renews on Nov 1, 2023"
          footer={
            <div className="flex gap-2">
              <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none px-2 py-0 text-[10px] font-bold">
                ACTIVE
              </Badge>
              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none px-2 py-0 text-[10px] font-bold">
                PAID
              </Badge>
            </div>
          }
        />

        {/* Open Tickets Card */}
        <StatCard
          icon={<IconTicket className="size-5 text-primary" />}
          label="Open Tickets"
          title="1"
          sub="High Priority"
          footer={
            <button className="text-primary text-sm font-bold flex items-center hover:underline">
              View Tickets
            </button>
          }
        />

        {/* Website Health Card */}
        <StatCard
          icon={<IconActivity className="size-5 text-primary" />}
          label="Website Health"
          title="99.9%"
          sub="Uptime this month"
          footer={
            <div className="space-y-2 w-full pt-2">
              <Progress value={99.9} className="h-2 bg-slate-100" />
            </div>
          }
        />
      </div>
      <DashboardDetails />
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
      {/* Header Area */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-medium">{label}</p>
        <div className="p-2 rounded-lg bg-slate-50">{icon}</div>
      </div>

      {/* Main Content */}
      <div className="mb-4">
        <h3 className="text-xl font-bold text-slate-900 tracking-tight">
          {title}
        </h3>
        <p className="text-xs text-slate-400 font-medium">{sub}</p>
      </div>

      {/* Contextual Footer (Badges, Links, or Progress) */}
      <div className="pt-2">{footer}</div>
    </CardContent>
  </Card>
);
