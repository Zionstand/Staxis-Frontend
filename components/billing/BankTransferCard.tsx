"use client";

import { useState } from "react";
import { toast } from "sonner";
import { naira } from "@/lib/billing-cycle";
import { paymentErrorMessage } from "@/lib/payment-checkout";
import { downloadProforma, type BankTransfer } from "@/lib/bank-transfer";
import "./bank-transfer.css";

const fmtDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", { dateStyle: "medium" });

/**
 * Everything a client needs to pay a proforma by transfer: the amount, the
 * account, and the narration code staff match the payment against.
 */
export function BankTransferCard({
  transfer,
  onCancel,
}: {
  transfer: BankTransfer;
  onCancel?: () => Promise<void> | void;
}) {
  const [downloading, setDownloading] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error(`Couldn't copy. Please note the ${label.toLowerCase()} down.`);
    }
  };

  const download = async () => {
    setDownloading(true);
    try {
      await downloadProforma(transfer);
    } catch (error: unknown) {
      toast.error(paymentErrorMessage(error, "Couldn't download the invoice."));
    } finally {
      setDownloading(false);
    }
  };

  const cancel = async () => {
    if (!onCancel) return;
    setCancelling(true);
    try {
      await onCancel();
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="bt-card" aria-label="Pay by bank transfer">
      <div className="bt-head">
        <div>
          <p className="bt-eyebrow">Proforma invoice {transfer.code}</p>
          <p className="bt-amount">{naira(transfer.amount)}</p>
          <p className="bt-sub">
            Pay by {fmtDate(transfer.dueAt)}. We&apos;ve also emailed this
            invoice to you.
          </p>
        </div>
      </div>

      {transfer.bank ? (
        <dl className="bt-details">
          <div>
            <dt>Bank</dt>
            <dd>{transfer.bank.bankName}</dd>
          </div>
          <div>
            <dt>Account name</dt>
            <dd>{transfer.bank.accountName}</dd>
          </div>
          <div>
            <dt>Account number</dt>
            <dd>
              <span className="bt-mono">{transfer.bank.accountNumber}</span>
              <button
                type="button"
                className="bt-copy"
                onClick={() =>
                  void copy(transfer.bank!.accountNumber, "Account number")
                }
              >
                Copy
              </button>
            </dd>
          </div>
          <div>
            <dt>Narration</dt>
            <dd>
              <span className="bt-mono">{transfer.code}</span>
              <button
                type="button"
                className="bt-copy"
                onClick={() => void copy(transfer.code, "Narration code")}
              >
                Copy
              </button>
            </dd>
          </div>
        </dl>
      ) : (
        <p className="bt-sub">
          Bank details are on the emailed invoice. Contact support if you
          can&apos;t find it.
        </p>
      )}

      <p className="bt-hint">
        Put <strong>{transfer.code}</strong> in the transfer narration so we can
        match your payment. Your plan starts once we confirm it, usually within
        one working day.
      </p>

      <div className="bt-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => void download()}
          disabled={downloading}
        >
          {downloading ? "Preparing…" : "Download invoice (PDF)"}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => void cancel()}
            disabled={cancelling}
          >
            {cancelling ? "Cancelling…" : "Cancel this invoice"}
          </button>
        )}
      </div>
    </section>
  );
}
