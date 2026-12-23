"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";

type FollowUpStatus = "NEW" | "CONTACTED" | "DEMO_BOOKED" | "CONVERTED" | "NOT_INTERESTED";

interface SubmissionDetail {
  id: string; name: string; email: string; company: string; role: string; teamSize: string;
  phone?: string; industry?: string; platform?: string; painPoint?: string;
  totalScore: number; maxScore: number;
  followUpStatus: FollowUpStatus; followUpNotes?: string;
  webhookFired: boolean; createdAt: string;
  answers: Array<{
    id: string;
    scoreSnapshot: number;
    question: { id: string; text: string; riskLevel: string; track: { id: string; title: string; label: string; color: string } };
    option: { id: string; text: string; score: number };
  }>;
  recommendations: Array<{
    id: string; scorePct: number; label: string;
    track: { id: string; title: string; label: string; color: string };
    plan: { id: string; name: string; price: number } | null;
  }>;
}

const STATUS_TAG: Record<FollowUpStatus, { label: string; cls: string }> = {
  NEW: { label: "New", cls: "tag-info" },
  CONTACTED: { label: "Contacted", cls: "tag-warn" },
  DEMO_BOOKED: { label: "Demo booked", cls: "tag-info" },
  CONVERTED: { label: "Converted", cls: "tag-success" },
  NOT_INTERESTED: { label: "Not interested", cls: "tag-neutral" },
};
const STATUSES: FollowUpStatus[] = ["NEW", "CONTACTED", "DEMO_BOOKED", "CONVERTED", "NOT_INTERESTED"];

const scoreColor = (pct: number) =>
  pct <= 39 ? "var(--signal)" : pct <= 59 ? "var(--warn)" : pct <= 79 ? "var(--info)" : "var(--success)";

export default function AuditSubmissionDetailPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const { id } = useParams<{ id: string }>();
  const [submission, setSubmission] = useState<SubmissionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [followUpStatus, setFollowUpStatus] = useState<FollowUpStatus>("NEW");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!allowed) return;
    api
      .get(`/audit/submissions/${id}`)
      .then((res) => {
        setSubmission(res.data);
        setFollowUpStatus(res.data.followUpStatus);
        setNotes(res.data.followUpNotes ?? "");
      })
      .catch(() => toast.error("Failed to load submission"))
      .finally(() => setLoading(false));
  }, [id, allowed]);

  async function handleSave() {
    setSaving(true);
    try {
      await api.patch(`/audit/submissions/${id}/follow-up`, { status: followUpStatus, notes });
      toast.success("Follow-up updated");
      setSubmission((prev) => (prev ? { ...prev, followUpStatus, followUpNotes: notes } : prev));
    } catch {
      toast.error("Failed to update follow-up");
    } finally {
      setSaving(false);
    }
  }

  if (!allowed) return null;

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading submission..." />
      </div>
    );
  }
  if (!submission) return null;

  const pct = submission.maxScore > 0
    ? Math.round((submission.totalScore / submission.maxScore) * 100)
    : 0;

  // Group answers by track
  const byTrack = new Map<string, { track: SubmissionDetail["answers"][0]["question"]["track"]; answers: SubmissionDetail["answers"] }>();
  for (const answer of submission.answers) {
    const t = answer.question.track;
    if (!byTrack.has(t.id)) byTrack.set(t.id, { track: t, answers: [] });
    byTrack.get(t.id)!.answers.push(answer);
  }

  const st = STATUS_TAG[submission.followUpStatus];

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/a/audit" className="card-link" style={{ fontSize: 13 }}>← Back to audit leads</Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>{submission.name}</h1>
          <p className="page-sub">
            {submission.company} · {submission.role} · submitted {formatDate(submission.createdAt, true)}
          </p>
        </div>
        <span className={`tag ${st.cls}`}>{st.label}</span>
      </div>

      <div className="detail-grid">
        {/* Main */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Score */}
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Audit score</div>
                <div className="card-sub">Lower means higher need</div>
              </div>
              <span className="td-mono" style={{ fontSize: 22, fontWeight: 600, color: scoreColor(pct) }}>{pct}%</span>
            </div>
            <div style={{ height: 10, background: "var(--bone-2)", borderRadius: 999, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${pct}%`, background: scoreColor(pct), borderRadius: 999, transition: "width .3s" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: "var(--text-3)", marginTop: 6 }}>
              <span>0%</span>
              <span>{submission.totalScore} / {submission.maxScore} points</span>
              <span>100%</span>
            </div>
          </div>

          {/* Recommendations */}
          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Recommendations</div>
                <div className="card-sub">Generated from their answers</div>
              </div>
            </div>
            {submission.recommendations?.length === 0 ? (
              <div className="empty"><div className="empty-title">No recommendations generated.</div></div>
            ) : (
              submission.recommendations.map((r) => (
                <div className="list-item" key={r.id}>
                  <div className="list-body">
                    <div className="list-title">{r.plan?.name ?? r.track.title}</div>
                    <div className="list-sub">{r.track.title} · {r.label}</div>
                  </div>
                  <span className={`tag ${r.scorePct <= 39 ? "tag-danger" : r.scorePct <= 59 ? "tag-warn" : r.scorePct <= 79 ? "tag-info" : "tag-success"}`}>
                    {Math.round(r.scorePct)}%
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Answers by track */}
          {Array.from(byTrack.values()).map(({ track, answers }) => (
            <div className="card card-lg" key={track.id}>
              <div className="card-header">
                <div>
                  <div className="card-title">{track.title}</div>
                  <div className="card-sub">{answers.length} answer{answers.length !== 1 ? "s" : ""}</div>
                </div>
              </div>
              {answers.map((a) => (
                <div className="list-item" key={a.id}>
                  <div className="list-body">
                    <div className="list-title">{a.question.text}</div>
                    <div className="list-sub">→ {a.option.text}</div>
                  </div>
                  <span className="td-mono" style={{ fontSize: 12.5, color: "var(--text-2)" }}>
                    {a.scoreSnapshot} pt{a.scoreSnapshot !== 1 ? "s" : ""}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card card-lg">
            <div className="card-header"><div className="card-title">Lead details</div></div>
            {[
              ["Email", submission.email],
              ["Phone", submission.phone ?? "—"],
              ["Company", submission.company],
              ["Role", submission.role],
              ["Team size", submission.teamSize],
              ["Industry", submission.industry ?? "—"],
              ["Platform", submission.platform ?? "—"],
              ["Webhook", submission.webhookFired ? "Fired" : "Not fired"],
            ].map(([k, v]) => (
              <div className="kv-row" key={k}>
                <span className="k">{k}</span>
                <span className="v">{v}</span>
              </div>
            ))}
            {submission.painPoint && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                <div style={{ fontSize: 12, color: "var(--text-2)", marginBottom: 4 }}>Pain point</div>
                <p style={{ fontSize: 13, lineHeight: 1.55 }}>{submission.painPoint}</p>
              </div>
            )}
          </div>

          <div className="card card-lg">
            <div className="card-header">
              <div>
                <div className="card-title">Follow-up</div>
                <div className="card-sub">Track your outreach</div>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={followUpStatus}
                onChange={(e) => setFollowUpStatus(e.target.value as FollowUpStatus)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_TAG[s].label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea
                className="form-textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this lead..."
              />
            </div>
            <button className="btn btn-primary btn-block" type="button" onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : "Save follow-up"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
