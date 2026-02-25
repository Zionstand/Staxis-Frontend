"use client";

import React from "react";
import {
  Ticket,
  Clock,
  CheckCircle2,
  Eye,
  MoreHorizontal,
  ArrowLeft,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/PageHeader";

const tickets = [
  {
    id: "TKT-1234",
    subject: "Server Downtime",
    customer: "Acme Corp",
    priority: "High",
    status: "Open",
    created: "2 hours ago",
  },
  {
    id: "TKT-5678",
    subject: "Login Issues",
    customer: "Globex Inc",
    priority: "Medium",
    status: "In Progress",
    created: "5 hours ago",
  },
  {
    id: "TKT-9012",
    subject: "Billing Question",
    customer: "Initech",
    priority: "Low",
    status: "Closed",
    created: "1 day ago",
  },
  {
    id: "TKT-3456",
    subject: "Feature Request",
    customer: "Soylent Corp",
    priority: "Low",
    status: "Open",
    created: "2 days ago",
  },
];

const TicketsPage = () => {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Support Tickets"
        description={"Prioritize and resolve customer issues"}
        back
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        <StatusCard
          label="Open Tickets"
          value={12}
          icon={<Ticket className="text-blue-600" />}
          bgColor="bg-blue-50"
        />
        <StatusCard
          label="In Progress"
          value={8}
          icon={<Clock className="text-amber-600" />}
          bgColor="bg-amber-50"
        />
        <StatusCard
          label="Resolved"
          value={145}
          icon={<CheckCircle2 className="text-emerald-600" />}
          bgColor="bg-emerald-50"
        />
      </div>

      {/* Ticket Table */}
      <Card className="py-2">
        <CardContent className="px-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{t.id}</TableCell>
                  <TableCell>{t.subject}</TableCell>
                  <TableCell>{t.customer}</TableCell>
                  <TableCell>
                    <PriorityBadge priority={t.priority} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={t.status} />
                  </TableCell>
                  <TableCell>{t.created}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost">
                      View
                    </Button>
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

// Sub-components for cleaner code
const StatusCard = ({ label, value, icon, bgColor }: any) => (
  <Card>
    <CardContent className="flex items-center gap-3">
      <div className={`p-3 rounded-md ${bgColor}`}>
        {React.cloneElement(icon, { size: 20 })}
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </CardContent>
  </Card>
);

const PriorityBadge = ({ priority }: { priority: string }) => {
  const colors: any = {
    High: "bg-red-500 text-white",
    Medium: "bg-slate-100 text-slate-700",
    Low: "bg-slate-100 text-slate-700",
  };
  return (
    <Badge
      className={`${colors[priority]} border-none px-3 py-1 rounded-lg font-bold text-[10px]`}
    >
      {priority}
    </Badge>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const colors: any = {
    Open: "bg-blue-50 text-blue-600 border-blue-100",
    "In Progress": "bg-amber-50 text-amber-600 border-amber-100",
    Closed: "bg-emerald-50 text-emerald-600 border-emerald-100",
  };
  return (
    <Badge
      variant="outline"
      className={`${colors[status]} px-3 py-1 rounded-lg font-bold text-[10px]`}
    >
      {status}
    </Badge>
  );
};

export default TicketsPage;
