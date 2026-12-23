"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";

type Status = "PENDING_APPROVAL" | "SCHEDULED" | "SENDING" | "SENT" | "SKIPPED" | "FAILED";

interface Occurrence {
  id: string;
  date: string;
  status: Status;
  recipientCount: number;
  failedCount: number;
  error: string | null;
  sentAt: string | null;
}

interface Holiday {
  id: string;
  key: string;
  name: string;
  rule: "FIXED" | "EASTER" | "MOVABLE";
  subject: string;
  content: string;
  inAppMessage: string;
  daysBefore: number;
  enabled: boolean;
  occurrence: Occurrence | null;
}

const STATUS: Record<Status, { label: string; tag: string }> = {
  PENDING_APPROVAL: { label: "Needs approval", tag: "tag-warn" },
  SCHEDULED: { label: "Scheduled", tag: "tag-info" },
  SENDING: { label: "Sending", tag: "tag-info" },
  SENT: { label: "Sent", tag: "tag-success" },
  SKIPPED: { label: "Skipped", tag: "tag-neutral" },
  FAILED: { label: "Failed", tag: "tag-danger" },
};

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const errorOf = (err: unknown, fallback: string) => {
  const msg = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof msg === "string" ? msg : fallback;
};

export default function HolidaysPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [editing, setEditing] = useState<Holiday | null>(null);
  const [dating, setDating] = useState<Holiday | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api
      .get(`/holidays?year=${year}`)
      .then((res) => setHolidays(res.data.holidays))
      .catch(() => toast.error("Could not load the holiday calendar"))
      .finally(() => setLoading(false));
  }, [year]);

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

  const needsDate = holidays.filter((h) => h.rule === "MOVABLE" && h.enabled && !h.occurrence);
  const waiting = holidays.filter((h) => h.occurrence?.status === "PENDING_APPROVAL");
  const scheduled = holidays.filter((h) => h.occurrence?.status === "SCHEDULED" && h.enabled).length;
  const sent = holidays.filter((h) => h.occurrence?.status === "SENT").length;

  if (!allowed) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Holiday greetings</h1>
          <p className="page-sub">
            Greetings that go to every client on Nigerian public holidays, by email and in the app
          </p>
        </div>
        <select
          id="holiday-year"
          className="input"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          aria-label="Year"
        >
          {[thisYear - 1, thisYear, thisYear + 1].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {(needsDate.length > 0 || waiting.length > 0) && (
        <div className="table-wrap" style={{ marginBottom: 16, padding: "12px 16px" }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>Needs your attention</div>
          <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 13.5, lineHeight: 1.7 }}>
            {needsDate.map((h) => (
              <li key={h.id}>
                {h.name} has no date for {year} yet. Add it when the government announces it.
              </li>
            ))}
            {waiting.map((h) => (
              <li key={h.id}>
                {h.name} is set for {fmt(h.occurrence!.date)} and waits for your approval.
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Scheduled</span></div>
          <div className="metric-value">{scheduled}</div>
          <div className="metric-foot">Will send on their own</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Needs approval</span></div>
          <div className="metric-value">{waiting.length}</div>
          <div className="metric-foot">Dates you entered</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Needs a date</span></div>
          <div className="metric-value">{needsDate.length}</div>
          <div className="metric-foot">Moving holidays</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Sent</span></div>
          <div className="metric-value">{sent}</div>
          <div className="metric-foot">In {year}</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Calendar for {year}</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              Fixed dates and Easter send on their own at 8:00 Nigerian time. Eid dates wait for you.
              People who unsubscribed are left out.
            </div>
          </div>
        </div>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading holidays..." />
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Holiday</th><th>Date</th><th>Status</th><th>Greeting</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {holidays.map((h) => {
                const o = h.occurrence;
                const s = o ? STATUS[o.status] : null;
                const open = o && (o.status === "SCHEDULED" || o.status === "PENDING_APPROVAL");
                const sendable = !o || !["SENDING", "SENT"].includes(o.status);
                return (
                  <tr key={h.id} style={h.enabled ? undefined : { opacity: 0.55 }}>
                    <td>
                      <div className="td-primary">{h.name}</div>
                      <div style={{ fontSize: 12, color: "var(--text-2)" }}>
                        {h.rule === "MOVABLE" ? "Date set each year" : h.rule === "EASTER" ? "Follows Easter" : "Fixed date"}
                        {!h.enabled ? " · Off" : ""}
                      </div>
                    </td>
                    <td className="td-mono">{o ? fmt(o.date) : "Not set"}</td>
                    <td>
                      {s ? (
                        <>
                          <span className={`tag ${s.tag}`}>{s.label}</span>
                          {o?.status === "SENT" && (
                            <div style={{ fontSize: 12, color: "var(--text-2)", marginTop: 4 }}>
                              {o.recipientCount.toLocaleString()} sent
                              {o.failedCount ? `, ${o.failedCount} failed` : ""}
                            </div>
                          )}
                          {o?.error && o.status !== "SENT" && (
                            <div style={{ fontSize: 12, color: "var(--text-2)", marginTop: 4 }}>{o.error}</div>
                          )}
                        </>
                      ) : (
                        <span className="tag tag-neutral">Waiting for a date</span>
                      )}
                    </td>
                    <td style={{ maxWidth: 260 }}>
                      <div style={{ fontSize: 13 }}>{h.subject.replace("{{holiday}}", h.name)}</div>
                      <div style={{ fontSize: 12, color: "var(--text-2)" }}>
                        {h.daysBefore === 0 ? "Sent on the day" : `Sent ${h.daysBefore} day${h.daysBefore > 1 ? "s" : ""} before`}
                      </div>
                    </td>
                    <td className="td-actions">
                      {o?.status === "PENDING_APPROVAL" && (
                        <button
                          className="btn btn-primary btn-sm"
                          type="button"
                          disabled={busy === `a${o.id}`}
                          onClick={() => act(`a${o.id}`, () => api.post(`/holidays/occurrences/${o.id}/approve`), "Approved. It will send on the day.")}
                        >
                          Approve
                        </button>
                      )}
                      {o?.status === "FAILED" && (
                        <button
                          className="btn btn-primary btn-sm"
                          type="button"
                          disabled={busy === `r${o.id}`}
                          onClick={() => {
                            if (!confirm("Send this greeting again now? People it already reached may get it twice.")) return;
                            void act(`r${o.id}`, () => api.post(`/holidays/occurrences/${o.id}/retry`), "Sent again");
                          }}
                        >
                          Retry
                        </button>
                      )}
                      {sendable && (
                        <button className="btn btn-ghost btn-sm" type="button" onClick={() => setDating(h)}>
                          {o ? "Change date" : "Set date"}
                        </button>
                      )}
                      <button className="btn btn-ghost btn-sm" type="button" onClick={() => setEditing(h)}>
                        Edit
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        type="button"
                        disabled={busy === `t${h.id}`}
                        onClick={() => act(`t${h.id}`, () => api.post(`/holidays/campaigns/${h.id}/test`), "Test email sent to you")}
                      >
                        Send test
                      </button>
                      {open && (
                        <button
                          className="btn btn-ghost btn-sm"
                          type="button"
                          style={{ color: "var(--signal)" }}
                          disabled={busy === `s${o!.id}`}
                          onClick={() => {
                            if (!confirm(`Skip the ${h.name} greeting for ${year}?`)) return;
                            void act(`s${o!.id}`, () => api.post(`/holidays/occurrences/${o!.id}/skip`), "Skipped");
                          }}
                        >
                          Skip
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {dating && (
        <DateDialog
          holiday={dating}
          year={year}
          onClose={() => setDating(null)}
          onSaved={() => {
            setDating(null);
            load();
          }}
        />
      )}
      {editing && (
        <EditDialog
          holiday={editing}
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

function Modal({ title, onClose, children, foot }: { title: string; onClose: () => void; children: React.ReactNode; foot: React.ReactNode }) {
  return (
    <div className="modal-backdrop open" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <div className="modal-title">{title}</div>
          <button className="icon-btn modal-close" type="button" onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-foot">{foot}</div>
      </div>
    </div>
  );
}

function DateDialog({ holiday, year, onClose, onSaved }: { holiday: Holiday; year: number; onClose: () => void; onSaved: () => void }) {
  const [date, setDate] = useState(holiday.occurrence ? holiday.occurrence.date.slice(0, 10) : `${year}-01-01`);
  const [saving, setSaving] = useState(false);
  const movable = holiday.rule === "MOVABLE";

  const save = async () => {
    setSaving(true);
    try {
      await api.post("/holidays/dates", { campaignId: holiday.id, date });
      toast.success(movable ? "Date saved. Approve it to schedule the greeting." : "Date changed");
      onSaved();
    } catch (err) {
      toast.error(errorOf(err, "Could not save the date"));
      setSaving(false);
    }
  };

  return (
    <Modal
      title={`${holiday.name} date`}
      onClose={onClose}
      foot={
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" type="button" disabled={saving || !date} onClick={save}>
            {saving ? "Saving…" : "Save date"}
          </button>
        </>
      }
    >
      <label className="form-label" htmlFor="holiday-date">Date of the holiday</label>
      <input id="holiday-date" className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <div className="form-hint">
        {movable
          ? "Enter the date the government announces. The greeting waits for your approval before it can send."
          : "Use this if the holiday is observed on a different day, for example the Monday after a weekend."}
      </div>
    </Modal>
  );
}

function EditDialog({ holiday, onClose, onSaved }: { holiday: Holiday; onClose: () => void; onSaved: () => void }) {
  const [subject, setSubject] = useState(holiday.subject);
  const [content, setContent] = useState(holiday.content);
  const [inApp, setInApp] = useState(holiday.inAppMessage);
  const [daysBefore, setDaysBefore] = useState(holiday.daysBefore);
  const [enabled, setEnabled] = useState(holiday.enabled);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await api.patch(`/holidays/campaigns/${holiday.id}`, { subject, content, inAppMessage: inApp, daysBefore, enabled });
      toast.success("Saved");
      onSaved();
    } catch (err) {
      toast.error(errorOf(err, "Could not save"));
      setSaving(false);
    }
  };

  return (
    <Modal
      title={`${holiday.name} greeting`}
      onClose={onClose}
      foot={
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" type="button" disabled={saving} onClick={save}>
            {saving ? "Saving…" : "Save"}
          </button>
        </>
      }
    >
      <div style={{ display: "grid", gap: 14 }}>
        <div>
          <label className="form-label" htmlFor="h-subject">Email subject</label>
          <input id="h-subject" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div>
          <label className="form-label" htmlFor="h-content">Email message (HTML)</label>
          <textarea id="h-content" className="input" rows={8} value={content} onChange={(e) => setContent(e.target.value)} />
          <div className="form-hint">
            You can use {"{{firstName}}"}, {"{{holiday}}"} and {"{{year}}"}. An unsubscribe link is added at the bottom.
          </div>
        </div>
        <div>
          <label className="form-label" htmlFor="h-inapp">In-app message</label>
          <input id="h-inapp" className="input" value={inApp} onChange={(e) => setInApp(e.target.value)} />
        </div>
        <div>
          <label className="form-label" htmlFor="h-days">When to send</label>
          <select id="h-days" className="input" value={daysBefore} onChange={(e) => setDaysBefore(Number(e.target.value))}>
            <option value={0}>On the day, from 8:00</option>
            <option value={1}>1 day before</option>
            <option value={2}>2 days before</option>
            <option value={3}>3 days before</option>
          </select>
        </div>
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13.5 }}>
          <input id="h-enabled" type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Send this greeting
        </label>
      </div>
    </Modal>
  );
}
