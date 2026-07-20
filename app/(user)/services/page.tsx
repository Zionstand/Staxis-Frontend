"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePaystackPayment } from "react-paystack";
import { PageHeader } from "@/components/PageHeader";
import { Loader } from "@/components/Loader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import api from "@/lib/api";
import { env } from "@/lib/env";
import { useAuth } from "@/store/useAuth";
import {
  IconPlus,
  IconMinus,
  IconTrash,
  IconClock,
  IconChevronRight,
} from "@tabler/icons-react";
import {
  ServiceCategory,
  ServiceTask,
  ServiceRequest,
  ServiceOrder,
  STATUS_CONFIG,
  ORDER_STATUS_CONFIG,
  formatNaira,
  formatDate,
} from "@/lib/ondemand";

const generateRef = () =>
  `ODR_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

export default function ServicesStorefront() {
  const { user } = useAuth();
  const [catalogue, setCatalogue] = useState<ServiceCategory[]>([]);
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [placing, setPlacing] = useState(false);
  const [paystackRef, setPaystackRef] = useState(generateRef);

  useEffect(() => {
    Promise.all([
      api.get("/services/catalogue").then((r) => r.data),
      api.get("/services/orders").then((r) => r.data),
      api.get("/services/requests").then((r) => r.data),
    ])
      .then(([cat, ords, reqs]) => {
        setCatalogue(cat);
        setOrders(ords);
        setRequests(reqs);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const taskById = useMemo(() => {
    const map = new Map<string, ServiceTask>();
    for (const c of catalogue) for (const t of c.tasks) map.set(t.id, t);
    return map;
  }, [catalogue]);

  const cartLines = useMemo(
    () =>
      Object.entries(cart)
        .map(([taskId, qty]) => {
          const task = taskById.get(taskId);
          return task ? { task, qty, lineTotal: (task.fixedPrice ?? 0) * qty } : null;
        })
        .filter(Boolean) as { task: ServiceTask; qty: number; lineTotal: number }[],
    [cart, taskById],
  );
  const cartTotal = cartLines.reduce((s, l) => s + l.lineTotal, 0);

  const paystackConfig = {
    reference: paystackRef,
    email: user?.email ?? "",
    amount: cartTotal * 100,
    publicKey: env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    currency: "NGN",
  };
  const initializePayment = usePaystackPayment(paystackConfig as any);

  const add = (taskId: string) =>
    setCart((c) => ({ ...c, [taskId]: (c[taskId] ?? 0) + 1 }));
  const setQty = (taskId: string, qty: number) =>
    setCart((c) => {
      if (qty <= 0) {
        const { [taskId]: _, ...rest } = c;
        return rest;
      }
      return { ...c, [taskId]: qty };
    });

  const onPaid = async (orderId: string, reference: string) => {
    try {
      await api.post(`/services/orders/${orderId}/pay`, { reference });
      toast.success("Payment confirmed — we'll get started and keep you posted.");
      setCart({});
      setPaystackRef(generateRef());
      api.get("/services/orders").then((r) => setOrders(r.data)).catch(() => {});
    } catch (e: any) {
      toast.error(
        e?.response?.data?.message ??
          "We couldn't confirm the payment. If you were charged, contact support.",
      );
    } finally {
      setPlacing(false);
    }
  };

  const checkout = async () => {
    if (cartLines.length === 0) return;
    if (!user?.email) return toast.error("Your account has no email to bill.");
    setPlacing(true);
    try {
      const { data: order } = await api.post("/services/orders", {
        items: cartLines.map((l) => ({ taskId: l.task.id, quantity: l.qty })),
      });
      (initializePayment as any)({
        onSuccess: (resp: any) => onPaid(order.id, resp?.reference ?? paystackRef),
        onClose: () => {
          setPlacing(false);
          toast.info("Payment cancelled. Your cart is saved.");
        },
      });
    } catch (e: any) {
      setPlacing(false);
      toast.error(e?.response?.data?.message ?? "Could not start checkout.");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader text="Loading services…" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="On-Demand Services"
        description="Buy a fixed-price service and pay right away, or request a quote for custom work."
      />

      {/* Cart */}
      {cartLines.length > 0 && (
        <Card className="border-primary/30">
          <CardContent className="space-y-3 py-5">
            <h2 className="text-sm font-semibold">Your cart</h2>
            <ul className="divide-y">
              {cartLines.map(({ task, qty, lineTotal }) => (
                <li key={task.id} className="flex items-center gap-3 py-2.5">
                  <span className="min-w-0 flex-1 text-sm">{task.name}</span>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="outline" className="size-7" onClick={() => setQty(task.id, qty - 1)} aria-label="Decrease">
                      <IconMinus className="size-3.5" />
                    </Button>
                    <span className="w-6 text-center text-sm tabular-nums">{qty}</span>
                    <Button size="icon" variant="outline" className="size-7" onClick={() => setQty(task.id, qty + 1)} aria-label="Increase">
                      <IconPlus className="size-3.5" />
                    </Button>
                  </div>
                  <span className="w-24 text-right text-sm font-semibold tabular-nums">
                    {formatNaira(lineTotal)}
                  </span>
                  <Button size="icon" variant="ghost" onClick={() => setQty(task.id, 0)} aria-label="Remove">
                    <IconTrash className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t pt-3">
              <span className="font-semibold">Total</span>
              <span className="text-lg font-semibold tabular-nums">{formatNaira(cartTotal)}</span>
            </div>
            <Button className="w-full" onClick={checkout} disabled={placing}>
              {placing ? "Processing…" : `Pay ${formatNaira(cartTotal)}`}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Your orders */}
      {orders.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Your orders</h2>
          <div className="space-y-2">
            {orders.map((o) => {
              const s = ORDER_STATUS_CONFIG[o.status];
              return (
                <Card key={o.id}>
                  <CardContent className="flex items-center gap-3 py-3">
                    <span className="font-mono text-xs text-muted-foreground">#{o.orderNumber}</span>
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {o.items.map((i) => i.name).join(", ")}
                    </span>
                    <Badge className={cn("border-none", s.className)}>{s.label}</Badge>
                    <span className="w-24 text-right text-sm font-semibold tabular-nums">
                      {formatNaira(o.total)}
                    </span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Your quote requests */}
      {requests.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground">Your quote requests</h2>
          <div className="space-y-2">
            {requests.map((req) => {
              const s = STATUS_CONFIG[req.status];
              return (
                <Link key={req.id} href={`/services/${req.id}`} className="block">
                  <Card className="transition-colors hover:border-primary/40">
                    <CardContent className="flex items-center gap-3 py-3">
                      <span className="font-mono text-xs text-muted-foreground">#{req.requestNumber}</span>
                      <span className="min-w-0 flex-1 truncate text-sm">{req.summary}</span>
                      <Badge className={cn("border-none", s.className)}>{s.label}</Badge>
                      <IconChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Shop */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Browse services</h2>
          <p className="text-sm text-muted-foreground">
            Fixed-price services are billed as shown. Hourly work is quoted first.
          </p>
        </div>

        <div className="space-y-4">
          {catalogue.map((cat) => (
            <Card key={cat.id}>
              <CardContent className="py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{cat.name}</h3>
                    {cat.description && (
                      <p className="mt-0.5 max-w-2xl text-sm text-muted-foreground">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                    <IconClock className="size-3.5" />
                    {formatNaira(cat.hourlyRate)}/hr
                  </div>
                </div>

                {cat.tasks.length > 0 && (
                  <ul className="mt-4 divide-y">
                    {cat.tasks.map((task) => (
                      <li key={task.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                        <span className="min-w-0 flex-1 text-sm">{task.name}</span>
                        {task.pricingType === "FIXED" ? (
                          <>
                            <span className="text-sm font-semibold tabular-nums">
                              {formatNaira(task.fixedPrice)}
                              {task.unit ? (
                                <span className="ml-1 font-normal text-muted-foreground">{task.unit}</span>
                              ) : null}
                            </span>
                            <Button size="sm" onClick={() => add(task.id)}>
                              <IconPlus className="size-4" />
                              Add
                            </Button>
                          </>
                        ) : (
                          <>
                            <Badge variant="secondary">Hourly</Badge>
                            <Button asChild size="sm" variant="outline">
                              <Link href={`/services/new?tasks=${task.id}`}>Request a quote</Link>
                            </Button>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
