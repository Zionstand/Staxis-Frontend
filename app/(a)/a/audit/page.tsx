"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";

type FollowUpStatus = "NEW" | "CONTACTED" | "DEMO_BOOKED" | "CONVERTED" | "NOT_INTERESTED";

interface Recommendation {
  track: { id: string; title: string; label: string; color: string };
  plan: { id: string; name: string } | null;
  scorePct: number;
  label: string;
}
interface Submission {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
  teamSize: string;
  totalScore: number;
  maxScore: number;
  followUpStatus: FollowUpStatus;
  recommendations: Recommendation[];
  createdAt: string;
}

const STATUS_TAG: Record<FollowUpStatus, { label: string; cls: string }> = {
  NEW: { label: "New", cls: "tag-info" },
  CONTACTED: { label: "Contacted", cls: "tag-warn" },
  DEMO_BOOKED: { label: "Demo booked", cls: "tag-info" },
  CONVERTED: { label: "Converted", cls: "tag-success" },
  NOT_INTERESTED: { label: "Not interested", cls: "tag-neutral" },
};
const STATUSES: (FollowUpStatus | "ALL")[] = [
  "ALL", "NEW", "CONTACTED", "DEMO_BOOKED", "CONVERTED", "NOT_INTERESTED",
];

const scoreCls = (pct: number) =>
  pct <= 39 ? "tag-danger" : pct <= 59 ? "tag-warn" : pct <= 79 ? "tag-info" : "tag-success";

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function AuditSubmissionsPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const router = useRouter();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FollowUpStatus | "ALL">("ALL");
  const [exportingCsv, setExportingCsv] = useState(false);

  async function handleExportCsv() {
    setExportingCsv(true);
    try {
      const res = await api.get("/audit/submissions/export", { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `audit-submissions-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to export CSV");
    } finally {
      setExportingCsv(false);
    }
  }

  const fetchSubmissions = useCallback((q = "", status: FollowUpStatus | "ALL" = "ALL") => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (q) params.search = q;
    if (status !== "ALL") params.status = status;
    api
      .get("/audit/submissions", { params })
      .then((res) => setSubmissions(res.data))
      .catch(() => toast.error("Failed to load audit submissions"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!allowed) return;
    fetchSubmissions();
  }, [allowed, fetchSubmissions]);

  const scorePct = (s: Submission) =>
    s.maxScore > 0 ? Math.round((s.totalScore / s.maxScore) * 100) : 0;

  const total = submissions.length;
  const newCount = submissions.filter((s) => s.followUpStatus === "NEW").length;
  const converted = submissions.filter((s) => s.followUpStatus === "CONVERTED").length;
  const avgScore = total > 0
    ? Math.round(submissions.reduce((s, sub) => s + scorePct(sub), 0) / total)
    : 0;

  if (!allowed) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Audit leads</h1>
          <p className="page-sub">Business audit submissions and follow-up tracking</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/a/audit/questions" className="btn btn-ghost">Questions</Link>
          <Link href="/a/audit/thresholds" className="btn btn-ghost">Thresholds</Link>
          <button className="btn btn-primary" type="button" onClick={handleExportCsv} disabled={exportingCsv}>
            {exportingCsv ? "Exporting…" : "Export CSV"}
          </button>
        </div>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Total Leads</span></div>
          <div className="metric-value">{total}</div>
          <div className="metric-foot">In this view</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">New</span></div>
          <div className="metric-value" style={{ color: "var(--info)" }}>{newCount}</div>
          <div className="metric-foot">Needs follow-up</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Converted</span></div>
          <div className="metric-value" style={{ color: "var(--success)" }}>{converted}</div>
          <div className="metric-foot">Became subscribers</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Avg Score</span></div>
          <div className="metric-value mono">{avgScore}%</div>
          <div className="metric-foot">Across submissions</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Submissions</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              Lower scores mean higher need
            </div>
          </div>
          <form
            className="filters"
            style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
            onSubmit={(e) => { e.preventDefault(); fetchSubmissions(search, statusFilter); }}
          >
            <input
              className="form-input"
              style={{ width: 200 }}
              placeholder="Search name, company…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => {
                const v = e.target.value as FollowUpStatus | "ALL";
                setStatusFilter(v);
                fetchSubmissions(search, v);
              }}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All statuses" : STATUS_TAG[s as FollowUpStatus].label}
                </option>
              ))}
            </select>
            <button className="btn btn-ghost btn-sm" type="submit">Search</button>
          </form>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading submissions..." />
          </div>
        ) : submissions.length === 0 ? (
          <div className="empty">
            <div className="empty-title">No audit submissions in this view.</div>
            <div className="empty-sub">Leads from the public audit form land here.</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Lead</th><th>Company</th><th>Score</th><th>Recommended</th>
                <th>Status</th><th>Submitted</th><th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => {
                const pct = scorePct(s);
                const st = STATUS_TAG[s.followUpStatus];
                return (
                  <tr key={s.id} style={{ cursor: "pointer" }} onClick={() => router.push(`/a/audit/${s.id}`)}>
                    <td>
                      <div className="td-primary">{s.name}</div>
                      <div className="td-sub td-mono">{s.email}</div>
                    </td>
                    <td>
                      <div>{s.company}</div>
                      <div className="td-sub">{s.role} · {s.teamSize}</div>
                    </td>
                    <td><span className={`tag ${scoreCls(pct)}`}>{pct}%</span></td>
                    <td>
                      {s.recommendations?.length ? (
                        <span style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                          {s.recommendations.slice(0, 2).map((r, i) => (
                            <span className="tag tag-neutral" key={i}>
                              {r.plan?.name ?? r.track?.label}
                            </span>
                          ))}
                          {s.recommendations.length > 2 && (
                            <span className="tag tag-neutral">+{s.recommendations.length - 2}</span>
                          )}
                        </span>
                      ) : "—"}
                    </td>
                    <td><span className={`tag ${st.cls}`}>{st.label}</span></td>
                    <td className="td-mono">{fmtDate(s.createdAt)}</td>
                    <td className="td-actions" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/a/audit/${s.id}`} className="btn btn-ghost btn-sm">View</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
