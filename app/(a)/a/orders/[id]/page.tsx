"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Loader } from "@/components/Loader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import api from "@/lib/api";
import {
  ServiceOrder,
  ServiceOrderStatus,
  ORDER_STATUS_CONFIG,
  formatNaira,
  formatDate,
  requesterName,
  requesterEmail,
} from "@/lib/ondemand";

function nextActions(
  status: ServiceOrderStatus,
): { to: ServiceOrderStatus; label: string; variant?: "destructive" | "default" }[] {
  switch (status) {
    case "PENDING_PAYMENT":
      return [{ to: "CANCELLED", label: "Cancel order", variant: "destructive" }];
    case "PAID":
      return [
        { to: "IN_PROGRESS", label: "Start work" },
        { to: "CANCELLED", label: "Cancel", variant: "destructive" },
      ];
    case "IN_PROGRESS":
      return [
        { to: "DELIVERED", label: "Mark delivered" },
        { to: "CANCELLED", label: "Cancel", variant: "destructive" },
      ];
    case "DELIVERED":
      return [{ to: "CLOSED", label: "Close" }];
    default:
      return [];
  }
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api
      .get(`/admin/services/orders/${id}`)
      .then((r) => setOrder(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const transition = async (to: ServiceOrderStatus, label: string) => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/admin/services/orders/${id}/status`, { status: to });
      setOrder(data);
      toast.success(`${label} — done.`);
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Could not update the order.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader text="Loading order…" />
      </div>
    );
  }
  if (!order) {
    return (
      <div className="space-y-4">
        <PageHeader back title="Order" />
        <p className="text-muted-foreground">We couldn&apos;t load this order.</p>
      </div>
    );
  }

  const s = ORDER_STATUS_CONFIG[order.status];
  const email = requesterEmail(order);
  const actions = nextActions(order.status);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader back title={`Order #${order.orderNumber}`} />
        <Badge className={cn("border-none", s.className)}>{s.label}</Badge>
      </div>

      <Card>
        <CardContent className="space-y-3 py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-semibold">{requesterName(order)}</p>
              <p className="text-xs text-muted-foreground">
                {email ?? "—"}
                {order.guestPhone ? ` · ${order.guestPhone}` : ""}
                {!order.user && !order.company ? " · Guest" : ""}
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Placed {formatDate(order.createdAt)}
              {order.paidAt ? ` · Paid ${formatDate(order.paidAt)}` : ""}
            </p>
          </div>

          <ul className="divide-y">
            {order.items.map((it) => (
              <li key={it.id} className="flex justify-between gap-3 py-2 text-sm">
                <span>
                  {it.name}
                  {it.quantity > 1 && <span className="text-muted-foreground"> × {it.quantity}</span>}
                </span>
                <span className="tabular-nums">{formatNaira(it.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t pt-3 font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatNaira(order.total)}</span>
          </div>
        </CardContent>
      </Card>

      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {actions.map((a) => (
            <Button
              key={a.to}
              variant={a.variant === "destructive" ? "destructive" : "default"}
              disabled={busy}
              onClick={() => transition(a.to, a.label)}
            >
              {a.label}
            </Button>
          ))}
        </div>
      )}

      {order.events.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-muted-foreground">History</h3>
          <ol className="space-y-2 border-l pl-4">
            {order.events.map((ev) => (
              <li key={ev.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-primary" />
                <p className="text-sm font-medium">
                  {ORDER_STATUS_CONFIG[ev.status]?.label ?? ev.status}
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(ev.createdAt)}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
