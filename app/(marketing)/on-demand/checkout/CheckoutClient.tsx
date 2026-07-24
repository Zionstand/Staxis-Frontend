"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { usePaystackPayment } from "react-paystack";
import { toast } from "sonner";
import axios from "axios";
import { env } from "@/lib/env";
import { useAuth } from "@/store/useAuth";
import api from "@/lib/api";
import { ServiceCategory, ServiceTask, formatNaira } from "@/lib/ondemand";
import { ArrowIcon } from "@/components/marketing/ArrowIcon";
import "./checkout.css";

/**
 * Public checkout — no account required.
 *
 * Two modes, chosen by query string:
 *   ?task=<id>   fixed-price cart → Paystack → the order is provisioned an
 *                account on payment, and the buyer gets a magic link.
 *   ?quote=<id>  hourly/custom work → a guest ServiceRequest for us to scope.
 *
 * Deliberately uses a bare axios client rather than `@/lib/api`: this page is
 * for people with no session, and the shared instance's 401 interceptor would
 * bounce them to /auth.
 */

const generateRef = () =>
  `ODG_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

const publicApi = axios.create({ baseURL: env.NEXT_PUBLIC_BACKEND_URL });

function CheckoutInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, _hasHydrated } = useAuth();
  const quoteTaskId = params.get("quote");
  const isQuoteMode = !!quoteTaskId;

  const [catalogue, setCatalogue] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState(generateRef);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    summary: "",
    details: "",
    afterHours: false,
  });
  const set = (k: keyof typeof form, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  // Prefill contact details for a signed-in buyer so they don't retype what we
  // already know. Runs once, after the persisted auth store hydrates, and only
  // fills fields the visitor hasn't already touched — so it never clobbers edits.
  const [prefilled, setPrefilled] = useState(false);
  useEffect(() => {
    if (!_hasHydrated || prefilled || !user) return;
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
    setForm((f) => ({
      ...f,
      name: f.name || fullName,
      email: f.email || user.email || "",
      phone: f.phone || user.phoneNumber || "",
    }));
    setPrefilled(true);
  }, [_hasHydrated, user, prefilled]);

  useEffect(() => {
    publicApi
      .get<ServiceCategory[]>("/services/catalogue")
      .then((r) => {
        setCatalogue(r.data);
        // Seed the cart from whichever service the visitor clicked.
        const initial = params.get("task");
        if (initial) setCart({ [initial]: 1 });
      })
      .catch(() => toast.error("We couldn't load the catalogue. Please refresh."))
      .finally(() => setLoading(false));
    // Query params are read once, on mount — later edits come from the UI.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const taskById = useMemo(() => {
    const m = new Map<string, { task: ServiceTask; cat: ServiceCategory }>();
    for (const c of catalogue) for (const t of c.tasks) m.set(t.id, { task: t, cat: c });
    return m;
  }, [catalogue]);

  const lines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => {
          const entry = taskById.get(id);
          if (!entry) return null;
          return { ...entry, qty, lineTotal: (entry.task.fixedPrice ?? 0) * qty };
        })
        .filter(Boolean) as {
        task: ServiceTask;
        cat: ServiceCategory;
        qty: number;
        lineTotal: number;
      }[],
    [cart, taskById],
  );
  const total = lines.reduce((s, l) => s + l.lineTotal, 0);

  const quoteTask = quoteTaskId ? taskById.get(quoteTaskId) : null;

  const initializePayment = usePaystackPayment({
    reference: ref,
    email: form.email || "guest@staxis.io",
    amount: total * 100,
    publicKey: env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    currency: "NGN",
  } as never);

  const setQty = (id: string, qty: number) =>
    setCart((c) => {
      if (qty <= 0) {
        const next = { ...c };
        delete next[id];
        return next;
      }
      return { ...c, [id]: qty };
    });

  const contactValid = form.email.trim().length > 3 && form.name.trim().length > 1;

  /* ── Fixed-price purchase ─────────────────────────────────────────────── */

  const buy = async () => {
    if (!contactValid) return toast.error("We need your name and email address.");
    if (lines.length === 0) return toast.error("Your cart is empty.");
    setBusy(true);
    try {
      const itemsPayload = lines.map((l) => ({ taskId: l.task.id, quantity: l.qty }));

      // Signed-in buyers place the order against their own account (cookie-authed
      // `api`), so it lands in their dashboard directly — no guest account, no
      // magic link. Guests keep the tokenised flow below.
      const { data: order } = user
        ? await api.post("/services/orders", { items: itemsPayload })
        : await publicApi.post("/services/orders/guest", {
            items: itemsPayload,
            guestName: form.name,
            guestEmail: form.email,
            guestPhone: form.phone || undefined,
            guestCompany: form.company || undefined,
          });

      (initializePayment as never as (o: unknown) => void)({
        onSuccess: async (resp: { reference?: string }) => {
          const reference = resp?.reference ?? ref;
          try {
            if (user) {
              await api.post(`/services/orders/${order.id}/pay`, { reference });
              toast.success("Payment confirmed. Your order is in your dashboard.");
              router.push("/services");
            } else {
              await publicApi.post(
                `/services/orders/track/${order.publicToken}/pay`,
                { reference },
              );
              router.push(`/on-demand/track/${order.publicToken}`);
            }
          } catch (e) {
            setBusy(false);
            toast.error(
              errMsg(e) ??
                "We couldn't confirm the payment. If you were charged, email us and we'll sort it.",
            );
          }
        },
        onClose: () => {
          setBusy(false);
          setRef(generateRef());
          toast.info("Payment cancelled. Your selection is still here.");
        },
      });
    } catch (e) {
      setBusy(false);
      toast.error(errMsg(e) ?? "Could not start checkout.");
    }
  };

  /* ── Quote request ────────────────────────────────────────────────────── */

  const requestQuote = async () => {
    if (!contactValid) return toast.error("We need your name and email address.");
    if (form.summary.trim().length < 5) {
      return toast.error("Tell us briefly what you need.");
    }
    setBusy(true);
    try {
      const brief = {
        summary: form.summary,
        details: form.details || undefined,
        afterHours: form.afterHours,
        taskIds: quoteTaskId ? [quoteTaskId] : undefined,
      };

      // Signed-in: file the request under their account and send them to the
      // in-dashboard view. Guests: tokenised request + public quote page.
      if (user) {
        const { data: request } = await api.post("/services/requests/mine", brief);
        toast.success("Request sent. We'll come back with a quote.");
        router.push(`/services/${request.id}`);
      } else {
        const { data: request } = await publicApi.post("/services/requests", {
          ...brief,
          guestName: form.name,
          guestEmail: form.email,
          guestPhone: form.phone || undefined,
          guestCompany: form.company || undefined,
        });
        router.push(`/on-demand/quote/${request.publicToken}`);
      }
    } catch (e) {
      setBusy(false);
      toast.error(errMsg(e) ?? "Could not send your request.");
    }
  };

  if (loading) {
    return <div className="co-loading">Loading the catalogue…</div>;
  }

  return (
    <div className="co-wrap">
      <div className="co-head">
        <Link href="/on-demand" className="svc-link">
          ← Back to catalog
        </Link>
        <h1>
          {isQuoteMode ? "Tell us what you need." : "Confirm and pay."}
        </h1>
        <p>
          {isQuoteMode
            ? "Hourly and custom work gets scoped before it gets priced. Send this over and we'll come back with a fixed number — nothing starts until you approve it."
            : "No account needed. Pay by card or transfer, and we'll set up your dashboard automatically so you can follow the work."}
        </p>
      </div>

      <div className="co-grid">
        {/* ── Left: contact + (quote brief | more services) ── */}
        <div>
          <div className="co-panel">
            <h2>Your details</h2>
            <p className="co-sub">
              {user
                ? "We've filled these in from your account — edit anything that's changed."
                : `This is where the ${isQuoteMode ? "quote" : "receipt and progress updates"} will go.`}
            </p>

            <div className="co-row">
              <div className="co-field">
                <label htmlFor="co-name">Full name</label>
                <input
                  id="co-name"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Ada Obi"
                  autoComplete="name"
                />
              </div>
              <div className="co-field">
                <label htmlFor="co-email">Work email</label>
                <input
                  id="co-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="ada@company.com"
                  autoComplete="email"
                />
              </div>
            </div>
            <div className="co-row">
              <div className="co-field">
                <label htmlFor="co-phone">Phone (optional)</label>
                <input
                  id="co-phone"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="080 0000 0000"
                  autoComplete="tel"
                />
              </div>
              <div className="co-field">
                <label htmlFor="co-company">Company (optional)</label>
                <input
                  id="co-company"
                  value={form.company}
                  onChange={(e) => set("company", e.target.value)}
                  placeholder="Company Ltd"
                  autoComplete="organization"
                />
              </div>
            </div>
          </div>

          {isQuoteMode ? (
            <div className="co-panel">
              <h2>The brief</h2>
              <p className="co-sub">
                {quoteTask
                  ? `About: ${quoteTask.task.name}`
                  : "The more detail, the tighter the quote."}
              </p>
              <div className="co-field">
                <label htmlFor="co-summary">What do you need?</label>
                <input
                  id="co-summary"
                  value={form.summary}
                  onChange={(e) => set("summary", e.target.value)}
                  placeholder="Migrate 40 mailboxes from cPanel to Microsoft 365"
                />
              </div>
              <div className="co-field">
                <label htmlFor="co-details">Context (optional)</label>
                <textarea
                  id="co-details"
                  value={form.details}
                  onChange={(e) => set("details", e.target.value)}
                  placeholder="Current setup, deadlines, anything that shapes the work."
                />
              </div>
              <label className="co-check">
                <input
                  type="checkbox"
                  checked={form.afterHours}
                  onChange={(e) => set("afterHours", e.target.checked)}
                />
                <span>
                  This needs to happen outside business hours (a surcharge may apply)
                </span>
              </label>
            </div>
          ) : (
            <div className="co-panel">
              <h2>Add more services</h2>
              <p className="co-sub">Pay for everything in one go.</p>
              {catalogue.map((cat) => {
                const buyable = cat.tasks.filter(
                  (t) => t.pricingType === "FIXED" && (t.fixedPrice ?? 0) > 0,
                );
                if (buyable.length === 0) return null;
                return (
                  <div key={cat.id}>
                    <div className="co-cat-name">{cat.name}</div>
                    {buyable.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className="co-pick"
                        onClick={() => setQty(t.id, (cart[t.id] ?? 0) + 1)}
                      >
                        <span className="co-pick-name">
                          {t.name}
                          {t.unit ? ` (${t.unit})` : ""}
                        </span>
                        <span className="co-pick-add">
                          {formatNaira(t.fixedPrice)} · Add
                        </span>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Right: cart / submit ── */}
        <div className="co-panel">
          {isQuoteMode ? (
            <>
              <h2>What happens next</h2>
              <p className="co-sub">Three steps, no obligation.</p>
              <ol className="co-steps">
                <li>
                  <div className="co-step-label">We scope it</div>
                  <div className="co-step-meta">Usually within one business day</div>
                </li>
                <li>
                  <div className="co-step-label">You get a fixed quote</div>
                  <div className="co-step-meta">By email, with a link to approve</div>
                </li>
                <li>
                  <div className="co-step-label">Work starts on approval</div>
                  <div className="co-step-meta">Not a minute before</div>
                </li>
              </ol>
              <button
                type="button"
                className="btn btn-primary co-submit"
                onClick={requestQuote}
                disabled={busy}
              >
                {busy ? "Sending…" : "Send request"}
                {!busy && <ArrowIcon />}
              </button>
              <p className="co-note">
                Free to ask. We&apos;ll only bill you if you approve a quote.
              </p>
            </>
          ) : (
            <>
              <h2>Your order</h2>
              <p className="co-sub">
                {lines.length} service{lines.length === 1 ? "" : "s"} selected
              </p>

              {lines.length === 0 && (
                <p className="co-note" style={{ textAlign: "left" }}>
                  Nothing selected yet — pick a service from the list.
                </p>
              )}

              {lines.map(({ task, cat, qty, lineTotal }) => (
                <div className="co-line" key={task.id}>
                  <span className="co-line-name">
                    {task.name}
                    <span className="co-line-cat">{cat.name}</span>
                  </span>
                  <span className="co-qty">
                    <button
                      type="button"
                      onClick={() => setQty(task.id, qty - 1)}
                      aria-label={`Remove one ${task.name}`}
                    >
                      −
                    </button>
                    <span>{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty(task.id, qty + 1)}
                      aria-label={`Add one ${task.name}`}
                    >
                      +
                    </button>
                  </span>
                  <span className="co-amt">{formatNaira(lineTotal)}</span>
                </div>
              ))}

              <div className="co-total">
                <span className="co-total-label">Total</span>
                <span className="co-total-value">{formatNaira(total)}</span>
              </div>

              <button
                type="button"
                className="btn btn-primary co-submit"
                onClick={buy}
                disabled={busy || lines.length === 0}
              >
                {busy ? "Processing…" : `Pay ${formatNaira(total)}`}
              </button>
              <p className="co-note">
                Secured by Paystack. We never see your card details. Work starts as
                soon as payment clears.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function errMsg(e: unknown): string | null {
  if (axios.isAxiosError(e)) {
    const m = e.response?.data?.message;
    return Array.isArray(m) ? m[0] : (m ?? null);
  }
  return null;
}

export default function GuestCheckout() {
  return (
    <div className="ondemand-page">
      <Suspense fallback={<div className="co-loading">Loading…</div>}>
        <CheckoutInner />
      </Suspense>
    </div>
  );
}
