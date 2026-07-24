"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader } from "@/components/Loader";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { toast } from "sonner";
import api from "@/lib/api";
import {
  ServiceRequest,
  ServicePricingType,
  ServiceRequestStatus,
  STATUS_CONFIG,
  formatNaira,
  formatDate,
  formatDateTime,
  requesterName,
  requesterEmail,
} from "@/lib/ondemand";
import "../requests.css";

type Row = { name: string; unitPrice: string; quantity: string };

const QUOTE_EDITABLE: ServiceRequestStatus[] = ["REQUESTED", "SCOPING", "QUOTED"];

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

function nextActions(
  status: ServiceRequestStatus,
): { to: ServiceRequestStatus; label: string; variant?: "destructive" | "default" }[] {
  switch (status) {
    case "REQUESTED":
    case "SCOPING":
    case "QUOTED":
      return [{ to: "DECLINED", label: "Decline", variant: "destructive" }];
    case "APPROVED":
      // Issues the invoice and emails the client a pay link.
      return [{ to: "INVOICED", label: "Issue invoice" }];
    case "INVOICED":
      // No "Mark paid": PAID is reached by the client settling the invoice, and
      // the backend rejects the transition outright.
      return [];
    case "PAID":
      return [{ to: "IN_PROGRESS", label: "Start work" }];
    case "IN_PROGRESS":
      return [{ to: "DELIVERED", label: "Mark delivered" }];
    case "DELIVERED":
      return [{ to: "CLOSED", label: "Close" }];
    default:
      return [];
  }
}

export default function AdminRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [rows, setRows] = useState<Row[]>([{ name: "", unitPrice: "", quantity: "1" }]);
  const [scopeNotes, setScopeNotes] = useState("");
  const [pricingBasis, setPricingBasis] = useState<ServicePricingType>("FIXED");
  const [estimatedHours, setEstimatedHours] = useState("");

  const load = useCallback(() => {
    api
      .get(`/admin/services/requests/${id}`)
      .then((r) => {
        const req: ServiceRequest = r.data;
        setRequest(req);
        if (req.items.length) {
          setRows(
            req.items.map((it) => ({
              name: it.name,
              unitPrice: String(it.unitPrice),
              quantity: String(it.quantity),
            })),
          );
        }
        setScopeNotes(req.scopeNotes ?? "");
        if (req.pricingBasis) setPricingBasis(req.pricingBasis);
        if (req.estimatedHours != null) setEstimatedHours(String(req.estimatedHours));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const total = rows.reduce(
    (sum, r) => sum + (Number(r.unitPrice) || 0) * (Number(r.quantity) || 1),
    0,
  );

  const updateRow = (i: number, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const addRow = () =>
    setRows((prev) => [...prev, { name: "", unitPrice: "", quantity: "1" }]);
  const removeRow = (i: number) =>
    setRows((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev));

  const sendQuote = async () => {
    const items = rows
      .filter((r) => r.name.trim() && Number(r.unitPrice) >= 0)
      .map((r) => ({
        name: r.name.trim(),
        unitPrice: Number(r.unitPrice),
        quantity: Number(r.quantity) || 1,
      }));
    if (items.length === 0) {
      toast.error("Add at least one line item with a name and price.");
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.patch(`/admin/services/requests/${id}/scope`, {
        items,
        scopeNotes: scopeNotes.trim() || undefined,
        pricingBasis,
        estimatedHours: estimatedHours ? Number(estimatedHours) : undefined,
      });
      setRequest(data);
      toast.success("Quote sent to the client.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Could not send the quote.");
    } finally {
      setBusy(false);
    }
  };

  const transition = async (to: ServiceRequestStatus, label: string) => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/admin/services/requests/${id}/status`, {
        status: to,
      });
      setRequest(data);
      toast.success(`${label} — done.`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Could not update the request.");
    } finally {
      setBusy(false);
    }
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
            <Link href="/a/requests" className="card-link" style={{ fontSize: 13 }}>
              ← Back to requests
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
  const email = requesterEmail(request);
  const editable = QUOTE_EDITABLE.includes(request.status);
  const actions = nextActions(request.status);
  const isGuest = !request.user && !request.company;

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/a/requests" className="card-link" style={{ fontSize: 13 }}>
            ← Back to requests
          </Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            Request #{request.requestNumber}
          </h1>
          <p className="page-sub">
            {requesterName(request)} · Submitted {formatDate(request.createdAt)}
            {request.afterHours ? " · After-hours" : ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className={`tag ${REQUEST_TAG[request.status] ?? "tag-neutral"}`}>{s.label}</span>
          {request.afterHours && <span className="tag tag-warn">After-hours</span>}
        </div>
      </div>

      <div className="detail-grid">
        {/* Main column */}
        <div className="req-stack">
          {/* Brief */}
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">The brief</div>
                <div className="card-sub">What the client asked for</div>
              </div>
            </div>
            <div className="req-summary">{request.summary}</div>
            {request.details && <p className="req-details">{request.details}</p>}
          </div>

          {/* Quote builder / read-only quote */}
          {editable ? (
            <div className="card card-lg">
              <div className="card-header">
                <div>
                  <div className="card-title">
                    {request.status === "QUOTED" ? "Revise quote" : "Build quote"}
                  </div>
                  <div className="card-sub">Line items the client will see and approve</div>
                </div>
              </div>

              <div className="req-rows">
                {rows.map((row, i) => (
                  <div key={i} className="req-row">
                    <input
                      className="form-input req-row-name"
                      placeholder="Line item"
                      value={row.name}
                      onChange={(e) => updateRow(i, { name: e.target.value })}
                    />
                    <input
                      className="form-input"
                      type="number"
                      inputMode="numeric"
                      placeholder="Price"
                      value={row.unitPrice}
                      onChange={(e) => updateRow(i, { unitPrice: e.target.value })}
                    />
                    <input
                      className="form-input"
                      type="number"
                      inputMode="numeric"
                      placeholder="Qty"
                      value={row.quantity}
                      onChange={(e) => updateRow(i, { quantity: e.target.value })}
                    />
                    <button
                      type="button"
                      className="req-row-del"
                      onClick={() => removeRow(i)}
                      aria-label="Remove line"
                    >
                      <IconTrash />
                    </button>
                  </div>
                ))}
              </div>

              <button type="button" className="btn btn-ghost btn-sm" onClick={addRow}>
                <IconPlus />
                Add line
              </button>

              <div className="req-grid-2" style={{ marginTop: 20 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Pricing basis</label>
                  <select
                    className="form-select"
                    value={pricingBasis}
                    onChange={(e) => setPricingBasis(e.target.value as ServicePricingType)}
                  >
                    <option value="FIXED">Fixed price</option>
                    <option value="HOURLY">Hourly</option>
                  </select>
                </div>
                {pricingBasis === "HOURLY" && (
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Estimated hours</label>
                    <input
                      className="form-input"
                      type="number"
                      inputMode="decimal"
                      value={estimatedHours}
                      onChange={(e) => setEstimatedHours(e.target.value)}
                    />
                  </div>
                )}
              </div>

              <div className="form-group" style={{ marginTop: 16, marginBottom: 0 }}>
                <label className="form-label">Scope notes (shown to the client)</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: 92 }}
                  placeholder="What's included, assumptions, timeline…"
                  value={scopeNotes}
                  onChange={(e) => setScopeNotes(e.target.value)}
                />
              </div>

              <div className="req-total">
                <span className="req-total-label">Quote total</span>
                <span className="req-total-value">{formatNaira(total)}</span>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-block"
                style={{ marginTop: 16 }}
                onClick={sendQuote}
                disabled={busy}
              >
                {request.status === "QUOTED" ? "Update quote" : "Send quote"}
              </button>
            </div>
          ) : (
            request.items.length > 0 && (
              <div className="card card-lg">
                <div className="card-header">
                  <div>
                    <div className="card-title">Quote</div>
                    <div className="card-sub">Agreed line items</div>
                  </div>
                </div>
                {request.scopeNotes && <p className="req-details" style={{ marginTop: 0, marginBottom: 12 }}>{request.scopeNotes}</p>}
                {request.items.map((it) => (
                  <div className="req-line" key={it.id}>
                    <span>
                      {it.name}
                      {it.quantity > 1 && <span className="req-qty"> × {it.quantity}</span>}
                    </span>
                    <span className="req-amt">{formatNaira(it.lineTotal)}</span>
                  </div>
                ))}
                <div className="req-total">
                  <span className="req-total-label">Total</span>
                  <span className="req-total-value">{formatNaira(request.quotedAmount)}</span>
                </div>
              </div>
            )
          )}

          {/* History */}
          {request.events.length > 0 && (
            <div className="card card-lg">
              <div className="card-header">
                <div>
                  <div className="card-title">History</div>
                  <div className="card-sub">Every status change on this request</div>
                </div>
              </div>
              <ol className="req-timeline">
                {request.events.map((ev) => (
                  <li key={ev.id}>
                    <div className="req-t-label">
                      {STATUS_CONFIG[ev.status]?.label ?? ev.status}
                    </div>
                    <div className="req-t-meta">
                      {formatDateTime(ev.createdAt)}
                      {ev.note ? ` · ${ev.note}` : ""}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="req-stack">
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Requester</div>
                <div className="card-sub">{isGuest ? "Guest lead" : "Account holder"}</div>
              </div>
            </div>
            {[
              ["Name", requesterName(request)],
              ["Email", email ?? "—"],
              ["Phone", request.guestPhone ?? "—"],
              ["Submitted", formatDate(request.createdAt)],
              ["After-hours", request.afterHours ? "Yes" : "No"],
              ...(request.pricingBasis
                ? [["Pricing basis", request.pricingBasis === "HOURLY" ? "Hourly" : "Fixed price"]]
                : []),
              ...(request.estimatedHours != null
                ? [["Estimated hours", String(request.estimatedHours)]]
                : []),
            ].map(([k, v]) => (
              <div className="kv-row" key={k}>
                <span className="k">{k}</span>
                <span className="v">{v}</span>
              </div>
            ))}
          </div>

          {actions.length > 0 && (
            <div className="card card-lg">
              <div className="card-header">
                <div>
                  <div className="card-title">Lifecycle</div>
                  <div className="card-sub">Move this request along</div>
                </div>
              </div>
              <div className="req-actions">
                {actions.map((a) => (
                  <button
                    key={a.to}
                    type="button"
                    className={`btn btn-sm ${a.variant === "destructive" ? "btn-outline-danger" : "btn-primary"}`}
                    disabled={busy}
                    onClick={() => transition(a.to, a.label)}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
