"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import {
  paymentErrorMessage,
  readPaymentReference,
  WELCOME_FLAG,
} from "@/lib/payment-checkout";
import { BankTransferCard } from "@/components/billing/BankTransferCard";
import {
  transactionStatusLabel,
  type BankTransfer,
} from "@/lib/bank-transfer";
import "./billing.css";

// Data contract reused from GET /user/dashboard (same shape the dashboard uses).
interface Transaction {
  id: string;
  amount: number;
  description: string;
  status: string;
  date: string;
  type: string;
}
interface ApiPlan {
  id: string;
  name: string;
  price: number;
  features: string[];
}
interface Company {
  name: string;
  plans: ApiPlan[];
  amount: number;
  bundleDiscount: number;
  status: string;
  nextBilling: string | null;
  subscriptionType: string;
  paymentVerified: boolean;
}
interface DashboardData {
  company: Company | null;
  transactions: Transaction[];
}
interface RenewalAgreement {
  id: string;
  status: string;
  isCurrent?: boolean;
  autoRenew: boolean;
  cancellationPending: boolean;
  paidThrough: string | null;
  nextPaymentAt: string | null;
  description: string;
  canCancel: boolean;
}

const naira = (n: number) => `₦${(n ?? 0).toLocaleString()}`;
function fmtDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
const CYCLE_LABEL: Record<string, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  annually: "Annually",
};

export default function BillingPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [billingError, setBillingError] = useState(false);
  // Shown once, after the first payment made from onboarding.
  const [welcome, setWelcome] = useState(false);
  const [agreements, setAgreements] = useState<RenewalAgreement[]>([]);
  const [renewalError, setRenewalError] = useState(false);
  const [renewalLoading, setRenewalLoading] = useState(true);
  const [canceling, setCanceling] = useState<string | null>(null);
  const handledReference = useRef<string | null>(null);
  const dashboardRequest = useRef(0);
  const renewalRequest = useRef(0);
  // Proforma invoices waiting for a bank transfer.
  const [transfers, setTransfers] = useState<BankTransfer[]>([]);

  const loadTransfers = useCallback(async () => {
    try {
      const { data: result } = await api.get<{ transfers: BankTransfer[] }>(
        "/payment/transfer",
      );
      setTransfers(result?.transfers ?? []);
    } catch {
      // Not critical: card billing still works without this list.
    }
  }, []);

  const cancelTransfer = async (transfer: BankTransfer) => {
    if (
      !window.confirm(
        `Cancel invoice ${transfer.code}? Don't cancel if you've already paid it.`,
      )
    )
      return;
    try {
      await api.post(
        `/payment/transfer/${encodeURIComponent(transfer.reference)}/cancel`,
      );
      toast.success("Invoice cancelled.");
      await loadTransfers();
    } catch (error: unknown) {
      toast.error(paymentErrorMessage(error, "Couldn't cancel this invoice."));
    }
  };

  const loadDashboard = useCallback(async () => {
    const request = ++dashboardRequest.current;
    try {
      const response = await api.get<DashboardData>("/user/dashboard");
      if (request !== dashboardRequest.current) return;
      setData(response.data);
      setBillingError(false);
    } catch {
      if (request === dashboardRequest.current) setBillingError(true);
    } finally {
      if (request === dashboardRequest.current) setLoading(false);
    }
  }, []);

  const loadRenewal = useCallback(async () => {
    const request = ++renewalRequest.current;
    try {
      const { data: renewal } = await api.get<{
        agreements: RenewalAgreement[];
      }>("/payment/renewal");
      if (request !== renewalRequest.current) return;
      setAgreements(renewal.agreements);
      setRenewalError(false);
    } catch {
      if (request === renewalRequest.current) setRenewalError(true);
    } finally {
      if (request === renewalRequest.current) setRenewalLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDashboard();
      void loadRenewal();
      void loadTransfers();
    }, 0);
    const dashboardCounter = dashboardRequest;
    const renewalCounter = renewalRequest;
    return () => {
      window.clearTimeout(timer);
      dashboardCounter.current++;
      renewalCounter.current++;
    };
  }, [loadDashboard, loadRenewal, loadTransfers]);

  useEffect(() => {
    const reference = readPaymentReference(
      new URLSearchParams(window.location.search),
    );
    if (!reference || handledReference.current === reference) return;
    handledReference.current = reference;
    api
      .post<{ requiresReview?: boolean; message?: string }>(
        "/payment/reconcile",
        { reference },
      )
      .then(async ({ data: result }) => {
        if (result.requiresReview)
          toast.info(
            result.message ??
              "Payment received for review. Your current subscription is unchanged.",
          );
        else {
          toast.success("Payment status confirmed.");
          try {
            if (sessionStorage.getItem(WELCOME_FLAG)) {
              sessionStorage.removeItem(WELCOME_FLAG);
              setWelcome(true);
            }
          } catch {
            // storage blocked: the toast still confirms the payment
          }
        }
        await Promise.all([loadDashboard(), loadRenewal()]);
      })
      .catch((error) =>
        toast.error(
          paymentErrorMessage(
            error,
            "Payment is not confirmed yet. Check your billing history or contact Support.",
          ),
        ),
      );
  }, [loadDashboard, loadRenewal]);

  const stopRenewal = async (agreement: RenewalAgreement) => {
    if (
      !window.confirm(
        `Stop automatic renewal for ${agreement.description}? Paid access continues through ${fmtDate(agreement.paidThrough)}. We will show the final status after the provider confirms the change.`,
      )
    )
      return;
    setCanceling(agreement.id);
    try {
      const { data } = await api.post<RenewalAgreement>(
        `/payment/renewal/${encodeURIComponent(agreement.id)}/cancel`,
      );
      loadRenewal();
      if (data.cancellationPending)
        toast.info(
          "Your request is processing. Automatic renewal has not been confirmed as stopped yet.",
        );
      else if (!data.autoRenew)
        toast.success(
          `Automatic renewal is off. Your paid access continues through ${fmtDate(data.paidThrough)}.`,
        );
      else
        toast.error(
          "Automatic renewal is still active. Contact Support if this continues.",
        );
    } catch (error: unknown) {
      toast.error(
        paymentErrorMessage(error, "Could not stop automatic renewal."),
      );
    } finally {
      setCanceling(null);
    }
  };

  if (loading) {
    return (
      <div
        style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}
      >
        <Loader text="Loading billing..." />
      </div>
    );
  }

  const company = data?.company ?? null;
  const plans = company?.plans ?? [];
  const planLabel = plans.map((p) => p.name).join(" + ") || "No active plan";
  const amount = company?.amount ?? 0;
  const bundleDiscount = company?.bundleDiscount ?? 0;
  const status = company?.status ?? "ACTIVE";
  const isPastDue = status === "PAST_DUE";
  const cycle =
    CYCLE_LABEL[company?.subscriptionType ?? "monthly"] ?? "Monthly";
  const transactions = data?.transactions ?? [];
  const currentRenewal = agreements.find((agreement) => agreement.isCurrent);
  const renewalLabel = renewalError
    ? "Unavailable"
    : renewalLoading
      ? "Checking…"
      : currentRenewal?.cancellationPending
        ? `Stop request pending · paid through ${fmtDate(currentRenewal.paidThrough)}`
        : currentRenewal?.autoRenew
          ? fmtDate(currentRenewal.nextPaymentAt)
          : currentRenewal
            ? `Paid through ${fmtDate(currentRenewal.paidThrough)}`
            : "No automatic renewal";

  return (
    <>
      {welcome && (
        <div className="card card-lg welcome-card" role="status">
          <div className="card-header">
            <div>
              <div className="card-title">
                Payment received. Welcome to STAXIS.
              </div>
              <div className="card-sub">
                Here is what happens next.
              </div>
            </div>
          </div>
          <ol className="welcome-steps">
            <li>
              <strong>Within one working day</strong>, your account manager
              contacts you to introduce themselves and book a short setup call.
            </li>
            <li>
              <strong>Have these ready:</strong> the login for where your
              domain is registered, your hosting or email provider login, and
              the name of whoever looks after IT today, if anyone.
            </li>
            <li>
              <strong>We start monitoring</strong> your website as soon as setup
              is done, and you&apos;ll see it on your dashboard.
            </li>
          </ol>
          <div className="welcome-actions">
            <Link href="/dashboard" className="btn btn-primary btn-sm">
              Go to dashboard
            </Link>
            <Link href="/support" className="btn btn-ghost btn-sm">
              Message us
            </Link>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setWelcome(false)}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Billing</h1>
          <p className="page-sub">
            Manage your subscription, invoices, and payments
          </p>
        </div>
      </div>

      {transfers.length > 0 && (
        <div className="card card-lg" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <div>
              <div className="card-title">Awaiting your bank transfer</div>
              <div className="card-sub">
                Your plan starts once we confirm the payment
              </div>
            </div>
          </div>
          {transfers.map((transfer) => (
            <BankTransferCard
              key={transfer.reference}
              transfer={transfer}
              onCancel={() => cancelTransfer(transfer)}
            />
          ))}
        </div>
      )}

      {billingError && (
        <div className="card card-lg" role="alert">
          <p>Could not load your billing details.</p>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => void loadDashboard()}
          >
            Retry
          </button>
        </div>
      )}

      {!company && !billingError ? (
        <div className="card card-lg">
          <div className="empty">
            <svg className="empty-icon" viewBox="0 0 48 48" fill="none">
              <rect
                x="8"
                y="12"
                width="32"
                height="24"
                rx="3"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M8 20h32M14 28h8"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <div className="empty-title">No active subscription.</div>
            <Link
              href="/billing/renew"
              className="btn btn-primary btn-sm"
              style={{ marginTop: 12 }}
            >
              Choose a plan →
            </Link>
          </div>
        </div>
      ) : company ? (
        <>
          {/* Amount hero */}
          <div className="pay-hero">
            <div>
              <div className="amount-label">
                {isPastDue
                  ? "Payment due now"
                  : currentRenewal?.autoRenew &&
                      !currentRenewal.cancellationPending
                    ? "Next payment"
                    : "Current period"}
              </div>
              <div className="amount">
                {naira(amount)}
                <span className="u">
                  /
                  {company.subscriptionType === "annually"
                    ? "yr"
                    : company.subscriptionType === "quarterly"
                      ? "qtr"
                      : "mo"}
                </span>
              </div>
              <div className="amount-sub">
                {planLabel}
                {isPastDue
                  ? " · overdue"
                  : currentRenewal?.autoRenew &&
                      !currentRenewal.cancellationPending
                    ? ` · renews ${fmtDate(currentRenewal.nextPaymentAt)}`
                    : currentRenewal
                      ? ` · access through ${fmtDate(currentRenewal.paidThrough)}`
                      : renewalError
                        ? " · renewal status unavailable"
                        : ""}
              </div>
              <div className="amount-details">
                <div>
                  Renewal status<b>{renewalLabel}</b>
                </div>
                <div>
                  Bundle savings
                  <b>
                    {bundleDiscount > 0
                      ? `${naira(bundleDiscount)} applied`
                      : "—"}
                  </b>
                </div>
              </div>
            </div>

            <div className="pay-panel">
              <h4>
                {isPastDue ? "Settle your balance" : "Renew or change plan"}
              </h4>
              <p>
                Payments are processed securely by Paystack. Your invoice is
                emailed on payment.
              </p>
              <Link
                href="/billing/renew"
                className={`btn ${isPastDue ? "btn-danger" : "btn-primary"} btn-lg btn-block`}
              >
                {isPastDue
                  ? `Pay ${naira(amount)} now →`
                  : "Renew subscription →"}
              </Link>
              <div className="pay-secure">🔒 Secured by Paystack</div>
            </div>
          </div>

          {/* Subscription summary + manage */}
          <div className="grid-2">
            <div className="card card-lg">
              <div className="card-header">
                <div>
                  <div className="card-title">Subscription summary</div>
                  <div className="card-sub">Current plan and next renewal</div>
                </div>
              </div>
              <div
                style={{
                  padding: 16,
                  background: "var(--bone-2)",
                  borderRadius: "var(--r-sm)",
                }}
              >
                {[
                  ["Current plan", planLabel],
                  ["Billing cycle", cycle],
                  ["Next renewal", fmtDate(company.nextBilling)],
                  ["Status", status],
                ].map(([k, v], i, arr) => (
                  <div
                    key={k}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: i < arr.length - 1 ? 8 : 0,
                    }}
                  >
                    <span style={{ fontSize: 13, color: "var(--text-2)" }}>
                      {k}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginTop: 8,
                    paddingTop: 8,
                    borderTop: "1px solid var(--line)",
                  }}
                >
                  <span style={{ fontSize: 13, color: "var(--text-2)" }}>
                    Monthly amount
                  </span>
                  <span
                    className="td-mono"
                    style={{ fontSize: 14, fontWeight: 600 }}
                  >
                    {naira(amount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="card card-lg">
              <div className="card-header">
                <div>
                  <div className="card-title">Manage plan</div>
                  <div className="card-sub">Change, upgrade, or get help</div>
                </div>
              </div>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
                <Link href="/billing/renew" className="btn btn-ghost">
                  Change or renew plan
                </Link>
                <Link href="/contact" className="btn btn-ghost">
                  Contact us about billing
                </Link>
                <Link href="/support" className="btn btn-ghost">
                  Request cancellation
                </Link>
              </div>
              {renewalError ? (
                <div className="info-line" style={{ marginTop: 12 }}>
                  Could not load renewal status.{" "}
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={loadRenewal}
                    disabled={renewalLoading}
                  >
                    {renewalLoading ? "Loading…" : "Retry"}
                  </button>
                </div>
              ) : (
                agreements.map((agreement) => (
                  <div
                    key={agreement.id}
                    className="info-line"
                    style={{ marginTop: 12 }}
                  >
                    <div>
                      {agreement.description}:{" "}
                      {agreement.cancellationPending
                        ? "Stop request processing; provider confirmation is pending."
                        : agreement.status === "PENDING"
                          ? "Checkout is awaiting payment. Automatic renewal starts only after payment."
                          : agreement.autoRenew
                            ? `Renews automatically${agreement.nextPaymentAt ? ` on ${fmtDate(agreement.nextPaymentAt)}` : ""}.`
                            : `Automatic renewal is off. Paid access continues through ${fmtDate(agreement.paidThrough)}.`}
                    </div>
                    {agreement.canCancel &&
                      agreement.autoRenew &&
                      !agreement.cancellationPending && (
                        <button
                          className="btn btn-ghost btn-sm"
                          disabled={canceling === agreement.id}
                          onClick={() => void stopRenewal(agreement)}
                        >
                          {canceling === agreement.id
                            ? "Processing…"
                            : "Stop automatic renewal"}
                        </button>
                      )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Invoice history */}
          <div className="table-wrap" style={{ marginTop: 24 }}>
            <div className="table-toolbar">
              <div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>
                  Invoice history
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    color: "var(--text-2)",
                    marginTop: 2,
                  }}
                >
                  Every invoice, receipt, and refund
                </div>
              </div>
            </div>
            {transactions.length === 0 ? (
              <div className="empty">
                <div className="empty-title">No invoices yet.</div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <div className="td-primary">
                          {t.description || "Invoice"}
                        </div>
                        <div className="td-sub">{t.type}</div>
                      </td>
                      <td className="td-mono">{fmtDate(t.date)}</td>
                      <td className="td-mono">{naira(t.amount)}</td>
                      <td>
                        <span
                          className={`tag ${["SUCCESS", "PAID", "COMPLETED"].includes(t.status.toUpperCase()) ? "tag-success" : ["PENDING", "AWAITINGTRANSFER"].includes(t.status.toUpperCase()) ? "tag-warn" : ["REPLACED", "HIDDEN", "RESOLVED", "CANCELLED"].includes(t.status.toUpperCase()) ? "tag-neutral" : "tag-danger"}`}
                        >
                          {transactionStatusLabel(t.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      ) : null}
    </>
  );
}
