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
  ServiceRequest,
  STATUS_CONFIG,
  formatNaira,
  formatDate,
} from "@/lib/ondemand";

export default function ServiceRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);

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
  const hasQuote = request.items.length > 0 && request.quotedAmount != null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader back title={`Request #${request.requestNumber}`} />
        <Badge className={cn("border-none", s.className)}>{s.label}</Badge>
      </div>

      {/* Summary */}
      <Card>
        <CardContent className="space-y-3 py-5">
          <div>
            <h2 className="font-semibold">{request.summary}</h2>
            <p className="text-xs text-muted-foreground">
              Submitted {formatDate(request.createdAt)}
              {request.afterHours ? " · After-hours" : ""}
            </p>
          </div>
          {request.details && (
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {request.details}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Quote */}
      {hasQuote && (
        <Card>
          <CardContent className="py-5">
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
              Quote
            </h3>
            {request.scopeNotes && (
              <p className="mb-3 whitespace-pre-wrap text-sm">{request.scopeNotes}</p>
            )}
            <ul className="divide-y">
              {request.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-2 text-sm"
                >
                  <span className="min-w-0 flex-1">
                    {item.name}
                    {item.quantity > 1 && (
                      <span className="text-muted-foreground"> × {item.quantity}</span>
                    )}
                  </span>
                  <span className="tabular-nums">{formatNaira(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t pt-3 font-semibold">
              <span>Total</span>
              <span className="tabular-nums">
                {formatNaira(request.quotedAmount)}
              </span>
            </div>

            {request.status === "QUOTED" && (
              <Button
                className="mt-4 w-full"
                onClick={approve}
                disabled={approving}
              >
                {approving ? "Approving…" : "Approve quote"}
              </Button>
            )}
            {request.status === "APPROVED" && (
              <p className="mt-4 rounded-md bg-muted p-3 text-sm text-muted-foreground">
                Quote approved — your invoice is on the way. You&apos;ll be able to
                pay it here.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {!hasQuote && request.status === "REQUESTED" && (
        <p className="rounded-md bg-muted p-4 text-sm text-muted-foreground">
          Thanks — we&apos;ve received your request and will confirm the scope and
          send a quote shortly.
        </p>
      )}

      {/* Timeline */}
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
