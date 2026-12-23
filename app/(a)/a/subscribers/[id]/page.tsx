"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import { PAYMENT_RESOLUTION_LABELS, PendingResolutionDialog, type PaymentAuditTransaction } from "@/components/payments/pending-resolution-dialog";

// ─── Types (unchanged data contract) ─────────────────────────────────────────
interface CompanyDetail {
  id: string; name: string; companyID: string; slug: string;
  websiteUrl: string | null; industry: string | null; companySize: string | null;
  companyPhone: string | null; logoUrl: string | null; address: string | null;
  city: string | null; state: string | null; country: string | null;
  rcNumber: string | null; status: string; amount: number; bundleDiscount: number;
  subscriptionType: string; nextBilling: string | null; paymentVerified: boolean;
  paystackCustomerCode: string | null; paystackSubCode: string | null; createdAt: string;
}
interface SubscriberUser {
  id: string; firstName: string; lastName: string; email: string;
  phoneNumber: string | null; createdAt: string; onboardingCompleted: boolean;
}
interface Plan {
  id: string; name: string; price: number; forLabel: string; features: string[];
  responseTime: string; track: { title: string; label: string; color: string };
}
type Transaction = PaymentAuditTransaction;
interface Ticket {
  id: string; subject: string; priority: string; status: string; createdAt: string;
}
interface ITManager {
  id: string; adminId: string; position: string; firstName: string; lastName: string;
  email: string; phoneNumber: string | null; image: string | null; assignedAt: string;
}
interface AdminTeamMember {
  id: string; position: string; firstName: string; lastName: string; email: string;
}
interface DetailData {
  company: CompanyDetail;
  users: SubscriberUser[];
  plans: Plan[];
  transactions: Transaction[];
  tickets: Ticket[];
}

const naira = (n: number) => `₦${(n ?? 0).toLocaleString("en-NG")}`;
const fmtDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

const STATUS_TAG: Record<string, string> = {
  ACTIVE: "tag-success", TRIAL: "tag-info", PAST_DUE: "tag-warn", CANCELLED: "tag-neutral",
};
const TICKET_TAG: Record<string, string> = {
  OPEN: "tag-info", IN_PROGRESS: "tag-warn", ON_HOLD: "tag-neutral",
  RESOLVED: "tag-success", CLOSED: "tag-neutral",
};
const PRIORITY_TAG: Record<string, string> = {
  URGENT: "tag-danger", HIGH: "tag-danger", MEDIUM: "tag-warn", LOW: "tag-neutral",
};
const STATUSES = ["ACTIVE", "TRIAL", "PAST_DUE", "CANCELLED"];

export default function AdminSubscriberDetailPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [data, setData] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusPending, setStatusPending] = useState(false);
  const [managers, setManagers] = useState<ITManager[]>([]);
  const [showAssign, setShowAssign] = useState(false);
  const [adminTeam, setAdminTeam] = useState<AdminTeamMember[]>([]);
  const [selectedAdminId, setSelectedAdminId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [auditView, setAuditView] = useState(false);
  const [resolvingTransaction, setResolvingTransaction] = useState<Transaction | null>(null);

  const fetchDetail = () => {
    setLoading(true);
    api.get(`/admin/subscribers/${id}`)
      .then((res) => setData(res.data))
      .catch(() => toast.error("Failed to load subscriber"))
      .finally(() => setLoading(false));
  };
  const fetchManagers = () => {
    api.get(`/admin/subscribers/${id}/managers`)
      .then((res) => setManagers(res.data.managers))
      .catch(() => {});
  };

  useEffect(() => {
    if (!allowed) return;
    const timer = window.setTimeout(() => { if (id) { fetchDetail(); fetchManagers(); } }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, allowed]);

  const openAssign = () => {
    setSelectedAdminId("");
    api.get("/admin/team")
      .then((res) => setAdminTeam(res.data.admins))
      .catch(() => toast.error("Failed to load admin team"));
    setShowAssign(true);
  };

  const handleAssign = async () => {
    if (!selectedAdminId) return;
    setAssigning(true);
    try {
      await api.post(`/admin/subscribers/${id}/managers`, { adminId: selectedAdminId });
      toast.success("IT Manager assigned");
      setShowAssign(false);
      fetchManagers();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to assign");
    } finally {
      setAssigning(false);
    }
  };

  const handleRemove = async (adminId: string) => {
    setRemovingId(adminId);
    try {
      await api.delete(`/admin/subscribers/${id}/managers/${adminId}`);
      toast.success("IT Manager removed");
      fetchManagers();
    } catch {
      toast.error("Failed to remove");
    } finally {
      setRemovingId(null);
    }
  };

  const updateStatus = async (status: string) => {
    setStatusPending(true);
    try {
      await api.patch(`/admin/subscribers/${id}/status`, { status });
      toast.success("Status updated");
      fetchDetail();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setStatusPending(false);
    }
  };

  if (!allowed) return null;

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading subscriber..." />
      </div>
    );
  }
  if (!data) return null;

  const { company, users, plans, transactions, tickets } = data;
  const visibleTransactions = auditView ? transactions : transactions.filter((transaction) => !["HIDDEN", "RESOLVED"].includes(transaction.status.toUpperCase()));
  const openTickets = tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length;

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/a/subscribers" className="card-link" style={{ fontSize: 13 }}>← Back to subscribers</Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>{company.name}</h1>
          <p className="page-sub">
            {company.companyID} · Joined {fmtDate(company.createdAt)}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className={`tag ${STATUS_TAG[company.status] ?? "tag-neutral"}`}>
            {company.status.replace("_", " ")}
          </span>
          <select
            className="form-select"
            style={{ width: "auto" }}
            value={company.status}
            disabled={statusPending}
            onChange={(e) => updateStatus(e.target.value)}
          >
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
          </select>
        </div>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Monthly Amount</span></div>
          <div className="metric-value">{naira(company.amount)}</div>
          <div className="metric-foot">{company.subscriptionType || "monthly"}</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Active Plans</span></div>
          <div className="metric-value">{plans.length}</div>
          <div className="metric-foot">{company.bundleDiscount > 0 ? `Bundle −${naira(company.bundleDiscount)}` : "No bundle"}</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Users</span></div>
          <div className="metric-value">{users.length}</div>
          <div className="metric-foot">On this account</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Open Tickets</span></div>
          <div className="metric-value">{openTickets}</div>
          <div className="metric-foot">{tickets.length} total</div>
        </div>
      </div>

      <div className="detail-grid" style={{ marginTop: 24 }}>
        {/* Main column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Plans */}
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Plans</div>
                <div className="card-sub">Subscribed tiers</div>
              </div>
            </div>
            {plans.length === 0 ? (
              <div className="empty"><div className="empty-title">No plans on this account.</div></div>
            ) : (
              plans.map((p) => (
                <div className="list-item" key={p.id}>
                  <div className="list-body">
                    <div className="list-title">{p.name}</div>
                    <div className="list-sub">{p.track?.title} · {p.forLabel} · {p.responseTime}</div>
                  </div>
                  <span className="td-mono">{naira(p.price)}/mo</span>
                </div>
              ))
            )}
          </div>

          {/* Transactions */}
          <div className="table-wrap">
            <div className="table-toolbar">
              <div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Transactions</div>
                <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>Payment history</div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button className={`btn ${!auditView ? "btn-primary" : "btn-ghost"}`} type="button" aria-pressed={!auditView} onClick={() => setAuditView(false)}>Active history</button>
                <button className={`btn ${auditView ? "btn-primary" : "btn-ghost"}`} type="button" aria-pressed={auditView} onClick={() => setAuditView(true)}>Audit view</button>
              </div>
            </div>
            {visibleTransactions.length === 0 ? (
              <div className="empty"><div className="empty-title">{auditView ? "No transactions yet." : "No active transactions."}</div></div>
            ) : (
              <table>
                <thead><tr><th>Description</th><th>Date</th><th>Amount</th><th>Status</th><th>{auditView ? "Audit / actions" : "Actions"}</th></tr></thead>
                <tbody>
                  {visibleTransactions.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <div className="td-primary">{t.description || "Payment"}</div>
                        <div className="td-sub">{t.paystackRef ?? t.type}</div>
                      </td>
                      <td className="td-mono">{fmtDate(t.date)}</td>
                      <td className="td-mono">{naira(t.amount)}</td>
                      <td>
                        <span className={`tag ${["SUCCESS", "PAID", "COMPLETED"].includes(t.status.toUpperCase()) ? "tag-success" : t.status.toUpperCase() === "PENDING" ? "tag-warn" : ["REPLACED", "HIDDEN", "RESOLVED"].includes(t.status.toUpperCase()) ? "tag-neutral" : "tag-danger"}`}>
                          {t.status}
                        </span>
                        {t.requiresReview && <div style={{ marginTop: 6 }}><span className="tag tag-warn">Needs admin review</span></div>}
                      </td>
                      <td>
                        {t.requiresReview && <div className="td-sub" style={{ maxWidth: 280, marginBottom: 8 }}>
                          Payment received for an older checkout. The newer active subscription was kept. Review this payment before deciding how to handle the funds.
                          {auditView && t.reviewDetectedAt && <div>Detected {fmtDate(t.reviewDetectedAt)}</div>}
                          {auditView && t.reviewedAgainstReference && <div className="td-mono" style={{ fontSize: 10, marginTop: 4, overflowWrap: "anywhere" }}>Newer payment: {t.reviewedAgainstReference}</div>}
                        </div>}
                        {["PENDING", "HIDDEN"].includes(t.status.toUpperCase()) && t.paystackRef && <button type="button" className="btn btn-ghost" onClick={() => setResolvingTransaction(t)}>Resolve</button>}
                        {auditView && t.resolutionReason && <div>
                          <div className="td-primary">{PAYMENT_RESOLUTION_LABELS[t.resolutionReason] ?? t.resolutionReason}</div>
                          <div className="td-sub" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", maxWidth: 280 }}>{t.resolutionNote}</div>
                          <div className="td-sub">{t.resolvedBy ? `${t.resolvedBy.firstName} ${t.resolvedBy.lastName} · ` : ""}{fmtDate(t.resolvedAt ?? null)}</div>
                        </div>}
                        {auditView && t.status.toUpperCase() === "HIDDEN" && !t.resolutionReason && <span className="td-sub">Removed from customer history · reference retained</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Tickets */}
          <div className="table-wrap">
            <div className="table-toolbar">
              <div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Tickets</div>
                <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>Raised by this account</div>
              </div>
            </div>
            {tickets.length === 0 ? (
              <div className="empty"><div className="empty-title">No tickets raised.</div></div>
            ) : (
              <table>
                <thead><tr><th>Subject</th><th>Priority</th><th>Status</th><th>Opened</th></tr></thead>
                <tbody>
                  {tickets.map((t) => (
                    <tr key={t.id} style={{ cursor: "pointer" }} onClick={() => router.push(`/a/tickets/${t.id}`)}>
                      <td><div className="td-primary">{t.subject}</div></td>
                      <td><span className={`tag ${PRIORITY_TAG[t.priority] ?? "tag-neutral"}`}>{t.priority}</span></td>
                      <td><span className={`tag ${TICKET_TAG[t.status] ?? "tag-neutral"}`}>{t.status.replace("_", " ")}</span></td>
                      <td className="td-mono">{fmtDate(t.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Users */}
          <div className="table-wrap">
            <div className="table-toolbar">
              <div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Users</div>
                <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>People on this account</div>
              </div>
            </div>
            {users.length === 0 ? (
              <div className="empty"><div className="empty-title">No users.</div></div>
            ) : (
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Onboarded</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td><div className="td-primary">{u.firstName} {u.lastName}</div></td>
                      <td className="td-mono">{u.email}</td>
                      <td className="td-mono">{u.phoneNumber ?? "—"}</td>
                      <td>
                        <span className={`tag ${u.onboardingCompleted ? "tag-success" : "tag-warn"}`}>
                          {u.onboardingCompleted ? "Yes" : "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* IT managers */}
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">IT Managers</div>
                <div className="card-sub">Assigned contacts</div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={openAssign} type="button">+ Assign</button>
            </div>
            {managers.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--text-2)" }}>No IT manager assigned yet.</p>
            ) : (
              managers.map((m) => (
                <div className="list-item" key={m.id}>
                  <div className="list-body">
                    <div className="list-title">{m.firstName} {m.lastName}</div>
                    <div className="list-sub">{m.position} · {m.email}</div>
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    disabled={removingId === m.adminId}
                    onClick={() => handleRemove(m.adminId)}
                    type="button"
                  >
                    {removingId === m.adminId ? "…" : "Remove"}
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Company details */}
          <div className="card card-lg">
            <div className="card-header">
              <div className="card-title">Company details</div>
            </div>
            {[
              ["Company ID", company.companyID],
              ["Industry", company.industry ?? "—"],
              ["Size", company.companySize ?? "—"],
              ["Phone", company.companyPhone ?? "—"],
              ["Website", company.websiteUrl ?? "—"],
              ["RC number", company.rcNumber ?? "—"],
              ["Address", [company.address, company.city, company.state, company.country].filter(Boolean).join(", ") || "—"],
              ["Next billing", fmtDate(company.nextBilling)],
              ["Payment verified", company.paymentVerified ? "Yes" : "No"],
            ].map(([k, v]) => (
              <div className="kv-row" key={k}>
                <span className="k">{k}</span>
                <span className="v">{v}</span>
              </div>
            ))}
          </div>

          {/* Paystack */}
          <div className="card card-lg">
            <div className="card-header">
              <div className="card-title">Paystack</div>
            </div>
            <div className="kv-row">
              <span className="k">Customer code</span>
              <span className="v td-mono">{company.paystackCustomerCode ?? "—"}</span>
            </div>
            <div className="kv-row">
              <span className="k">Subscription code</span>
              <span className="v td-mono">{company.paystackSubCode ?? "—"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Assign manager modal */}
      {resolvingTransaction && <PendingResolutionDialog key={resolvingTransaction.id} transaction={resolvingTransaction}
        onClose={() => setResolvingTransaction(null)} onResolved={(updated) => {
          setData((current) => current ? { ...current, transactions: current.transactions.map((transaction) => transaction.id === updated.id ? updated : transaction) } : current);
          setResolvingTransaction(null);
          toast.success("Pending payment resolved. Audit reference retained.");
        }} />}
      <div
        className={`modal-backdrop${showAssign ? " open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget && !assigning) setShowAssign(false); }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">Assign an IT manager</div>
            <button className="icon-btn modal-close" type="button" onClick={() => setShowAssign(false)} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Admin team member</label>
              <select
                className="form-select"
                value={selectedAdminId}
                onChange={(e) => setSelectedAdminId(e.target.value)}
              >
                <option value="">Select an admin…</option>
                {adminTeam.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.firstName} {a.lastName} — {a.position}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-hint">They&apos;ll appear as this company&apos;s dedicated IT manager.</div>
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" type="button" onClick={() => setShowAssign(false)}>Cancel</button>
            <button className="btn btn-primary" type="button" onClick={handleAssign} disabled={assigning || !selectedAdminId}>
              {assigning ? "Assigning…" : "Assign"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
