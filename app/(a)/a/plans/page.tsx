"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import "./plans.css";

// Read-only plan overview (design-reference/admin-plans.html). The full editor
// — drag-reorder, feature matrix, create track/bundle — lives at
// /a/plans/manage and is reached from the "Edit" / "Manage plans" actions here.

interface ApiPlan {
  id: string;
  name: string;
  price: number;
  setupFee?: number | null;
  forLabel: string;
  features: string[];
  highlight: boolean;
  responseTime: string;
  isCustom: boolean;
  order: number;
  isActive: boolean;
}
interface ApiTrack {
  id: string;
  label: string;
  color: string;
  title: string;
  subtitle: string;
  order: number;
  plans: ApiPlan[];
}
interface PlanAdoption {
  planId: string;
  name: string;
  count: number;
  trackLabel: string;
  trackColor: string;
}
interface Stats {
  mrr: number;
  arpu: number;
  activeSubscribers: number;
  planAdoption: PlanAdoption[];
}

const naira = (n: number) => `₦${(n ?? 0).toLocaleString("en-NG")}`;

export default function AdminPlansPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [tracks, setTracks] = useState<ApiTrack[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!allowed) return;
    Promise.all([api.get("/plans"), api.get("/admin/stats")])
      .then(([plansRes, statsRes]) => {
        setTracks(plansRes.data ?? []);
        setStats(statsRes.data ?? null);
      })
      .catch(() => toast.error("Failed to load plans"))
      .finally(() => setLoading(false));
  }, [allowed]);

  if (!allowed) return null;

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading plans..." />
      </div>
    );
  }

  const totalPlans = tracks.reduce((sum, t) => sum + (t.plans?.length ?? 0), 0);
  const adoption = new Map<string, number>(
    (stats?.planAdoption ?? []).map((p) => [p.planId, p.count]),
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Plans</h1>
          <p className="page-sub">Manage subscription tiers across all tracks</p>
        </div>
        <Link href="/a/plans/manage" className="btn btn-primary">
          <svg viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          Manage plans
        </Link>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Total Plans</span></div>
          <div className="metric-value">{totalPlans}</div>
          <div className="metric-foot">Across {tracks.length} track{tracks.length !== 1 ? "s" : ""}</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Active MRR</span></div>
          <div className="metric-value" style={{ color: "var(--success)" }}>{naira(stats?.mrr ?? 0)}</div>
          <div className="metric-foot">This month</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">ARPU</span></div>
          <div className="metric-value">{naira(stats?.arpu ?? 0)}</div>
          <div className="metric-foot">Per subscriber</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Active Subscribers</span></div>
          <div className="metric-value">{stats?.activeSubscribers ?? 0}</div>
          <div className="metric-foot">Verified &amp; paying</div>
        </div>
      </div>

      {tracks.length === 0 ? (
        <div className="card card-lg">
          <div className="empty">
            <div className="empty-title">No plans yet.</div>
            <Link href="/a/plans/manage" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>
              Create your first plan →
            </Link>
          </div>
        </div>
      ) : (
        tracks.map((track) => (
          <div key={track.id}>
            <span className="section-label" style={{ marginTop: 32 }}>{track.title}</span>
            <div className="aplan-grid">
              {(track.plans ?? []).map((plan) => (
                <div
                  key={plan.id}
                  className={`aplan-card${plan.highlight ? " featured" : ""}${plan.isActive === false ? " inactive" : ""}`}
                >
                  {plan.highlight && <span className="aplan-badge">Most popular</span>}
                  <div className="aplan-header">
                    <span className="aplan-track">{track.label}</span>
                    <div className="aplan-name">{plan.name}</div>
                  </div>
                  <div className="aplan-price">
                    {plan.isCustom ? "Custom" : (
                      <>{naira(plan.price)}<span className="unit">/mo</span></>
                    )}
                  </div>
                  <div className="aplan-stats">
                    <div className="aplan-stat">
                      <div className="k">Subscribers</div>
                      <div className="v">{adoption.get(plan.id) ?? 0}</div>
                    </div>
                    <div className="aplan-stat">
                      <div className="k">Response time</div>
                      <div className="v">{plan.responseTime || "—"}</div>
                    </div>
                  </div>
                  <div className="aplan-actions">
                    <Link href="/a/plans/manage" className="btn btn-ghost btn-sm">Edit</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </>
  );
}
