"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Loader } from "@/components/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import {
  ServiceRequest,
  ServicePricingType,
  ServiceRequestStatus,
  STATUS_CONFIG,
  formatNaira,
  formatDate,
  requesterName,
  requesterEmail,
} from "@/lib/ondemand";

type Row = { name: string; unitPrice: string; quantity: string };

const QUOTE_EDITABLE: ServiceRequestStatus[] = ["REQUESTED", "SCOPING", "QUOTED"];

function nextActions(
  status: ServiceRequestStatus,
): { to: ServiceRequestStatus; label: string; variant?: "destructive" | "default" }[] {
  switch (status) {
    case "REQUESTED":
    case "SCOPING":
    case "QUOTED":
      return [{ to: "DECLINED", label: "Decline", variant: "destructive" }];
    case "APPROVED":
      return [{ to: "INVOICED", label: "Mark invoiced" }];
    case "INVOICED":
      return [{ to: "PAID", label: "Mark paid" }];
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
      <div className="flex h-64 items-center justify-center">
        <Loader text="Loading request…" />
      </div>
    );
  }
  if (!request) {
    return (
      <div className="space-y-4">
        <PageHeader back title="Request" />
        <p className="text-muted-foreground">We couldn&apos;t load this request.</p>
      </div>
    );
  }

  const s = STATUS_CONFIG[request.status];
  const email = requesterEmail(request);
  const editable = QUOTE_EDITABLE.includes(request.status);
  const actions = nextActions(request.status);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader back title={`Request #${request.requestNumber}`} />
        <Badge className={cn("border-none", s.className)}>{s.label}</Badge>
      </div>

      {/* Requester + brief */}
      <Card>
        <CardContent className="space-y-3 py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-semibold">{requesterName(request)}</p>
              <p className="text-xs text-muted-foreground">
                {email ?? "—"}
                {request.guestPhone ? ` · ${request.guestPhone}` : ""}
                {!request.user && !request.company ? " · Guest lead" : ""}
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Submitted {formatDate(request.createdAt)}
              {request.afterHours ? " · After-hours" : ""}
            </p>
          </div>
          <div>
            <p className="font-medium">{request.summary}</p>
            {request.details && (
              <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                {request.details}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quote builder / read-only quote */}
      {editable ? (
        <Card>
          <CardContent className="space-y-4 py-5">
            <h3 className="text-sm font-semibold">
              {request.status === "QUOTED" ? "Revise quote" : "Build quote"}
            </h3>

            <div className="space-y-2">
              {rows.map((row, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    placeholder="Line item"
                    value={row.name}
                    onChange={(e) => updateRow(i, { name: e.target.value })}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder="Price"
                    value={row.unitPrice}
                    onChange={(e) => updateRow(i, { unitPrice: e.target.value })}
                    className="w-28"
                  />
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder="Qty"
                    value={row.quantity}
                    onChange={(e) => updateRow(i, { quantity: e.target.value })}
                    className="w-16"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRow(i)}
                    aria-label="Remove line"
                  >
                    <IconTrash className="size-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addRow}>
                <IconPlus className="size-4" />
                Add line
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Pricing basis</Label>
                <Select
                  value={pricingBasis}
                  onValueChange={(v) => setPricingBasis(v as ServicePricingType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FIXED">Fixed price</SelectItem>
                    <SelectItem value="HOURLY">Hourly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {pricingBasis === "HOURLY" && (
                <div className="space-y-1.5">
                  <Label>Estimated hours</Label>
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={estimatedHours}
                    onChange={(e) => setEstimatedHours(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Scope notes (shown to the client)</Label>
              <Textarea
                placeholder="What's included, assumptions, timeline…"
                value={scopeNotes}
                onChange={(e) => setScopeNotes(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex items-center justify-between border-t pt-3">
              <span className="text-sm text-muted-foreground">Quote total</span>
              <span className="text-lg font-semibold tabular-nums">
                {formatNaira(total)}
              </span>
            </div>

            <Button className="w-full" onClick={sendQuote} disabled={busy}>
              {request.status === "QUOTED" ? "Update quote" : "Send quote"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        request.items.length > 0 && (
          <Card>
            <CardContent className="py-5">
              <h3 className="mb-3 text-sm font-semibold text-muted-foreground">Quote</h3>
              <ul className="divide-y">
                {request.items.map((it) => (
                  <li key={it.id} className="flex justify-between gap-3 py-2 text-sm">
                    <span>
                      {it.name}
                      {it.quantity > 1 && (
                        <span className="text-muted-foreground"> × {it.quantity}</span>
                      )}
                    </span>
                    <span className="tabular-nums">{formatNaira(it.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t pt-3 font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatNaira(request.quotedAmount)}</span>
              </div>
            </CardContent>
          </Card>
        )
      )}

      {/* Lifecycle actions */}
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

      {/* History */}
      {request.events.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-muted-foreground">History</h3>
          <ol className="space-y-2 border-l pl-4">
            {request.events.map((ev) => (
              <li key={ev.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-primary" />
                <p className="text-sm font-medium">
                  {STATUS_CONFIG[ev.status]?.label ?? ev.status}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(ev.createdAt)}
                  {ev.note ? ` · ${ev.note}` : ""}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
