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
  ServiceOrder,
  ServiceOrderStatus,
  ORDER_STATUS_CONFIG,
  formatNaira,
  formatDate,
  requesterName,
  requesterEmail,
} from "@/lib/ondemand";

const FILTERS: (ServiceOrderStatus | "ALL")[] = [
  "ALL",
  "PENDING_PAYMENT",
  "PAID",
  "IN_PROGRESS",
  "DELIVERED",
  "CLOSED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [status, setStatus] = useState<ServiceOrderStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    const qs = status === "ALL" ? "" : `?status=${status}`;
    api
      .get(`/admin/services/orders${qs}`)
      .then((r) => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Paid On-Demand purchases to fulfil and deliver."
      />

      <Select value={status} onValueChange={(v) => setStatus(v as ServiceOrderStatus | "ALL")}>
        <SelectTrigger className="w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FILTERS.map((s) => (
            <SelectItem key={s} value={s}>
              {s === "ALL" ? "All statuses" : ORDER_STATUS_CONFIG[s].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <Loader text="Loading orders…" />
            </div>
          ) : orders.length === 0 ? (
            <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
              No orders here yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Services</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Placed</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((o) => {
                    const s = ORDER_STATUS_CONFIG[o.status];
                    const email = requesterEmail(o);
                    return (
                      <TableRow key={o.id} className="cursor-pointer" onClick={() => router.push(`/a/orders/${o.id}`)}>
                        <TableCell className="font-mono text-xs text-muted-foreground">{o.orderNumber}</TableCell>
                        <TableCell>
                          <div className="font-medium">{requesterName(o)}</div>
                          {email && <div className="text-xs text-muted-foreground">{email}</div>}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {o.items.map((i) => i.name).join(", ")}
                        </TableCell>
                        <TableCell>
                          <Badge className={cn("border-none", s.className)}>{s.label}</Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{formatNaira(o.total)}</TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                          {formatDate(o.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/a/orders/${o.id}`);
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
