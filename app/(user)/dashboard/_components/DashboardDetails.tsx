"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  ShieldCheck,
  Clock,
  Activity,
  AlertCircle,
} from "lucide-react";
import { IconShieldCheck } from "@tabler/icons-react";

interface Transaction {
  id: string;
  amount: number;
  description: string;
  status: string;
  date: string;
}

interface ApiPlan {
  id: string;
  name: string;
  price: number;
  features: string[];
  forLabel: string;
  responseTime: string;
}

interface DashboardDetailsProps {
  transactions: Transaction[];
  plans: ApiPlan[];
  amount: number;
}

export const DashboardDetails = ({
  transactions,
  plans,
  amount,
}: DashboardDetailsProps) => {
  const planDescription =
    plans.length > 0
      ? plans.map((p) => p.name).join(" + ") +
        (amount > 0 ? " — ₦" + amount.toLocaleString() + "/mo" : "")
      : "No plan selected";

  return (
    <div className="space-y-4">
      <Card className="gap-2">
        <CardHeader className="border-b">
          <CardTitle>Billing History</CardTitle>
          <CardDescription>Recent transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No transactions yet.
            </p>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between border-b py-3 last:border-0"
              >
                <div>
                  <p className="font-semibold text-sm">{tx.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(tx.date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">₦{tx.amount.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-green-500">
                    {tx.status}
                  </p>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <Card className="bg-primary border-none text-white gap-4">
            <CardHeader>
              <CardTitle>Your Plan Benefits</CardTitle>
              <CardDescription className="text-gray-300">
                {planDescription}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {plans.length === 0 ? (
                <p className="text-sm text-gray-300">
                  No plan features available.
                </p>
              ) : plans.length === 1 ? (
                <ul className="space-y-3">
                  {plans[0].features.map((feature, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                      {feature}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="space-y-5">
                  {plans.map((plan) => (
                    <div key={plan.id}>
                      <p className="text-xs font-bold text-gray-300 uppercase tracking-widest mb-2">
                        {plan.name}
                      </p>
                      <ul className="space-y-2">
                        {plan.features.map((feature, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-sm font-medium"
                          >
                            <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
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
                <div>
                  <div className="flex justify-between text-sm items-center mb-2">
                    <p className="font-medium text-muted-foreground">
                      Uptime Guarantee
                    </p>
                    <p className="font-bold text-primary">99.9% Uptime</p>
                  </div>
                  <Progress value={99.9} className="h-2" />
                </div>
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
                <div className="bg-blue-50/50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-950 p-4 rounded-xl flex gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-500 shrink-0" />
                  <p className="text-xs text-blue-800 dark:text-blue-50 leading-relaxed">
                    <span className="font-bold">Note:</span> If we fail to meet
                    our SLA commitments, you may be eligible for service
                    credits.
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
