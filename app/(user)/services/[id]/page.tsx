"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { usePaystackPayment } from "react-paystack";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import api from "@/lib/api";
import { env } from "@/lib/env";
import { useAuth } from "@/store/useAuth";
import {
  ServiceRequest,
  ServiceRequestStatus,
  STATUS_CONFIG,
  formatNaira,
  formatDate,
  formatDateTime,
} from "@/lib/ondemand";
import "../services.css";

const generateRef = () =>
  `ODQ_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

/* STAXIS pill class per request status. Labels still come from
   STATUS_CONFIG so copy stays in one place. */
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

export default function ServiceRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payRef, setPayRef] = useState(generateRef);

  const load = useCallback(() => {
    api
      .get(`/services/requests/${id}`)
      .then((r) => setRequest(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const due = request?.quotedAmount ?? 0;

  const initializePayment = usePaystackPayment({
    reference: payRef,
    email: user?.email ?? "",
    amount: Math.round(due * 100),
    publicKey: env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    currency: "NGN",
  } as never);

  const approve = async () => {
    setApproving(true);
    try {
      const { data } = await api.post(`/services/requests/${id}/approve`);
      setRequest(data);
      toast.success("Quote approved. We'll send your invoice shortly.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Could not approve. Try again.");
    } finally {
      setApproving(false);
    }
  };

  const pay = () => {
    if (!user?.email) return toast.error("Your account has no email to bill.");
    setPaying(true);
    (initializePayment as never as (o: unknown) => void)({
      onSuccess: async (resp: { reference?: string }) => {
        try {
          const { data } = await api.post(`/services/requests/${id}/pay`, {
            reference: resp?.reference ?? payRef,
          });
          setRequest(data);
          toast.success("Payment confirmed — we're starting work.");
        } catch (err: any) {
          toast.error(
            err?.response?.data?.message ??
              "We couldn't confirm the payment. If you were charged, contact support.",
          );
        } finally {
          setPaying(false);
        }
      },
      onClose: () => {
        setPaying(false);
        setPayRef(generateRef());
        toast.info("Payment cancelled.");
      },
    });
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading request…" />
      </div>
    );
  }

  if (!request) {
    return (
      <>
        <div className="page-header">
          <div>
            <Link href="/services" className="card-link" style={{ fontSize: 13 }}>
              ← Back to services
            </Link>
            <h1 className="page-title" style={{ marginTop: 6 }}>
              Request
            </h1>
          </div>
        </div>
        <div className="card">
          <div className="empty">
            <div className="empty-title">We couldn&apos;t load this request.</div>
            <div className="empty-sub">It may have been removed, or the link is wrong.</div>
          </div>
        </div>
      </>
    );
  }

  const s = STATUS_CONFIG[request.status];
  const hasQuote = request.items.length > 0 && request.quotedAmount != null;

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/services" className="card-link" style={{ fontSize: 13 }}>
            ← Back to services
          </Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            Request #{request.requestNumber}
          </h1>
          <p className="page-sub">
            Submitted {formatDate(request.createdAt)}
            {request.afterHours ? " · After-hours" : ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className={`tag ${REQUEST_TAG[request.status] ?? "tag-neutral"}`}>{s.label}</span>
          {request.afterHours && <span className="tag tag-warn">After-hours</span>}
        </div>
      </div>

      <div className="csvc-detail">
        {/* Summary */}
        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">What you asked for</div>
              <div className="card-sub">Submitted {formatDate(request.createdAt)}</div>
            </div>
          </div>
          <div className="csvc-summary">{request.summary}</div>
          {request.details && <p className="csvc-body">{request.details}</p>}
        </div>

        {/* Quote */}
        {hasQuote && (
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Your quote</div>
                <div className="card-sub">No work starts until you approve it</div>
              </div>
            </div>
            {request.scopeNotes && (
              <p className="csvc-body" style={{ marginTop: 0, marginBottom: 14 }}>
                {request.scopeNotes}
              </p>
            )}
            {request.items.map((item) => (
              <div className="csvc-line" key={item.id}>
                <span>
                  {item.name}
                  {item.quantity > 1 && <span className="csvc-qty-x"> × {item.quantity}</span>}
                </span>
                <span className="csvc-amt">{formatNaira(item.lineTotal)}</span>
              </div>
            ))}
            <div className="csvc-total">
              <span className="csvc-total-label">Total</span>
              <span className="csvc-total-value">{formatNaira(request.quotedAmount)}</span>
            </div>

            {request.status === "QUOTED" && (
              <button
                type="button"
                className="btn btn-primary btn-lg btn-block"
                style={{ marginTop: 16 }}
                onClick={approve}
                disabled={approving}
              >
                {approving ? "Approving…" : "Approve quote"}
              </button>
            )}
            {request.status === "APPROVED" && (
              <div className="info-line" style={{ marginTop: 16 }}>
                Quote approved — your invoice is on the way. You&apos;ll be able to pay it here.
              </div>
            )}
            {request.status === "INVOICED" && (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-lg btn-block"
                  style={{ marginTop: 16 }}
                  onClick={pay}
                  disabled={paying}
                >
                  {paying ? "Processing…" : `Pay ${formatNaira(due)}`}
                </button>
                <div className="info-line" style={{ marginTop: 12 }}>
                  Secured by Paystack. Work starts as soon as payment clears.
                </div>
              </>
            )}
            {request.status === "PAID" && (
              <div className="info-line" style={{ marginTop: 16 }}>
                Paid — your receipt is in your inbox and on the billing page. We&apos;re on it.
              </div>
            )}
          </div>
        )}

        {!hasQuote && request.status === "REQUESTED" && (
          <div className="banner banner-warn">
            <svg className="banner-icon" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10 6.5V10l2.5 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <div className="banner-body">
              <span className="banner-title">We&apos;ve got it.</span>
              <span className="banner-sub">
                We&apos;re confirming the scope and will send a quote shortly.
              </span>
            </div>
          </div>
        )}

        {/* Timeline */}
        {request.events.length > 0 && (
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">History</div>
                <div className="card-sub">Every step on this request</div>
              </div>
            </div>
            <ol className="csvc-timeline">
              {request.events.map((ev) => (
                <li key={ev.id}>
                  <div className="csvc-t-label">
                    {STATUS_CONFIG[ev.status]?.label ?? ev.status}
                  </div>
                  <div className="csvc-t-meta">
                    {formatDateTime(ev.createdAt)}
                    {ev.note ? ` · ${ev.note}` : ""}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </>
  );
}
