"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";

interface Plan { id: string; name: string; price: number }
interface Track { id: string; title: string; label: string; color: string; plans: Plan[] }
interface Threshold {
  id: string; trackId: string; planId: string | null;
  minScore: number; maxScore: number; label: string; order: number;
  track: { id: string; title: string; label: string; color: string };
  plan: Plan | null;
}
interface ThresholdForm {
  trackId: string; planId: string; minScore: string; maxScore: string; label: string;
}

const EMPTY_FORM: ThresholdForm = { trackId: "", planId: "", minScore: "", maxScore: "", label: "" };
const BAND_COLORS = ["var(--signal)", "var(--warn)", "var(--info)", "var(--success)", "#8B5CF6", "#5A8FDB"];

function ScoreRangeBar({ thresholds }: { thresholds: Threshold[] }) {
  const sorted = [...thresholds].sort((a, b) => a.minScore - b.minScore);
  return (
    <div style={{ marginTop: 12, marginBottom: 4 }}>
      <div style={{ display: "flex", height: 18, background: "var(--bone-2)", borderRadius: 999, overflow: "hidden" }}>
        {sorted.map((t, i) => (
          <div
            key={t.id}
            title={`${t.minScore}–${t.maxScore}%: ${t.label}`}
            style={{
              width: `${t.maxScore - t.minScore}%`,
              marginLeft: i === 0 ? `${t.minScore}%` : 0,
              background: BAND_COLORS[i % BAND_COLORS.length],
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--text-3)", marginTop: 3 }}>
        <span>0%</span><span>50%</span><span>100%</span>
      </div>
    </div>
  );
}

export default function ThresholdsPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [thresholds, setThresholds] = useState<Threshold[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ThresholdForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, pRes] = await Promise.all([api.get("/audit/thresholds"), api.get("/plans")]);
      setThresholds(tRes.data);
      setTracks(pRes.data);
    } catch {
      toast.error("Failed to load thresholds");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!allowed) return;
    load();
  }, [allowed, load]);

  const byTrack = tracks.map((track) => ({
    track,
    thresholds: thresholds.filter((t) => t.trackId === track.id).sort((a, b) => a.minScore - b.minScore),
  }));
  const trackPlans = tracks.find((t) => t.id === form.trackId)?.plans ?? [];

  function openAdd(trackId?: string) {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, trackId: trackId ?? "" });
    setDialogOpen(true);
  }
  function openEdit(t: Threshold) {
    setEditingId(t.id);
    setForm({
      trackId: t.trackId,
      planId: t.planId ?? "none",
      minScore: String(t.minScore),
      maxScore: String(t.maxScore),
      label: t.label,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    const min = Number(form.minScore);
    const max = Number(form.maxScore);
    if (!form.trackId) return toast.error("Select a track");
    if (!form.label.trim()) return toast.error("Label is required");
    if (isNaN(min) || isNaN(max) || min < 0 || max > 100 || min >= max)
      return toast.error("Score range must be valid (0–100, min < max)");

    setSaving(true);
    try {
      const planId = form.planId && form.planId !== "none" ? form.planId : undefined;
      if (editingId) {
        const res = await api.patch(`/audit/thresholds/${editingId}`, {
          planId, minScore: min, maxScore: max, label: form.label.trim(),
        });
        setThresholds((prev) => prev.map((t) => (t.id === editingId ? { ...t, ...res.data } : t)));
        toast.success("Threshold updated");
      } else {
        const res = await api.post("/audit/thresholds", {
          trackId: form.trackId, planId, minScore: min, maxScore: max, label: form.label.trim(),
        });
        setThresholds((prev) => [...prev, res.data]);
        toast.success("Threshold created");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save threshold");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(t: Threshold) {
    if (!confirm(`Delete the "${t.label}" band (${t.minScore}–${t.maxScore}%)?`)) return;
    setDeletingId(t.id);
    try {
      await api.delete(`/audit/thresholds/${t.id}`);
      setThresholds((prev) => prev.filter((x) => x.id !== t.id));
      toast.success("Threshold deleted");
    } catch {
      toast.error("Failed to delete threshold");
    } finally {
      setDeletingId(null);
    }
  }

  if (!allowed) return null;

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading thresholds..." />
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/a/audit" className="card-link" style={{ fontSize: 13 }}>← Back to audit leads</Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>Score thresholds</h1>
          <p className="page-sub">Map audit score ranges to a recommended plan, per track</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => openAdd()}>
          <svg viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          New threshold
        </button>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Thresholds</span></div>
          <div className="metric-value">{thresholds.length}</div>
          <div className="metric-foot">Across all tracks</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Tracks</span></div>
          <div className="metric-value">{tracks.length}</div>
          <div className="metric-foot">Configurable</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Mapped to a Plan</span></div>
          <div className="metric-value" style={{ color: "var(--success)" }}>{thresholds.filter((t) => t.planId).length}</div>
          <div className="metric-foot">Recommend a plan</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Unmapped</span></div>
          <div className="metric-value">{thresholds.filter((t) => !t.planId).length}</div>
          <div className="metric-foot">Label only</div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 24 }}>
        {byTrack.map(({ track, thresholds: rows }) => (
          <div className="card card-lg" key={track.id}>
            <div className="card-header">
              <div>
                <div className="card-title">{track.title}</div>
                <div className="card-sub">
                  {rows.length} band{rows.length !== 1 ? "s" : ""} · lower score means higher need
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => openAdd(track.id)}>
                + Add band
              </button>
            </div>

            {rows.length === 0 ? (
              <div className="empty">
                <div className="empty-title">No thresholds for this track.</div>
                <div className="empty-sub">Add a band so audit results recommend a plan.</div>
              </div>
            ) : (
              <>
                <ScoreRangeBar thresholds={rows} />
                <div style={{ marginTop: 12 }}>
                  {rows.map((t, i) => (
                    <div className="list-item" key={t.id}>
                      <div
                        className="list-icon"
                        style={{ background: BAND_COLORS[i % BAND_COLORS.length], color: "#fff" }}
                      >
                        <span style={{ fontSize: 10, fontWeight: 700 }}>{i + 1}</span>
                      </div>
                      <div className="list-body">
                        <div className="list-title">{t.label}</div>
                        <div className="list-sub">
                          {t.minScore}–{t.maxScore}% · {t.plan ? `→ ${t.plan.name}` : "no plan mapped"}
                        </div>
                      </div>
                      <div className="td-actions">
                        <button className="btn btn-ghost btn-sm" type="button" onClick={() => openEdit(t)}>Edit</button>
                        <button
                          className="btn btn-ghost btn-sm"
                          type="button"
                          style={{ color: "var(--signal)" }}
                          disabled={deletingId === t.id}
                          onClick={() => handleDelete(t)}
                        >
                          {deletingId === t.id ? "…" : "Delete"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Add / edit modal */}
      <div
        className={`modal-backdrop${dialogOpen ? " open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget && !saving) setDialogOpen(false); }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">{editingId ? "Edit threshold" : "New threshold"}</div>
            <button className="icon-btn modal-close" type="button" onClick={() => setDialogOpen(false)} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Track <span className="req">*</span></label>
              <select
                className="form-select"
                value={form.trackId}
                disabled={!!editingId}
                onChange={(e) => setForm({ ...form, trackId: e.target.value, planId: "" })}
              >
                <option value="">Select a track…</option>
                {tracks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
              {editingId && <div className="form-hint">Track can&apos;t be changed after creation.</div>}
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Min score % <span className="req">*</span></label>
                <input
                  className="form-input" type="number" min={0} max={100}
                  value={form.minScore}
                  onChange={(e) => setForm({ ...form, minScore: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Max score % <span className="req">*</span></label>
                <input
                  className="form-input" type="number" min={0} max={100}
                  value={form.maxScore}
                  onChange={(e) => setForm({ ...form, maxScore: e.target.value })}
                  placeholder="40"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Label <span className="req">*</span></label>
              <input
                className="form-input"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="High need"
              />
              <div className="form-hint">Shown to the lead with their result.</div>
            </div>

            <div className="form-group">
              <label className="form-label">Recommended plan</label>
              <select
                className="form-select"
                value={form.planId}
                onChange={(e) => setForm({ ...form, planId: e.target.value })}
                disabled={!form.trackId}
              >
                <option value="none">No plan (label only)</option>
                {trackPlans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              {!form.trackId && <div className="form-hint">Pick a track first.</div>}
            </div>
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" type="button" onClick={() => setDialogOpen(false)}>Cancel</button>
            <button className="btn btn-primary" type="button" onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : editingId ? "Save changes" : "Create threshold"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
