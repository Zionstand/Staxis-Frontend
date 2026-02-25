"use client";

import React from "react";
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
  CheckCircle2,
  ShieldCheck,
  Clock,
  Activity,
  AlertCircle,
} from "lucide-react";
import { IconShieldCheck } from "@tabler/icons-react";

export const DashboardDetails = () => {
  return (
    <div className="space-y-4">
      {/* 1. Billing History Section */}
      <Card className="gap-2">
        <CardHeader className="border-b">
          <CardTitle>Billing History</CardTitle>
          <CardDescription>Recent transactions</CardDescription>
        </CardHeader>
        <CardContent className="">
          {[1, 2, 3].map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b py-3 last:border-0"
            >
              <div>
                <p className="font-semibold text-sm">Monthly Subscription</p>
                <p className="text-xs text-muted-foreground">
                  Oct {i + 1}, 2023
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold">₦175,000</p>
                <p className="text-[10px] font-bold text-green-500">Paid</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 2. Benefits & SLA Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <Card className="bg-primary border-none text-white gap-4">
            <CardHeader>
              <CardTitle>Your Plan Benefits</CardTitle>
              <CardDescription className="text-gray-300">
                Business Plan - ₦175,000/mo
              </CardDescription>
            </CardHeader>
            <CardContent className="">
              <ul className="space-y-4">
                {[
                  "Website Hosting (up to 100GB)",
                  "24/7 Priority Support",
                  "Daily Website Updates",
                  "Unlimited Support Tickets",
                  "Premium Security + DDoS Protection",
                  "Real-time Backups",
                  "Advanced SEO Management",
                ].map((benefit, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm font-medium"
                  >
                    <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
        {/* Service Level Agreement (SLA) Card */}
        <div>
          <Card className="gap-4">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center justify-start gap-1">
                <IconShieldCheck className="size-4 text-primary" />
                <span>Service Level Agreement (SLA)</span>
              </CardTitle>
              <CardDescription>Guaranteed service standards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Uptime Section */}
                <div>
                  <div className="flex justify-between text-sm items-center mb-2">
                    <p className="font-medium text-muted-foreground">
                      Uptime Guarantee
                    </p>
                    <p className="font-bold text-primary">99.9% Uptime</p>
                  </div>
                  <Progress value={99.9} className="h-2" />
                </div>

                {/* SLA Stats */}
                <div className="grid gap-5">
                  <SLAItem
                    icon={<Clock className="w-5 h-5 text-primary" />}
                    label="Response Time"
                    value="Maximum 4 hours for ticket response"
                  />
                  <SLAItem
                    icon={<ShieldCheck className="w-5 h-5 text-primary" />}
                    label="Security Monitoring"
                    value="24/7 threat detection and prevention"
                  />
                  <SLAItem
                    icon={<Activity className="w-5 h-5 text-primary" />}
                    label="Performance Monitoring"
                    value="Real-time system health tracking"
                  />
                </div>

                {/* Note Box */}
                <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl flex gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-500 shrink-0" />
                  <p className="text-xs text-blue-800 leading-relaxed">
                    <span className="font-bold">Note:</span> If we fail to meet
                    our SLA commitments, you may be eligible for service
                    credits. Contact support for details.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

const SLAItem = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="flex gap-2.5">
    <div className="mt-1">{icon}</div>
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <p className="text-xs text-muted-foreground">{value}</p>
    </div>
  </div>
);
