"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import {
  EMPLOYMENT_LABEL,
  WORK_MODE_LABEL,
  type EmploymentType,
  type JobOpening,
  type JobStatus,
  type WorkMode,
} from "@/lib/careers-api";

const STATUS: Record<JobStatus, { label: string; tag: string }> = {
  DRAFT: { label: "Draft", tag: "tag-neutral" },
  PUBLISHED: { label: "Published", tag: "tag-success" },
  CLOSED: { label: "Closed", tag: "tag-warn" },
};

const dateOf = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "None";

const errorOf = (err: unknown, fallback: string) => {
  const msg = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  if (Array.isArray(msg) && msg.length) return String(msg[0]);
  return typeof msg === "string" ? msg : fallback;
};

export default function CareersAdminPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [roles, setRoles] = useState<JobOpening[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [editing, setEditing] = useState<JobOpening | "new" | null>(null);

  const load = useCallback(() => {
    api
      .get("/a/careers")
      .then((res) => setRoles(res.data.openings))
      .catch(() => toast.error("Could not load the roles"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!allowed) return;
    load();
  }, [allowed, load]);

  const act = async (key: string, run: () => Promise<unknown>, done: string) => {
    setBusy(key);
    try {
      await run();
      toast.success(done);
      load();
    } catch (err) {
      toast.error(errorOf(err, "That did not work. Please try again."));
    } finally {
      setBusy(null);
    }
  };

  const published = roles.filter((r) => r.status === "PUBLISHED").length;
  const drafts = roles.filter((r) => r.status === "DRAFT").length;

  if (!allowed) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Careers</h1>
          <p className="page-sub">Roles shown on the public careers page</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => setEditing("new")}>
          <svg viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          New role
        </button>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Published</span></div>
          <div className="metric-value">{published}</div>
          <div className="metric-foot">Visible on the site</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Drafts</span></div>
          <div className="metric-value">{drafts}</div>
          <div className="metric-foot">Not yet public</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Closed</span></div>
          <div className="metric-value">{roles.filter((r) => r.status === "CLOSED").length}</div>
          <div className="metric-foot">No longer hiring</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">All roles</span></div>
          <div className="metric-value">{roles.length}</div>
          <div className="metric-foot">Including drafts</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Roles</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              Changes show on the public page within a minute. Applications go to the email on each role.
            </div>
          </div>
        </div>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading roles..." />
          </div>
        ) : roles.length === 0 ? (
          <div className="empty">
            <div className="empty-title">No roles yet</div>
            <div className="empty-sub">Add a role, then publish it to show it on the careers page.</div>
            <button className="btn btn-primary btn-sm" type="button" style={{ marginTop: 12 }} onClick={() => setEditing("new")}>
              Add the first role
            </button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Role</th><th>Team and place</th><th>Status</th><th>Apply by</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((r) => {
                const s = STATUS[r.status];
                const live = r.status === "PUBLISHED";
                return (
                  <tr key={r.id}>
                    <td>
                      <div className="td-primary">{r.title}</div>
                      <div style={{ fontSize: 12, color: "var(--text-2)" }}>
                        {EMPLOYMENT_LABEL[r.employmentType]} · {WORK_MODE_LABEL[r.workMode]}
                      </div>
                    </td>
                    <td>
                      <div>{r.department}</div>
                      <div style={{ fontSize: 12, color: "var(--text-2)" }}>{r.location}</div>
                    </td>
                    <td><span className={`tag ${s.tag}`}>{s.label}</span></td>
                    <td className="td-mono">{dateOf(r.closesAt)}</td>
                    <td className="td-actions">
                      {live ? (
                        <>
                          <a className="btn btn-ghost btn-sm" href={`/careers/${r.slug}`} target="_blank" rel="noreferrer">View</a>
                          <button className="btn btn-ghost btn-sm" type="button" disabled={busy === `u${r.id}`}
                            onClick={() => act(`u${r.id}`, () => api.patch(`/a/careers/${r.id}/unpublish`), "Moved back to draft")}>
                            Unpublish
                          </button>
                          <button className="btn btn-ghost btn-sm" type="button" disabled={busy === `c${r.id}`}
                            onClick={() => {
                              if (!confirm(`Close "${r.title}"? It will leave the careers page.`)) return;
                              void act(`c${r.id}`, () => api.patch(`/a/careers/${r.id}/close`), "Role closed");
                            }}>
                            Close
                          </button>
                        </>
                      ) : (
                        <button className="btn btn-primary btn-sm" type="button" disabled={busy === `p${r.id}`}
                          onClick={() => act(`p${r.id}`, () => api.patch(`/a/careers/${r.id}/publish`), "Published. It will show within a minute.")}>
                          {r.status === "CLOSED" ? "Reopen" : "Publish"}
                        </button>
                      )}
                      <button className="btn btn-ghost btn-sm" type="button" onClick={() => setEditing(r)}>Edit</button>
                      <button className="btn btn-ghost btn-sm" type="button" style={{ color: "var(--signal)" }} disabled={busy === `d${r.id}`}
                        onClick={() => {
                          if (!confirm(`Delete "${r.title}"? This cannot be undone.`)) return;
                          void act(`d${r.id}`, () => api.delete(`/a/careers/${r.id}`), "Role deleted");
                        }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <RoleDialog
          role={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

function RoleDialog({ role, onClose, onSaved }: { role: JobOpening | null; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(role?.title ?? "");
  const [department, setDepartment] = useState(role?.department ?? "");
  const [location, setLocation] = useState(role?.location ?? "Lagos");
  const [workMode, setWorkMode] = useState<WorkMode>(role?.workMode ?? "ONSITE");
  const [type, setType] = useState<EmploymentType>(role?.employmentType ?? "FULL_TIME");
  const [summary, setSummary] = useState(role?.summary ?? "");
  const [description, setDescription] = useState(role?.description ?? "");
  const [responsibilities, setResponsibilities] = useState((role?.responsibilities ?? []).join("\n"));
  const [requirements, setRequirements] = useState((role?.requirements ?? []).join("\n"));
  const [applyEmail, setApplyEmail] = useState(role?.applyEmail ?? "");
  const [closesAt, setClosesAt] = useState(role?.closesAt ? role.closesAt.slice(0, 10) : "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const body = {
      title,
      department,
      location,
      workMode,
      employmentType: type,
      summary,
      description,
      responsibilities: lines(responsibilities),
      requirements: lines(requirements),
      applyEmail: applyEmail.trim() || null,
      closesAt: closesAt || null,
    };
    try {
      if (role) await api.patch(`/a/careers/${role.id}`, body);
      else await api.post("/a/careers", body);
      toast.success(role ? "Saved" : "Role added as a draft. Publish it when it is ready.");
      onSaved();
    } catch (err) {
      toast.error(errorOf(err, "Could not save the role"));
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop open" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={role ? "Edit role" : "New role"}>
        <div className="modal-header">
          <div className="modal-title">{role ? "Edit role" : "New role"}</div>
          <button className="icon-btn modal-close" type="button" onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="modal-body" style={{ maxHeight: "70vh", overflowY: "auto" }}>
          <div style={{ display: "grid", gap: 14 }}>
            <div>
              <label className="form-label" htmlFor="c-title">Job title</label>
              <input id="c-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
            </div>
            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
              <div>
                <label className="form-label" htmlFor="c-dept">Team</label>
                <input id="c-dept" className="input" value={department} onChange={(e) => setDepartment(e.target.value)} maxLength={80} />
              </div>
              <div>
                <label className="form-label" htmlFor="c-loc">Location</label>
                <input id="c-loc" className="input" value={location} onChange={(e) => setLocation(e.target.value)} maxLength={80} />
              </div>
              <div>
                <label className="form-label" htmlFor="c-mode">Where you work</label>
                <select id="c-mode" className="input" value={workMode} onChange={(e) => setWorkMode(e.target.value as WorkMode)}>
                  {(Object.keys(WORK_MODE_LABEL) as WorkMode[]).map((m) => <option key={m} value={m}>{WORK_MODE_LABEL[m]}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label" htmlFor="c-type">Type</label>
                <select id="c-type" className="input" value={type} onChange={(e) => setType(e.target.value as EmploymentType)}>
                  {(Object.keys(EMPLOYMENT_LABEL) as EmploymentType[]).map((m) => <option key={m} value={m}>{EMPLOYMENT_LABEL[m]}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="form-label" htmlFor="c-summary">One-line summary</label>
              <input id="c-summary" className="input" value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={300} />
              <div className="form-hint">Shown in the list and in search results.</div>
            </div>
            <div>
              <label className="form-label" htmlFor="c-desc">About the role</label>
              <textarea id="c-desc" className="input" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} />
              <div className="form-hint">Plain text. Leave a blank line between paragraphs.</div>
            </div>
            <div>
              <label className="form-label" htmlFor="c-resp">What you will do</label>
              <textarea id="c-resp" className="input" rows={4} value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} />
              <div className="form-hint">One item per line.</div>
            </div>
            <div>
              <label className="form-label" htmlFor="c-req">What we are looking for</label>
              <textarea id="c-req" className="input" rows={4} value={requirements} onChange={(e) => setRequirements(e.target.value)} />
              <div className="form-hint">One item per line.</div>
            </div>
            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
              <div>
                <label className="form-label" htmlFor="c-email">Apply by email to</label>
                <input id="c-email" className="input" type="email" value={applyEmail} onChange={(e) => setApplyEmail(e.target.value)} placeholder="Company support email" />
              </div>
              <div>
                <label className="form-label" htmlFor="c-close">Closes on</label>
                <input id="c-close" className="input" type="date" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" type="button" disabled={saving} onClick={save}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
