"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import api from "@/lib/api";
import { paymentErrorMessage } from "@/lib/payment-checkout";
import { Loader } from "@/components/Loader";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";

type PaymentRow = {
  id: string;
  reference: string | null;
  amount: number;
  currency: string;
  description: string;
  status: string;
  requiresReview: boolean;
  reviewReason: string | null;
  date: string;
  source: string;
  company: { id: string; name: string } | null;
  contact: { name: string | null; email: string; phone: string | null } | null;
  resolutionReason: string | null;
  resolutionNote: string | null;
  resolvedAt: string | null;
  canRecheck: boolean;
  canResolve: boolean;
  transferCode: string | null;
  canConfirmTransfer: boolean;
};
type Ledger = {
  payments: PaymentRow[];
  total: number;
  page: number;
  limit: number;
};
const statuses = [
  "all",
  "Pending",
  "Paid",
  "Failed",
  "Replaced",
  "Resolved",
  "Hidden",
  "Review",
  "AwaitingTransfer",
  "Cancelled",
  "Expired",
];
const statusLabel = (value: string) =>
  value === "all"
    ? "All statuses"
    : value === "AwaitingTransfer"
      ? "Awaiting transfer"
      : value;
const money = (amount: number, currency: string) =>
  `${currency === "NGN" ? "₦" : `${currency} `}${(amount ?? 0).toLocaleString("en-NG")}`;
const dateLabel = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function PaymentsPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<string | null>(null);
  const [resolveTarget, setResolveTarget] = useState<PaymentRow | null>(null);
  const [reason, setReason] = useState("CUSTOMER_DECLINED");
  const [note, setNote] = useState("");
  const [loadError, setLoadError] = useState(false);
  // Bank transfer confirmation: the amount that actually reached the account.
  const [transferTarget, setTransferTarget] = useState<PaymentRow | null>(
    null,
  );
  const [transferMode, setTransferMode] = useState<"confirm" | "cancel">(
    "confirm",
  );
  const [received, setReceived] = useState("");
  const [transferNote, setTransferNote] = useState("");
  const requestSequence = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput.trim() !== search) {
        setLoading(true);
        setSearch(searchInput.trim());
        setPage(1);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput, search]);

  const load = useCallback(() => {
    if (!allowed) return;
    const sequence = ++requestSequence.current;
    api
      .get<Ledger>("/payment/admin/payments", {
        params: { status, search, page, limit: 25 },
      })
      .then((response) => {
        if (requestSequence.current === sequence) {
          setLedger(response.data);
          setLoadError(false);
        }
      })
      .catch((error) => {
        if (requestSequence.current === sequence) {
          setLoadError(true);
          toast.error(
            error?.response?.data?.message ?? "Could not load payments.",
          );
        }
      })
      .finally(() => {
        if (requestSequence.current === sequence) setLoading(false);
      });
  }, [allowed, status, search, page]);
  useEffect(() => {
    load();
    return () => {
      requestSequence.current += 1;
    };
  }, [load]);

  const recheck = async (row: PaymentRow) => {
    if (!row.reference || !row.canRecheck) return;
    setWorking(row.reference);
    try {
      const { data } = await api.post(
        `/payment/admin/payments/${encodeURIComponent(row.reference)}/recheck`,
      );
      toast.success(data.message ?? "Provider verification completed.");
      load();
    } catch (error: unknown) {
      toast.error(paymentErrorMessage(error, "Could not recheck payment."));
    } finally {
      setWorking(null);
    }
  };

  const openTransfer = (row: PaymentRow, mode: "confirm" | "cancel") => {
    setTransferMode(mode);
    setReceived(mode === "confirm" ? String(row.amount) : "");
    setTransferNote("");
    setTransferTarget(row);
  };

  const submitTransfer = async () => {
    const row = transferTarget;
    if (!row?.reference || !transferNote.trim()) return;
    const amountReceived = Number(received);
    if (
      transferMode === "confirm" &&
      (!Number.isFinite(amountReceived) || amountReceived <= 0)
    ) {
      toast.error("Enter the amount that reached the account.");
      return;
    }
    setWorking(row.reference);
    try {
      const path = encodeURIComponent(row.reference);
      if (transferMode === "confirm") {
        const { data } = await api.post<{
          requiresReview?: boolean;
          message?: string;
        }>(`/payment/admin/payments/${path}/confirm-transfer`, {
          amountReceived,
          note: transferNote.trim(),
        });
        if (data?.requiresReview) {
          toast.warning(
            data.message ?? "Recorded, but it needs a review before it applies.",
          );
        } else {
          toast.success("Transfer confirmed. The subscription is active.");
        }
      } else {
        await api.post(`/payment/admin/payments/${path}/cancel-transfer`, {
          note: transferNote.trim(),
        });
        toast.success("Invoice cancelled.");
      }
      setTransferTarget(null);
      load();
    } catch (error: unknown) {
      toast.error(
        paymentErrorMessage(
          error,
          transferMode === "confirm"
            ? "Could not confirm this transfer."
            : "Could not cancel this invoice.",
        ),
      );
    } finally {
      setWorking(null);
    }
  };

  const resolve = async () => {
    const row = resolveTarget;
    if (!row?.reference || !row.canResolve || !note.trim()) return;
    setWorking(row.reference);
    try {
      const { data } = await api.patch(
        `/payment/admin/payments/${encodeURIComponent(row.reference)}/resolve`,
        { reason, note: note.trim() },
      );
      toast.success(data.message ?? "Payment attempt resolved.");
      setResolveTarget(null);
      setNote("");
      load();
    } catch (error: unknown) {
      toast.error(paymentErrorMessage(error, "Could not resolve payment."));
    } finally {
      setWorking(null);
    }
  };

  if (!allowed) return null;
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-sub">
            Search every payment attempt and reconcile provider status.
          </p>
        </div>
      </div>
      <div className="table-wrap">
        <div className="table-toolbar" style={{ gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Payment ledger</div>
            <div
              style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}
            >
              {ledger?.total ?? 0} records
            </div>
          </div>
          <div className="filters">
            <input
              aria-label="Search payments"
              className="filter-select"
              placeholder="Search reference, customer, company"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <select
              aria-label="Filter payment status"
              className="filter-select"
              value={status}
              onChange={(e) => {
                setLoading(true);
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {statusLabel(value)}
                </option>
              ))}
            </select>
          </div>
        </div>
        {loadError && (
          <div className="info-line" style={{ margin: 12 }}>
            Could not load this payment view.{" "}
            <button className="btn btn-ghost btn-sm" onClick={load}>
              Retry
            </button>
          </div>
        )}
        {loading && !ledger ? (
          <div style={{ padding: 28 }}>
            <Loader text="Loading payments…" />
          </div>
        ) : !loadError && !ledger?.payments.length ? (
          <div className="empty">
            <div className="empty-title">No payments found.</div>
          </div>
        ) : (
          !loadError && (
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead>
                  <tr>
                    <th>Payment</th>
                    <th>Customer / company</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger?.payments.map((row) => (
                    <tr key={`${row.source}-${row.id}`}>
                      <td>
                        <div className="td-primary">
                          {row.description || row.source}
                        </div>
                        <div className="td-sub">
                          {row.reference ?? "No provider reference"} ·{" "}
                          {row.source}
                        </div>
                        {row.transferCode && (
                          <div className="td-sub">
                            Bank transfer · narration{" "}
                            <span className="td-mono">{row.transferCode}</span>
                          </div>
                        )}
                        {row.requiresReview && (
                          <div className="td-sub">
                            Review: {row.reviewReason ?? "Needs review"}
                          </div>
                        )}
                        {row.resolvedAt && (
                          <div className="td-sub">
                            Resolved {dateLabel(row.resolvedAt)} ·{" "}
                            {row.resolutionReason}
                            {row.resolutionNote
                              ? ` · ${row.resolutionNote}`
                              : ""}
                          </div>
                        )}
                      </td>
                      <td>
                        {row.contact ? (
                          <>
                            <div className="td-primary">
                              {row.contact.name || row.contact.email}
                            </div>
                            <div className="td-sub">
                              <a
                                href={`mailto:${encodeURIComponent(row.contact.email)}`}
                              >
                                {row.contact.email}
                              </a>
                              {row.contact.phone ? (
                                <>
                                  {" "}
                                  ·{" "}
                                  <a
                                    href={`tel:${encodeURIComponent(row.contact.phone)}`}
                                  >
                                    {row.contact.phone}
                                  </a>
                                </>
                              ) : null}
                            </div>
                          </>
                        ) : (
                          <div className="td-sub">No contact details</div>
                        )}
                        {row.company && (
                          <Link
                            className="td-sub"
                            href={`/a/subscribers/${row.company.id}`}
                          >
                            {row.company.name}
                          </Link>
                        )}
                      </td>
                      <td className="td-mono">{dateLabel(row.date)}</td>
                      <td className="td-mono">
                        {money(row.amount, row.currency)}
                      </td>
                      <td>
                        <span
                          className={`tag ${row.status === "Paid" ? "tag-success" : row.status === "Pending" || row.status === "Review" || row.status === "AwaitingTransfer" ? "tag-warn" : row.status === "Failed" ? "tag-danger" : "tag-neutral"}`}
                        >
                          {statusLabel(row.status)}
                        </span>
                      </td>
                      <td>
                        <div
                          style={{ display: "flex", gap: 6, flexWrap: "wrap" }}
                        >
                          {row.canRecheck && (
                            <button
                              className="btn btn-ghost btn-sm"
                              disabled={working === row.reference}
                              onClick={() => void recheck(row)}
                            >
                              {working === row.reference
                                ? "Checking…"
                                : "Recheck"}
                            </button>
                          )}
                          {row.canConfirmTransfer && (
                            <>
                              <button
                                className="btn btn-primary btn-sm"
                                disabled={working === row.reference}
                                onClick={() => openTransfer(row, "confirm")}
                              >
                                Confirm transfer
                              </button>
                              <button
                                className="btn btn-ghost btn-sm"
                                disabled={working === row.reference}
                                onClick={() => openTransfer(row, "cancel")}
                              >
                                Cancel invoice
                              </button>
                            </>
                          )}
                          {row.canResolve && (
                            <button
                              className="btn btn-ghost btn-sm"
                              disabled={working === row.reference}
                              onClick={() => setResolveTarget(row)}
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
        <div
          className="table-toolbar"
          style={{ justifyContent: "space-between" }}
        >
          <span className="td-sub">
            Page {ledger?.page ?? page} of{" "}
            {Math.max(
              1,
              Math.ceil((ledger?.total ?? 0) / (ledger?.limit ?? 25)),
            )}
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              className="btn btn-ghost btn-sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <button
              className="btn btn-ghost btn-sm"
              disabled={
                !ledger || page * ledger.limit >= ledger.total || loading
              }
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
      {transferTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="transfer-title"
          className="modal-backdrop open"
        >
          <div className="modal">
            <div className="modal-header">
              <h2 id="transfer-title" className="modal-title">
                {transferMode === "confirm"
                  ? "Confirm bank transfer"
                  : "Cancel proforma invoice"}
              </h2>
            </div>
            <div className="modal-body">
              <p className="td-sub" style={{ marginBottom: 16 }}>
                {transferTarget.company?.name ?? transferTarget.contact?.email}{" "}
                · narration{" "}
                <span className="td-mono">{transferTarget.transferCode}</span>{" "}
                · invoice total{" "}
                {money(transferTarget.amount, transferTarget.currency)}
              </p>
              {transferMode === "confirm" && (
                <div className="form-group">
                  <label className="form-label" htmlFor="transfer-received">
                    Amount received (₦) <span className="req">*</span>
                  </label>
                  <input
                    id="transfer-received"
                    className="form-input"
                    inputMode="decimal"
                    value={received}
                    onChange={(e) => setReceived(e.target.value)}
                  />
                </div>
              )}
              <div className="form-group">
                <label className="form-label" htmlFor="transfer-note">
                  Admin note <span className="req">*</span>
                </label>
                <textarea
                  id="transfer-note"
                  className="form-input"
                  maxLength={1000}
                  placeholder={
                    transferMode === "confirm"
                      ? "e.g. Seen on GTB statement 21 Dec, sender Grace Academy"
                      : "Why this invoice is being cancelled"
                  }
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                />
              </div>
              <p className="td-sub">
                {transferMode === "confirm"
                  ? "Only confirm money you can see in the account. The amount must match the invoice exactly; a part payment is refused. This activates the subscription and emails the client a receipt."
                  : "The client can request a new invoice afterwards. No message is sent."}
              </p>
            </div>
            <div className="modal-foot">
              <button
                className="btn btn-ghost"
                onClick={() => setTransferTarget(null)}
              >
                Back
              </button>
              <button
                className="btn btn-primary"
                disabled={!transferNote.trim() || !!working}
                onClick={() => void submitTransfer()}
              >
                {transferMode === "confirm"
                  ? "Confirm and activate"
                  : "Cancel invoice"}
              </button>
            </div>
          </div>
        </div>
      )}
      {resolveTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resolve-title"
          className="modal-backdrop open"
        >
          <div className="modal">
            <h2 id="resolve-title">Resolve payment attempt</h2>
            <p>
              {resolveTarget.description} · {resolveTarget.reference}
            </p>
            <label>
              Reason
              <select
                className="form-input"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="CUSTOMER_DECLINED">Customer declined</option>
                <option value="CUSTOMER_MISTAKE">Customer mistake</option>
                <option value="FAILED">Failed</option>
              </select>
            </label>
            <label>
              Admin note
              <textarea
                className="form-input"
                maxLength={1000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}
            >
              <button
                className="btn btn-ghost"
                onClick={() => setResolveTarget(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                disabled={!note.trim() || !!working}
                onClick={() => void resolve()}
              >
                Resolve attempt
              </button>
            </div>
            <p className="td-sub">
              This closes the current attempt. A later successful provider
              payment can still be reconciled. No customer message is sent.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
