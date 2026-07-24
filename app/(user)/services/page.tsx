"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePaystackPayment } from "react-paystack";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import api from "@/lib/api";
import { env } from "@/lib/env";
import { useAuth } from "@/store/useAuth";
import {
  IconPlus,
  IconMinus,
  IconTrash,
  IconClock,
} from "@tabler/icons-react";
import {
  ServiceCategory,
  ServiceTask,
  ServiceRequest,
  ServiceOrder,
  ServiceRequestStatus,
  ServiceOrderStatus,
  STATUS_CONFIG,
  ORDER_STATUS_CONFIG,
  formatNaira,
  formatDate,
} from "@/lib/ondemand";
import "./services.css";

const generateRef = () =>
  `ODR_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

/* STAXIS pill classes. Labels still come from the shared *_STATUS_CONFIG maps
   so copy stays in one place. */
const REQUEST_TAG: Record<ServiceRequestStatus, string> = {
  REQUESTED: "tag-neutral",
  SCOPING: "tag-neutral",
  QUOTED: "tag-warn",
  APPROVED: "tag-info",
  INVOICED: "tag-info",
  PAID: "tag-success",
  IN_PROGRESS: "tag-info",
  DELIVERED: "tag-success",
  CLOSED: "tag-neutral",
  DECLINED: "tag-danger",
  CANCELLED: "tag-neutral",
};
const ORDER_TAG: Record<ServiceOrderStatus, string> = {
  PENDING_PAYMENT: "tag-warn",
  PAID: "tag-success",
  IN_PROGRESS: "tag-info",
  DELIVERED: "tag-success",
  CLOSED: "tag-neutral",
  CANCELLED: "tag-danger",
};

export default function ServicesStorefront() {
  const { user } = useAuth();
  const router = useRouter();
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
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading services…" />
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">On-Demand Services</h1>
          <p className="page-sub">
            Buy a fixed-price service and pay right away, or request a quote for custom work
          </p>
        </div>
        <Link href="/services/new" className="btn btn-primary">
          <IconPlus />
          Request a quote
        </Link>
      </div>

      {/* Hero */}
      <div className="csvc-hero">
        <div>
          <h2>
            Pay for what you need, <span className="csvc-accent">nothing more.</span>
          </h2>
          <p>
            Fixed-price services are billed as shown and start the moment you pay.
            Anything bigger or bespoke is scoped and quoted first — no work begins
            until you approve the number.
          </p>
          <Link href="/services/new" className="btn btn-primary">
            Request a quote →
          </Link>
        </div>
        <div className="csvc-hero-aside">
          <div className="csvc-hero-note">
            <div className="csvc-note-title">Fixed price</div>
            <div className="csvc-note-sub">Add to cart, pay by card, we start immediately.</div>
          </div>
          <div className="csvc-hero-note">
            <div className="csvc-note-title">Hourly work</div>
            <div className="csvc-note-sub">We scope it, send a quote, and wait for your approval.</div>
          </div>
          <div className="csvc-hero-note">
            <div className="csvc-note-title">After-hours</div>
            <div className="csvc-note-sub">Flag it on the request — a surcharge may apply.</div>
          </div>
        </div>
      </div>

      {/* Cart */}
      {cartLines.length > 0 && (
        <div className="card card-lg csvc-cart">
          <div className="card-header">
            <div>
              <div className="card-title">Your cart</div>
              <div className="card-sub">
                {cartLines.length} service{cartLines.length === 1 ? "" : "s"} ready to pay for
              </div>
            </div>
          </div>
          {cartLines.map(({ task, qty, lineTotal }) => (
            <div className="csvc-cart-row" key={task.id}>
              <span className="csvc-cart-name">{task.name}</span>
              <span className="csvc-qty">
                <button type="button" onClick={() => setQty(task.id, qty - 1)} aria-label="Decrease">
                  <IconMinus />
                </button>
                <span className="csvc-qty-n">{qty}</span>
                <button type="button" onClick={() => setQty(task.id, qty + 1)} aria-label="Increase">
                  <IconPlus />
                </button>
              </span>
              <span className="csvc-cart-amt">{formatNaira(lineTotal)}</span>
              <button
                type="button"
                className="csvc-remove"
                onClick={() => setQty(task.id, 0)}
                aria-label="Remove"
              >
                <IconTrash />
              </button>
            </div>
          ))}
          <div className="csvc-total">
            <span className="csvc-total-label">Total</span>
            <span className="csvc-total-value">{formatNaira(cartTotal)}</span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-block"
            style={{ marginTop: 16 }}
            onClick={checkout}
            disabled={placing}
          >
            {placing ? "Processing…" : `Pay ${formatNaira(cartTotal)}`}
          </button>
        </div>
      )}

      {/* Your orders */}
      {orders.length > 0 && (
        <div className="table-wrap" style={{ marginBottom: 24 }}>
          <div className="table-toolbar">
            <div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Your orders</div>
              <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
                Fixed-price services you&apos;ve bought
              </div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Services</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const s = ORDER_STATUS_CONFIG[o.status];
                return (
                  <tr
                    key={o.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => router.push(`/services/orders/${o.id}`)}
                  >
                    <td className="td-mono">#{o.orderNumber}</td>
                    <td>
                      <div className="td-primary">{o.items.map((i) => i.name).join(", ")}</div>
                    </td>
                    <td>
                      <span className={`tag ${ORDER_TAG[o.status] ?? "tag-neutral"}`}>{s.label}</span>
                    </td>
                    <td className="td-mono" style={{ textAlign: "right" }}>
                      {formatNaira(o.total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Your quote requests */}
      {requests.length > 0 && (
        <div className="table-wrap" style={{ marginBottom: 24 }}>
          <div className="table-toolbar">
            <div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Your quote requests</div>
              <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
                Custom work we&apos;re scoping or delivering
              </div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>Summary</th>
                <th>Status</th>
                <th>Submitted</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => {
                const s = STATUS_CONFIG[req.status];
                return (
                  <tr
                    key={req.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => router.push(`/services/${req.id}`)}
                  >
                    <td className="td-mono">#{req.requestNumber}</td>
                    <td>
                      <div className="td-primary">{req.summary}</div>
                    </td>
                    <td>
                      <span className={`tag ${REQUEST_TAG[req.status] ?? "tag-neutral"}`}>
                        {s.label}
                      </span>
                    </td>
                    <td className="td-mono">{formatDate(req.createdAt)}</td>
                    <td className="td-actions" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/services/${req.id}`} className="btn btn-ghost btn-sm">
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Shop */}
      <span className="section-label">Browse services</span>
      <div className="csvc-stack">
        {catalogue.map((cat) => (
          <div className="card card-lg" key={cat.id}>
            <div className="card-header">
              <div>
                <div className="csvc-cat-name">
                  <h3>{cat.name}</h3>
                </div>
                {cat.description && <p className="csvc-cat-desc">{cat.description}</p>}
              </div>
              <span className="csvc-rate">
                <IconClock />
                {formatNaira(cat.hourlyRate)}/hr
              </span>
            </div>

            {cat.tasks.length > 0 && (
              <ul className="csvc-tasks">
                {cat.tasks.map((task) => (
                  <li className="csvc-task" key={task.id}>
                    <span className="csvc-task-name">{task.name}</span>
                    {task.pricingType === "FIXED" ? (
                      <>
                        <span className="csvc-task-price">
                          {formatNaira(task.fixedPrice)}
                          {task.unit ? <span className="csvc-unit">{task.unit}</span> : null}
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => add(task.id)}
                        >
                          <IconPlus />
                          Add
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="tag tag-info">Hourly</span>
                        <Link
                          href={`/services/new?tasks=${task.id}`}
                          className="btn btn-ghost btn-sm"
                        >
                          Request a quote
                        </Link>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
