"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import { SUBSCRIPTION_STATE_LABEL, SUBSCRIPTION_STATE_TAG, subscriptionState } from "@/lib/subscription-state";

interface Subscriber {
  id: string;
  name: string;
  selectedPlans: string[];
  status: string;
  amount: number;
  nextBilling: string | null;
  paymentVerified: boolean;
  users: Array<{ id: string; firstName: string; lastName: string; email: string }>;
}


const naira = (n: number) => `₦${(n ?? 0).toLocaleString("en-NG")}`;
const fmtDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

export default function SubscriberManagement() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const router = useRouter();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchSubscribers = (q = "") => {
    setLoading(true);
    const params = q ? { search: q } : {};
    api
      .get("/admin/subscribers", { params })
      .then((res) => setSubscribers(res.data.companies))
      .catch(() => toast.error("Failed to load subscribers"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!allowed) return;
    fetchSubscribers();
  }, [allowed]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    fetchSubscribers(e.target.value);
  };

  const updateStatus = async (companyId: string, status: string) => {
    try {
      await api.patch("/admin/subscribers/" + companyId + "/status", { status });
      toast.success("Status updated");
      fetchSubscribers(search);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const count = (s: string) => subscribers.filter((x) => subscriptionState(x) === s).length;
  const mrr = subscribers
    .filter((s) => subscriptionState(s) === "ACTIVE")
    .reduce((sum, s) => sum + (s.amount ?? 0), 0);
  const visible =
    statusFilter === "ALL" ? subscribers : subscribers.filter((s) => subscriptionState(s) === statusFilter);

  if (!allowed) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Subscribers</h1>
          <p className="page-sub">Manage your platform and subscribers</p>
        </div>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Total companies</span></div>
          <div className="metric-value">{subscribers.length}</div>
          <div className="metric-foot">All accounts</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Active</span></div>
          <div className="metric-value">{count("ACTIVE")}</div>
          <div className="metric-foot">Verified &amp; paying</div>
        </div>
        <div className={`metric${count("PAST_DUE") > 0 ? " highlight" : ""}`}>
          <div className="metric-head"><span className="metric-label">Past due</span></div>
          <div className="metric-value">{count("PAST_DUE")}</div>
          <div className="metric-foot">Needs follow-up</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">MRR</span></div>
          <div className="metric-value">{naira(mrr)}</div>
          <div className="metric-foot">From active accounts</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <input
            className="search-input"
            placeholder="Search company or plan..."
            value={search}
            onChange={handleSearch}
          />
          <div className="filters">
            <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="AWAITING_PAYMENT">Awaiting payment</option>
              <option value="TRIAL">Trial</option>
              <option value="PAST_DUE">Past due</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading subscribers..." />
          </div>
        ) : visible.length === 0 ? (
          <div className="empty">
            <div className="empty-title">No subscribers in this view.</div>
            <div className="empty-sub">Try a different search or filter.</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Company</th><th>Plan</th><th>MRR</th><th>Status</th><th>Next billing</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => (
                <tr key={s.id} style={{ cursor: "pointer" }} onClick={() => router.push(`/a/subscribers/${s.id}`)}>
                  <td>
                    <div className="td-primary">{s.name}</div>
                    <div className="td-sub">
                      {s.users?.[0] ? `${s.users[0].firstName} ${s.users[0].lastName}` : "—"}
                      {s.users?.length > 1 ? ` +${s.users.length - 1}` : ""}
                    </div>
                  </td>
                  <td>
                    <div className="td-sub">{s.selectedPlans?.join(", ") || "No plan"}</div>
                  </td>
                  <td className="td-mono">{naira(s.amount)}</td>
                  <td>
                    <span className={`tag ${SUBSCRIPTION_STATE_TAG[subscriptionState(s)]}`}>
                      {SUBSCRIPTION_STATE_LABEL[subscriptionState(s)]}
                    </span>
                  </td>
                  <td className="td-mono">{fmtDate(s.nextBilling)}</td>
                  <td className="td-actions" onClick={(e) => e.stopPropagation()}>
                    <Link href={`/a/subscribers/${s.id}`} className="btn btn-ghost btn-sm">View</Link>
                    {s.status !== "ACTIVE" ? (
                      <button className="btn btn-primary btn-sm" onClick={() => updateStatus(s.id, "ACTIVE")}>Activate</button>
                    ) : (
                      <button className="btn btn-ghost btn-sm" onClick={() => updateStatus(s.id, "CANCELLED")}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
