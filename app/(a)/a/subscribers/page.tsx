"use client";

import React from "react";
import { PageHeader } from "@/components/PageHeader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreVertical, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { IconDots } from "@tabler/icons-react";

// Data from your reference image
const subscribers = [
  {
    id: 1,
    company: "Acme Corp",
    plan: "Business",
    status: "Active",
    amount: "₦175,000",
    nextBilling: "Oct 1, 2024",
  },
  {
    id: 2,
    company: "Globex Inc",
    plan: "Growth",
    status: "Active",
    amount: "₦95,000",
    nextBilling: "Oct 3, 2024",
  },
  {
    id: 3,
    company: "Soylent Corp",
    plan: "Starter",
    status: "Past Due",
    amount: "₦55,000",
    nextBilling: "Sep 28, 2024",
  },
  {
    id: 4,
    company: "Initech",
    plan: "Enterprise",
    status: "Active",
    amount: "₦230,000",
    nextBilling: "Oct 15, 2024",
  },
  {
    id: 5,
    company: "Umbrella Corp",
    plan: "Business",
    status: "Cancelled",
    amount: "₦175,000",
    nextBilling: "-",
  },
];

const SubscriberManagement = () => {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Subscribers"
        description="Manage your platform and subscribers"
        back
      />

      <div className="relative w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input placeholder="Search company or plan..." className="pl-10" />
      </div>

      {/* Subscriptions Table */}
      <Card className="py-2">
        <CardContent className="px-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Next Billing</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subscribers.map((sub) => (
                <TableRow key={sub.id}>
                  <TableCell>{sub.company}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{sub.plan}</Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={sub.status} />
                  </TableCell>
                  <TableCell>{sub.amount}</TableCell>
                  <TableCell>{sub.nextBilling}</TableCell>
                  <TableCell className="flex items-end justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost">
                          <IconDots />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Profile</DropdownMenuItem>
                        <DropdownMenuItem className="text-amber-600">
                          Pause Subscription
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
                          Cancel Plan
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

// Helper component for status colors
const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    Active: "bg-emerald-100 text-emerald-700",
    "Past Due": "bg-red-100 text-red-700",
    Cancelled: "bg-slate-100 text-slate-500",
  };

  return (
    <Badge
      className={`${styles[status] || "bg-slate-100 text-slate-600"} border-none px-3 py-1 rounded-lg font-bold text-[11px]`}
    >
      {status}
    </Badge>
  );
};

export default SubscriberManagement;
