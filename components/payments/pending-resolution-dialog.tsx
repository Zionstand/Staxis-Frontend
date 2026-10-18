"use client";

import { useState } from "react";
import api from "@/lib/api";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const PAYMENT_RESOLUTION_LABELS = {
  CUSTOMER_DECLINED: "Customer declined",
  CUSTOMER_MISTAKE: "Customer mistake",
  FAILED: "Failed checkout",
} as const;
export type PaymentResolutionReason = keyof typeof PAYMENT_RESOLUTION_LABELS;
export interface PaymentAuditTransaction {
  id: string; amount: number; description: string; status: string;
  date: string; paystackRef: string | null; type: string;
  resolutionReason?: PaymentResolutionReason | null;
  resolutionNote?: string | null;
  resolvedAt?: string | null;
  resolvedBy?: { id: string; firstName: string; lastName: string } | null;
  requiresReview?: boolean;
  reviewReason?: string | null;
  reviewedAgainstReference?: string | null;
  reviewDetectedAt?: string | null;
}

export function PendingResolutionDialog({ transaction, onClose, onResolved }: {
  transaction: PaymentAuditTransaction;
  onClose: () => void;
  onResolved: (transaction: PaymentAuditTransaction) => void;
}) {
  const [reason, setReason] = useState<PaymentResolutionReason>("CUSTOMER_DECLINED");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resolve = async () => {
    if (!transaction.paystackRef || !note.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      const response = await api.patch<PaymentAuditTransaction>(`/payment/admin/pending/${encodeURIComponent(transaction.paystackRef)}/resolve`, { reason, note: note.trim() });
      onResolved(response.data);
    } catch (failure) {
      const response = (failure as { response?: { status?: number; data?: { message?: unknown } } }).response;
      setError(response?.status === 409
        ? "This payment changed while you were reviewing it. Close this dialog and refresh the subscriber before trying again."
        : response?.status && response.status < 500 && typeof response.data?.message === "string"
          ? response.data.message
          : "Could not resolve this payment. Please try again later.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !saving) onClose(); }}>
      <DialogContent className="staxis-app" showCloseButton={!saving}
        style={{ background: "#FAF7F1", color: "#0A0A0F", minHeight: 0, maxHeight: "85vh", overflowY: "auto" }}>
        <DialogHeader>
          <DialogTitle style={{ fontSize: 24 }}>Resolve pending payment</DialogTitle>
          <DialogDescription>This closes the pending entry in active history. The reference and your note remain in the audit view. It does not cancel a Paystack transaction, issue a refund, or mark the payment as paid.</DialogDescription>
        </DialogHeader>
        <form onSubmit={(event) => { event.preventDefault(); void resolve(); }}>
          <div className="form-group"><label className="form-label">Payment reference</label><div className="td-mono" style={{ overflowWrap: "anywhere" }}>{transaction.paystackRef}</div></div>
          <div className="form-group">
            <label className="form-label" htmlFor="payment-resolution-reason">Reason</label>
            <select id="payment-resolution-reason" className="form-select" value={reason} disabled={saving}
              onChange={(event) => setReason(event.target.value as PaymentResolutionReason)}>
              {Object.entries(PAYMENT_RESOLUTION_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="payment-resolution-note">Resolution note</label>
            <textarea id="payment-resolution-note" className="form-input" value={note} disabled={saving} required maxLength={1000} rows={4}
              placeholder="Explain what happened and how you confirmed it."
              onChange={(event) => setNote(event.target.value)} style={{ width: "100%", resize: "vertical" }} />
            <div className="form-hint">Required · {note.length}/1000 characters. A later verified payment can still be reconciled.</div>
          </div>
          {error && <p role="alert" style={{ color: "#B01E28", margin: "12px 0" }}>{error}</p>}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}>
            <button className="btn btn-ghost" type="button" disabled={saving} onClick={onClose}>Keep pending</button>
            <button className="btn btn-primary" type="submit" disabled={saving || !note.trim()}>{saving ? "Resolving…" : "Resolve payment"}</button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
