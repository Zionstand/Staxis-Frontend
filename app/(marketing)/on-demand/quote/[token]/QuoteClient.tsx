"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { usePaystackPayment } from "react-paystack";
import { toast } from "sonner";
import axios from "axios";
import { env } from "@/lib/env";
import {
  STATUS_CONFIG,
  ServiceRequest,
  ServiceRequestStatus,
  formatDate,
  formatNaira,
} from "@/lib/ondemand";
import "../../checkout/checkout.css";

/**
 * Magic-link quote page for guests: see the scope, approve the number, then pay
 * the invoice — all without an account. Approving provisions one for them, so
 * by the time they pay there's a company to bill and a dashboard to log into.
 */

const publicApi = axios.create({ baseURL: env.NEXT_PUBLIC_BACKEND_URL });

const generateRef = () =>
  `ODQ_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

const PILL: Record<ServiceRequestStatus, string> = {
  REQUESTED: "",
  SCOPING: "",
  QUOTED: "is-due",
  APPROVED: "",
  INVOICED: "is-due",
  PAID: "is-paid",
  IN_PROGRESS: "",
  DELIVERED: "is-paid",
  CLOSED: "",
  DECLINED: "is-dead",
  CANCELLED: "is-dead",
};

export default function QuoteClient() {
  const { token } = useParams<{ token: string }>();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState(generateRef);

  const load = useCallback(() => {
    publicApi
      .get<ServiceRequest>(`/services/requests/track/${token}`)
      .then((r) => setRequest(r.data))
      .catch(() => setRequest(null))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const due = request?.quotedAmount ?? 0;

  const initializePayment = usePaystackPayment({
    reference: ref,
    email: request?.guestEmail ?? request?.user?.email ?? "guest@staxis.io",
    amount: Math.round(due * 100),
    publicKey: env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    currency: "NGN",
  } as never);

  const approve = async () => {
    setBusy(true);
    try {
      const { data } = await publicApi.post<ServiceRequest>(
        `/services/requests/track/${token}/approve`,
      );
      setRequest(data);
      toast.success("Quote approved. Your invoice is on its way by email.");
    } catch (e) {
      toast.error(errMsg(e) ?? "Could not approve the quote. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const pay = () => {
    setBusy(true);
    (initializePayment as never as (o: unknown) => void)({
      onSuccess: async (resp: { reference?: string }) => {
        try {
          const { data } = await publicApi.post<ServiceRequest>(
            `/services/requests/track/${token}/pay`,
            { reference: resp?.reference ?? ref },
          );
          setRequest(data);
          toast.success("Payment confirmed. We're starting work.");
        } catch (e) {
          toast.error(
            errMsg(e) ??
              "We couldn't confirm the payment. If you were charged, email us.",
          );
        } finally {
          setBusy(false);
        }
      },
      onClose: () => {
        setBusy(false);
        setRef(generateRef());
      },
    });
  };

  if (loading) {
    return (
      <div className="ondemand-page">
        <div className="co-loading">Looking up your request…</div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="ondemand-page">
        <div className="co-wrap">
          <div className="co-head">
            <h1>We couldn&apos;t find that request.</h1>
            <p>
              The link may be incomplete or out of date. Check the most recent
              email we sent you, or{" "}
              <Link href="/on-demand" className="svc-link">
                browse the catalog
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    );
  }

  const status = STATUS_CONFIG[request.status];
  const hasQuote = request.items.length > 0 && request.quotedAmount != null;

  return (
    <div className="ondemand-page">
      <div className="co-wrap">
        <div className="co-head">
          <Link href="/on-demand" className="svc-link">
            ← On-demand catalog
          </Link>
          <h1>Request #{request.requestNumber}</h1>
          <p>
            Submitted {formatDate(request.createdAt)}
            {request.afterHours ? " · After-hours" : ""}
          </p>
          <span
            className={`co-status ${PILL[request.status] ?? ""}`}
            style={{ marginTop: 14 }}
          >
            {status.label}
          </span>
        </div>

        <div className="co-grid">
          <div>
            <div className="co-panel">
              <h2>What you asked for</h2>
              <p className="co-sub">In your words.</p>
              <p style={{ fontSize: 16, color: "var(--ink)", lineHeight: 1.6 }}>
                {request.summary}
              </p>
              {request.details && (
                <p
                  style={{
                    fontSize: 14.5,
                    lineHeight: 1.7,
                    color: "var(--text-mute-dark)",
                    marginTop: 12,
                  }}
                >
                  {request.details}
                </p>
              )}
            </div>

            {hasQuote && (
              <div className="co-panel">
                <h2>Your quote</h2>
                <p className="co-sub">
                  Fixed. Nothing starts until you approve it.
                </p>
                {request.scopeNotes && (
                  <p
                    style={{
                      fontSize: 14.5,
                      lineHeight: 1.7,
                      color: "var(--text-mute-dark)",
                      marginBottom: 16,
                    }}
                  >
                    {request.scopeNotes}
                  </p>
                )}
                {request.items.map((item) => (
                  <div className="co-line" key={item.id}>
                    <span className="co-line-name">{item.name}</span>
                    <span className="co-amt">×{item.quantity}</span>
                    <span className="co-amt">{formatNaira(item.lineTotal)}</span>
                  </div>
                ))}
                <div className="co-total">
                  <span className="co-total-label">Total</span>
                  <span className="co-total-value">
                    {formatNaira(request.quotedAmount)}
                  </span>
                </div>

                {request.status === "QUOTED" && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary co-submit"
                      onClick={approve}
                      disabled={busy}
                    >
                      {busy ? "Approving…" : "Approve this quote"}
                    </button>
                    <p className="co-note">
                      Approving doesn&apos;t charge you — we&apos;ll send an
                      invoice next.
                    </p>
                  </>
                )}

                {request.status === "APPROVED" && (
                  <p className="co-note" style={{ textAlign: "left" }}>
                    Approved. We&apos;re raising your invoice now — it&apos;ll
                    arrive by email and appear here to pay.
                  </p>
                )}

                {request.status === "INVOICED" && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary co-submit"
                      onClick={pay}
                      disabled={busy}
                    >
                      {busy ? "Processing…" : `Pay ${formatNaira(due)}`}
                    </button>
                    <p className="co-note">
                      Secured by Paystack. Work starts as soon as payment clears.
                    </p>
                  </>
                )}
              </div>
            )}

            {!hasQuote && (
              <div className="co-panel">
                <h2>We&apos;ve got it.</h2>
                <p className="co-sub">
                  We&apos;re confirming the scope and will send a fixed quote —
                  usually within one business day. It&apos;ll land in your inbox
                  and show up here.
                </p>
              </div>
            )}
          </div>

          <div className="co-panel">
            <h2>Progress</h2>
            <p className="co-sub">Every step on this request.</p>
            <ol className="co-steps">
              {request.events.map((ev) => (
                <li key={ev.id}>
                  <div className="co-step-label">
                    {STATUS_CONFIG[ev.status]?.label ?? ev.status}
                  </div>
                  <div className="co-step-meta">
                    {formatDate(ev.createdAt)}
                    {ev.note ? ` · ${ev.note}` : ""}
                  </div>
                </li>
              ))}
            </ol>
            <p className="co-note">
              Keep this link — it works without signing in.
            </p>
          </div>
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
