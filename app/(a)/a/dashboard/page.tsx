"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";

// ─── Types (unchanged contract from GET /admin/stats) ────────────────────────
interface AuditLead {
  id: string;
  name: string;
  company: string;
  email: string;
  createdAt: string;
}
interface ActivityItem {
  type: "payment" | "signup";
  label: string;
  sub: string;
  date: string;
  color: string;
}
interface Stats {
  totalRevenue: number;
  mrr: number;
  activeSubscribers: number;
  trialSubscribers: number;
  pastDueAccounts: number;
  cancelledCount: number;
  newSubscribersThisMonth: number;
  openTickets: number;
  urgentOpenTickets: number;
  arpu: number;
  monthlyRevenue: Array<{ month: string; revenue: number; label: string }>;
  statusBreakdown: { ACTIVE: number; TRIAL: number; PAST_DUE: number; CANCELLED: number; total: number };
  planAdoption: Array<{ planId: string; name: string; count: number; trackLabel: string; trackColor: string }>;
  bundleVsSolo: { bundle: number; solo: number };
  trialConversion: { totalTrials: number; converted: number; conversionRate: number };
  ticketsByPriority: Array<{ priority: string; count: number }>;
  ticketsByCategory: Array<{ category: string; count: number }>;
  avgResolutionHours: number;
  auditToday: number;
  auditThisWeek: number;
  auditFunnel: Array<{ status: string; count: number }>;
  recentAuditNew: AuditLead[];
  activityFeed: ActivityItem[];
}

const FOLLOWUP_LABELS: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  DEMO_BOOKED: "Demo Booked",
  CONVERTED: "Converted",
  NOT_INTERESTED: "Not Interested",
};
const FOLLOWUP_COLORS: Record<string, string> = {
  NEW: "var(--info)",
  CONTACTED: "#5A8FDB",
  DEMO_BOOKED: "#8B5CF6",
  CONVERTED: "var(--success)",
  NOT_INTERESTED: "var(--signal)",
};
const PRIORITY_COLORS: Record<string, string> = {
  URGENT: "var(--signal)",
  HIGH: "#E8B547",
  MEDIUM: "#F5C563",
  LOW: "#7ADB8F",
};

const naira = (n: number) => `₦${(n ?? 0).toLocaleString("en-NG")}`;
function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "< 1h ago";
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get("/admin/stats")
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading dashboard..." />
      </div>
    );
  }
  if (!stats) {
    return (
      <div className="card card-lg">
        <div className="empty">
          <div className="empty-title">Failed to load stats.</div>
          <button className="btn btn-primary btn-sm" onClick={load} style={{ marginTop: 12 }}>Retry</button>
        </div>
      </div>
    );
  }

  // Donut (subscriber health)
  const sb = stats.statusBreakdown;
  const donutSegments = [
    { label: "Active", count: sb.ACTIVE, color: "#7ADB8F" },
    { label: "Trial", count: sb.TRIAL, color: "#5A8FDB" },
    { label: "Past Due", count: sb.PAST_DUE, color: "#E8B547" },
    { label: "Cancelled", count: sb.CANCELLED, color: "var(--signal)" },
  ].filter((s) => s.count > 0);
  const donutTotal = donutSegments.reduce((a, s) => a + s.count, 0);
  const C = 2 * Math.PI * 42;
  let acc = 0;

  // Revenue chart
  const maxRev = Math.max(...stats.monthlyRevenue.map((m) => m.revenue), 1);
  const maxPriority = Math.max(...stats.ticketsByPriority.map((p) => p.count), 1);
  const maxPlan = Math.max(...stats.planAdoption.map((p) => p.count), 1);
  const hasAlerts = stats.pastDueAccounts > 0 || stats.urgentOpenTickets > 0;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-sub">Manage your platform and subscribers</p>
        </div>
        <button className="refresh-btn" onClick={load} type="button">
          <svg viewBox="0 0 20 20" fill="none"><path d="M15 4v4h-4M5 16v-4h4M15 8a6 6 0 00-10-3M5 12a6 6 0 0010 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Refresh
        </button>
      </div>

      {hasAlerts && (
        <div className="banner banner-warn">
          <svg className="banner-icon" viewBox="0 0 20 20" fill="none"><path d="M10 2L2 17h16L10 2zm0 6v4m0 2h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div className="banner-body"><span className="banner-title">Needs attention</span></div>
          {stats.pastDueAccounts > 0 && (
            <Link href="/a/subscribers" className="banner-action">
              {stats.pastDueAccounts} past-due account{stats.pastDueAccounts !== 1 ? "s" : ""} →
            </Link>
          )}
        </div>
      )}

      <div className="quick-actions">
        <Link href="/a/team" className="btn btn-ghost">Add Admin</Link>
        <Link href="/a/subscribers" className="btn btn-ghost">Subscribers</Link>
        <Link href="/a/tickets" className="btn btn-ghost">Open Tickets</Link>
        <Link href="/a/broadcast/new" className="btn btn-ghost">Send Broadcast</Link>
        <Link href="/a/audit" className="btn btn-ghost">Audit Leads</Link>
      </div>

      <span className="section-label">Key Metrics</span>
      <div className="metrics">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Total Revenue</span></div>
          <div className="metric-value">{naira(stats.totalRevenue)}</div>
          <div className="metric-foot"><span className="trend-up">↗</span> All time</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">MRR</span></div>
          <div className="metric-value">{naira(stats.mrr)}</div>
          <div className="metric-foot"><span className="trend-up">↗</span> ARPU {naira(stats.arpu)}</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Active Subscribers</span></div>
          <div className="metric-value">{stats.activeSubscribers}</div>
          <div className="metric-foot"><span className="trend-up">↗</span> Verified &amp; paying</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">In Trial</span></div>
          <div className="metric-value">{stats.trialSubscribers}</div>
          <div className="metric-foot">{stats.trialConversion.conversionRate}% convert</div>
        </div>
        <div className={`metric${stats.pastDueAccounts > 0 ? " highlight" : ""}`}>
          <div className="metric-head"><span className="metric-label">Past Due</span></div>
          <div className="metric-value">{stats.pastDueAccounts}</div>
          <div className="metric-foot"><span className="trend-warn">⚠</span> Needs follow-up</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Open Tickets</span></div>
          <div className="metric-value">{stats.openTickets}</div>
          <div className="metric-foot">
            {stats.urgentOpenTickets > 0
              ? <><span className="trend-warn">⚠</span> {stats.urgentOpenTickets} urgent</>
              : <><span className="trend-up">✓</span> No urgent items</>}
          </div>
        </div>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">New This Month</span></div>
          <div className="metric-value">{stats.newSubscribersThisMonth}</div>
          <div className="metric-foot"><span className="trend-up">↗</span> Signed up this month</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Cancelled</span></div>
          <div className="metric-value">{stats.cancelledCount}</div>
          <div className="metric-foot">Total churned</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Avg Resolution</span></div>
          <div className="metric-value mono">{stats.avgResolutionHours}h</div>
          <div className="metric-foot">Ticket resolution time</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Audit Leads (Week)</span></div>
          <div className="metric-value">{stats.auditThisWeek}</div>
          <div className="metric-foot" style={{ color: "var(--info)" }}>{stats.auditToday} today</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginTop: 24 }}>
        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Monthly Revenue</div>
              <div className="card-sub">Last 12 months</div>
            </div>
          </div>
          <div className="bar-chart">
            <div className="bar-chart-wrap">
              {stats.monthlyRevenue.map((m) => (
                <div className="bar-col" key={m.month}>
                  <div className="bar-tip">{naira(m.revenue)}</div>
                  <div className="bar" style={{ height: `${Math.max((m.revenue / maxRev) * 100, 0.4)}%` }} />
                  <span className="bar-label">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Subscriber Health</div>
              <div className="card-sub">{sb.total} total companies</div>
            </div>
          </div>
          <div className="donut-wrap">
            <div className="donut">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="var(--bone-2)" strokeWidth="12" />
                {donutSegments.map((s) => {
                  const len = donutTotal ? (s.count / donutTotal) * C : 0;
                  const off = -acc;
                  acc += len;
                  return (
                    <circle
                      key={s.label}
                      cx="50" cy="50" r="42" fill="none"
                      stroke={s.color} strokeWidth="12"
                      strokeDasharray={`${len} ${C}`}
                      strokeDashoffset={off}
                    />
                  );
                })}
              </svg>
              <div className="donut-center">
                <div className="donut-total">{donutTotal}</div>
                <div className="donut-label">Live accounts</div>
              </div>
            </div>
            <div className="donut-legend">
              {donutSegments.map((s) => (
                <div className="legend-item" key={s.label}>
                  <span className="legend-dot" style={{ background: s.color }} /> {s.label}
                  <span className="legend-count">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Middle row */}
      <div className="grid-3">
        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Ticket Intelligence</div>
              <div className="card-sub">Active tickets breakdown</div>
            </div>
            <Link href="/a/tickets" className="card-link">View all →</Link>
          </div>
          <div className="breakdown-group">
            <div className="breakdown-title">By Priority</div>
            {stats.ticketsByPriority.map((p) => (
              <div className="breakdown-row" key={p.priority}>
                <span className="breakdown-label">
                  <span className="breakdown-dot" style={{ background: PRIORITY_COLORS[p.priority] ?? "var(--text-3)" }} />
                  {p.priority.charAt(0) + p.priority.slice(1).toLowerCase()}
                </span>
                <div className="breakdown-bar">
                  <div className="fill" style={{ width: `${(p.count / maxPriority) * 100}%`, background: PRIORITY_COLORS[p.priority] }} />
                </div>
                <span className="breakdown-value">{p.count}</span>
              </div>
            ))}
          </div>
          <div className="breakdown-title">By Category</div>
          <div className="breakdown-cats">
            {stats.ticketsByCategory.map((c) => (
              <div className="breakdown-cat" key={c.category}>
                <span>{c.category.charAt(0) + c.category.slice(1).toLowerCase().replace("_", " ")}</span>
                <b>{c.count}</b>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Trial Conversion</div>
              <div className="card-sub">Trial → paying funnel</div>
            </div>
          </div>
          <div className="conversion-hero">
            <div className="conversion-value">{stats.trialConversion.conversionRate}<span className="u">%</span></div>
            <div className="conversion-label">conversion rate</div>
          </div>
          <div className="conversion-bar">
            <div className="fill" style={{ width: `${stats.trialConversion.conversionRate}%` }} />
          </div>
          <div className="conversion-cells">
            <div className="conv-cell"><div className="n">{stats.trialConversion.totalTrials}</div><div className="lbl">Total trials</div></div>
            <div className="conv-cell ok"><div className="n">{stats.trialConversion.converted}</div><div className="lbl">Converted</div></div>
            <div className="conv-cell"><div className="n">{stats.trialSubscribers}</div><div className="lbl">Active trials</div></div>
            <div className="conv-cell"><div className="n">{stats.bundleVsSolo.bundle}</div><div className="lbl">Bundle subs</div></div>
          </div>
        </div>

        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Plan Adoption</div>
              <div className="card-sub">Subscribers per plan</div>
            </div>
            <Link href="/a/plans" className="card-link">Manage →</Link>
          </div>
          {stats.planAdoption.map((p) => (
            <div className="plan-row" key={p.planId}>
              <span className="plan-name">{p.name}</span>
              <div className="plan-bar"><div className="plan-fill" style={{ width: `${(p.count / maxPlan) * 100}%` }} /></div>
              <span className="plan-count">{p.count}</span>
            </div>
          ))}
          <div className="plan-foot">
            <span>Bundle: <b style={{ color: "var(--text)" }}>{stats.bundleVsSolo.bundle}</b></span>
            <span>Solo: <b style={{ color: "var(--text)" }}>{stats.bundleVsSolo.solo}</b></span>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid-2">
        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Activity Feed</div>
              <div className="card-sub">Recent payments &amp; signups</div>
            </div>
          </div>
          {stats.activityFeed.length === 0 ? (
            <div className="empty"><div className="empty-title">No recent activity.</div></div>
          ) : (
            stats.activityFeed.map((a, i) => (
              <div className="list-item" key={`${a.label}-${i}`}>
                <div className={`list-icon ${a.type === "payment" ? "money" : "subscriber"}`}>
                  {a.type === "payment" ? (
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none"><path d="M6 3v14M10 6h-.8a2.2 2.2 0 000 4.4H10a2.2 2.2 0 010 4.4h-1M14 3v14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none"><path d="M13 7a3 3 0 11-6 0 3 3 0 016 0zM3 17a7 7 0 0114 0M14 4v4m2-2h-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                  )}
                </div>
                <div className="list-body">
                  <div className="list-title">{a.label}</div>
                  <div className="list-sub">{a.sub}</div>
                </div>
                <span className="list-time">{timeAgo(a.date)}</span>
              </div>
            ))
          )}
        </div>

        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Audit Leads</div>
              <div className="card-sub">Follow-up pipeline</div>
            </div>
            <Link href="/a/audit" className="card-link">View all →</Link>
          </div>
          <div className="pipeline-grid">
            {stats.auditFunnel.map((f) => (
              <div className="pipe-row" key={f.status}>
                <span className="pipe-label">
                  <span className="pipe-dot" style={{ background: FOLLOWUP_COLORS[f.status] ?? "var(--text-3)" }} />
                  {FOLLOWUP_LABELS[f.status] ?? f.status}
                </span>
                <span className="pipe-count">{f.count}</span>
              </div>
            ))}
          </div>
          {stats.recentAuditNew.length > 0 && (
            <>
              <div className="pipeline-list-title">New: needs follow-up</div>
              {stats.recentAuditNew.map((l) => (
                <Link href={`/a/audit/${l.id}`} className="lead-item" key={l.id}>
                  <span className="lead-name">{l.name}</span>
                  <span className="lead-time">{timeAgo(l.createdAt)}</span>
                </Link>
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
}
