"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Loader } from "@/components/Loader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IconEye } from "@tabler/icons-react";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  ServiceRequest,
  ServiceRequestStatus,
  STATUS_CONFIG,
  formatNaira,
  formatDate,
  requesterName,
  requesterEmail,
} from "@/lib/ondemand";

const STATUS_FILTERS: (ServiceRequestStatus | "ALL")[] = [
  "ALL",
  "REQUESTED",
  "SCOPING",
  "QUOTED",
  "APPROVED",
  "INVOICED",
  "PAID",
  "IN_PROGRESS",
  "DELIVERED",
  "CLOSED",
];

export default function AdminRequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [status, setStatus] = useState<ServiceRequestStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    const qs = status === "ALL" ? "" : `?status=${status}`;
    api
      .get(`/admin/services/requests${qs}`)
      .then((r) => setRequests(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="On-Demand Requests"
        description="Scope, quote, and deliver pay-as-you-go service engagements."
      />

      <div className="flex items-center gap-3">
        <Select
          value={status}
          onValueChange={(v) => setStatus(v as ServiceRequestStatus | "ALL")}
        >
          <SelectTrigger className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((s) => (
              <SelectItem key={s} value={s}>
                {s === "ALL" ? "All statuses" : STATUS_CONFIG[s].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <Loader text="Loading requests…" />
            </div>
          ) : requests.length === 0 ? (
            <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
              No requests{status === "ALL" ? " yet" : ` with status ${STATUS_CONFIG[status as ServiceRequestStatus].label}`}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Requester</TableHead>
                    <TableHead>Summary</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((req) => {
                    const s = STATUS_CONFIG[req.status];
                    const email = requesterEmail(req);
                    return (
                      <TableRow
                        key={req.id}
                        className="cursor-pointer"
                        onClick={() => router.push(`/a/requests/${req.id}`)}
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {req.requestNumber}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{requesterName(req)}</div>
                          {email && (
                            <div className="text-xs text-muted-foreground">{email}</div>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{req.summary}</TableCell>
                        <TableCell>
                          <Badge className={cn("border-none", s.className)}>
                            {s.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {req.quotedAmount != null ? formatNaira(req.quotedAmount) : "—"}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                          {formatDate(req.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/a/requests/${req.id}`);
                            }}
                          >
                            <IconEye className="size-4" />
                            Manage
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
