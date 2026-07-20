"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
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

const naira = (n: number) => `₦${(n ?? 0).toLocaleString()}`;
function fmtDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
const CYCLE_LABEL: Record<string, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  annually: "Annually",
};

export default function BillingPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/user/dashboard")
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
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
  const cycle = CYCLE_LABEL[company?.subscriptionType ?? "monthly"] ?? "Monthly";
  const transactions = data?.transactions ?? [];

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Billing</h1>
          <p className="page-sub">Manage your subscription, invoices, and payments</p>
        </div>
      </div>

      {!company ? (
        <div className="card card-lg">
          <div className="empty">
            <svg className="empty-icon" viewBox="0 0 48 48" fill="none"><rect x="8" y="12" width="32" height="24" rx="3" stroke="currentColor" strokeWidth="1.8" /><path d="M8 20h32M14 28h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            <div className="empty-title">No active subscription.</div>
            <Link href="/billing/renew" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>
              Choose a plan →
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Amount hero */}
          <div className="pay-hero">
            <div>
              <div className="amount-label">{isPastDue ? "Payment due now" : "Next payment"}</div>
              <div className="amount">
                {naira(amount)}
                <span className="u">/{company.subscriptionType === "annually" ? "yr" : company.subscriptionType === "quarterly" ? "qtr" : "mo"}</span>
              </div>
              <div className="amount-sub">
                {planLabel}
                {isPastDue ? " · overdue" : company.nextBilling ? ` · renews ${fmtDate(company.nextBilling)}` : ""}
              </div>
              <div className="amount-details">
                <div>Next renewal<b>{fmtDate(company.nextBilling)}</b></div>
                <div>Bundle savings<b>{bundleDiscount > 0 ? `${naira(bundleDiscount)} applied` : "—"}</b></div>
              </div>
            </div>

            <div className="pay-panel">
              <h4>{isPastDue ? "Settle your balance" : "Renew or change plan"}</h4>
              <p>
                Payments are processed securely by Paystack. Your invoice is emailed
                on payment.
              </p>
              <Link
                href="/billing/renew"
                className={`btn ${isPastDue ? "btn-danger" : "btn-primary"} btn-lg btn-block`}
              >
                {isPastDue ? `Pay ${naira(amount)} now →` : "Renew subscription →"}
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
              <div style={{ padding: 16, background: "var(--bone-2)", borderRadius: "var(--r-sm)" }}>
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
                    <span style={{ fontSize: 13, color: "var(--text-2)" }}>{k}</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--line)" }}>
                  <span style={{ fontSize: 13, color: "var(--text-2)" }}>Monthly amount</span>
                  <span className="td-mono" style={{ fontSize: 14, fontWeight: 600 }}>{naira(amount)}</span>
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
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Link href="/billing/renew" className="btn btn-ghost">Change or renew plan</Link>
                <Link href="/contact" className="btn btn-ghost">Contact us about billing</Link>
                <Link href="/support" className="btn btn-ghost">Request cancellation</Link>
              </div>
            </div>
          </div>

          {/* Invoice history */}
          <div className="table-wrap" style={{ marginTop: 24 }}>
            <div className="table-toolbar">
              <div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Invoice history</div>
                <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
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
                  <tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <div className="td-primary">{t.description || "Invoice"}</div>
                        <div className="td-sub">{t.type}</div>
                      </td>
                      <td className="td-mono">{fmtDate(t.date)}</td>
                      <td className="td-mono">{naira(t.amount)}</td>
                      <td>
                        <span className={`tag ${t.status === "SUCCESS" || t.status === "PAID" ? "tag-success" : t.status === "PENDING" ? "tag-warn" : "tag-danger"}`}>
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </>
  );
}
