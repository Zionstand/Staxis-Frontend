"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";

// People's requests about their own data: access, erasure and the rest. Each is logged with a
// due date (30 days, as the privacy policy promises). Export gathers what we hold; erasure
// removes the person's details but keeps invoices and payment records.

type Type = "ACCESS" | "ERASURE" | "CORRECTION" | "OBJECTION" | "PORTABILITY" | "OTHER";
type Status = "OPEN" | "COMPLETED" | "REFUSED";

interface DataRequest {
  id: string;
  type: Type;
  requesterEmail: string;
  userId: string | null;
  status: Status;
  note: string | null;
  receivedAt: string;
  dueAt: string;
  completedAt: string | null;
}

const TYPES: { value: Type; label: string }[] = [
  { value: "ACCESS", label: "Access (a copy of their data)" },
  { value: "ERASURE", label: "Erasure (delete their data)" },
  { value: "CORRECTION", label: "Correction" },
  { value: "OBJECTION", label: "Objection to processing" },
  { value: "PORTABILITY", label: "Portability" },
  { value: "OTHER", label: "Other" },
];
const TYPE_LABEL = Object.fromEntries(TYPES.map((t) => [t.value, t.label.split(" (")[0]])) as Record<Type, string>;
const STATUS: Record<Status, { label: string; tag: string }> = {
  OPEN: { label: "Open", tag: "tag-warn" },
  COMPLETED: { label: "Done", tag: "tag-success" },
  REFUSED: { label: "Refused", tag: "tag-neutral" },
};

const day = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const daysLeft = (due: string) => Math.ceil((new Date(due).getTime() - Date.now()) / 86_400_000);
const errorOf = (err: unknown, fallback: string) => {
  const msg = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof msg === "string" ? msg : fallback;
};

export default function DataRequestsPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [view, setView] = useState<"OPEN" | "ALL">("OPEN");
  const [rows, setRows] = useState<DataRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [closing, setClosing] = useState<{ row: DataRequest; how: "complete" | "refuse" } | null>(null);
  const [erasing, setErasing] = useState<DataRequest | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api
      .get<DataRequest[]>(`/admin/data-requests${view === "OPEN" ? "?status=OPEN" : ""}`)
      .then((res) => setRows(res.data))
      .catch(() => toast.error("Could not load data requests"))
      .finally(() => setLoading(false));
  }, [view]);
  useEffect(() => {
    if (!allowed) return;
    load();
  }, [allowed, load]);

  const download = async (r: DataRequest) => {
    setBusy(`x${r.id}`);
    try {
      const res = await api.get(`/admin/data-requests/${r.id}/export`);
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `data-request-${r.id.slice(0, 8)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (err) {
      toast.error(errorOf(err, "Could not build the export"));
    } finally {
      setBusy(null);
    }
  };

  const open = rows.filter((r) => r.status === "OPEN");
  const overdue = open.filter((r) => daysLeft(r.dueAt) < 0).length;

  if (!allowed) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Data requests</h1>
          <p className="page-sub">People asking for a copy of their data, or for it to be deleted. Answer each within 30 days.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <select className="input" value={view} onChange={(e) => setView(e.target.value as "OPEN" | "ALL")} aria-label="Show">
            <option value="OPEN">Open only</option>
            <option value="ALL">All requests</option>
          </select>
          <button className="btn btn-primary" type="button" onClick={() => setCreating(true)}>Log a request</button>
        </div>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Open</span></div>
          <div className="metric-value">{open.length}</div>
          <div className="metric-foot">Waiting for an answer</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Overdue</span></div>
          <div className="metric-value" style={overdue ? { color: "var(--signal)" } : undefined}>{overdue}</div>
          <div className="metric-foot">Past the 30 day limit</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading requests..." />
          </div>
        ) : rows.length === 0 ? (
          <div style={{ padding: "32px 20px", color: "var(--text-2)", fontSize: 14 }}>
            {view === "OPEN" ? "No open requests." : "No requests logged yet."}
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Person</th><th>Request</th><th>Due</th><th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const left = daysLeft(r.dueAt);
                return (
                  <tr key={r.id}>
                    <td>
                      <div className="td-primary">{r.requesterEmail}</div>
                      <div style={{ fontSize: 12, color: "var(--text-2)" }}>
                        {r.userId ? "Has an account" : "No account found"} · received {day(r.receivedAt)}
                      </div>
                    </td>
                    <td>
                      {TYPE_LABEL[r.type]}
                      {r.note && <div style={{ fontSize: 12, color: "var(--text-2)", maxWidth: 260 }}>{r.note}</div>}
                    </td>
                    <td className="td-mono">
                      {day(r.dueAt)}
                      {r.status === "OPEN" && (
                        <div style={{ fontSize: 12, color: left < 0 ? "var(--signal)" : "var(--text-2)" }}>
                          {left < 0 ? `${-left} days overdue` : `${left} days left`}
                        </div>
                      )}
                    </td>
                    <td><span className={`tag ${STATUS[r.status].tag}`}>{STATUS[r.status].label}</span></td>
                    <td className="td-actions">
                      <button className="btn btn-ghost btn-sm" type="button" disabled={busy === `x${r.id}`} onClick={() => download(r)}>
                        Download data
                      </button>
                      {r.status === "OPEN" && r.userId && r.type === "ERASURE" && (
                        <button className="btn btn-primary btn-sm" type="button" onClick={() => setErasing(r)}>Erase</button>
                      )}
                      {r.status === "OPEN" && (
                        <>
                          <button className="btn btn-ghost btn-sm" type="button" onClick={() => setClosing({ row: r, how: "complete" })}>Mark done</button>
                          <button className="btn btn-ghost btn-sm" type="button" style={{ color: "var(--signal)" }} onClick={() => setClosing({ row: r, how: "refuse" })}>Refuse</button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {creating && <CreateDialog onClose={() => setCreating(false)} onSaved={() => { setCreating(false); load(); }} />}
      {closing && <CloseDialog {...closing} onClose={() => setClosing(null)} onSaved={() => { setClosing(null); load(); }} />}
      {erasing && <EraseDialog row={erasing} onClose={() => setErasing(null)} onSaved={() => { setErasing(null); load(); }} />}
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

function CreateDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [email, setEmail] = useState("");
  const [type, setType] = useState<Type>("ACCESS");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    try {
      await api.post("/admin/data-requests", { email: email.trim(), type, ...(note.trim() ? { note: note.trim() } : {}) });
      toast.success("Request logged. The 30 day clock has started.");
      onSaved();
    } catch (err) {
      toast.error(errorOf(err, "Could not log the request"));
      setSaving(false);
    }
  };
  return (
    <Modal
      title="Log a data request"
      onClose={onClose}
      foot={
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" type="button" disabled={saving || !email.includes("@")} onClick={save}>{saving ? "Saving..." : "Log request"}</button>
        </>
      }
    >
      <label className="form-label" htmlFor="dr-email">Email of the person</label>
      <input id="dr-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} />
      <label className="form-label" htmlFor="dr-type" style={{ marginTop: 12 }}>What they asked for</label>
      <select id="dr-type" className="input" value={type} onChange={(e) => setType(e.target.value as Type)}>
        {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
      </select>
      <label className="form-label" htmlFor="dr-note" style={{ marginTop: 12 }}>Note (optional)</label>
      <textarea id="dr-note" className="input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} />
    </Modal>
  );
}

function CloseDialog({ row, how, onClose, onSaved }: { row: DataRequest; how: "complete" | "refuse"; onClose: () => void; onSaved: () => void }) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    try {
      await api.post(`/admin/data-requests/${row.id}/${how}`, note.trim() ? { note: note.trim() } : {});
      toast.success(how === "complete" ? "Marked done" : "Marked refused");
      onSaved();
    } catch (err) {
      toast.error(errorOf(err, "Could not save"));
      setSaving(false);
    }
  };
  return (
    <Modal
      title={how === "complete" ? "Mark this request done" : "Refuse this request"}
      onClose={onClose}
      foot={
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" type="button" disabled={saving} onClick={save}>{saving ? "Saving..." : how === "complete" ? "Mark done" : "Refuse"}</button>
        </>
      }
    >
      <p style={{ fontSize: 14, marginTop: 0 }}>
        {how === "complete"
          ? `Record that ${row.requesterEmail} has been answered. Send them the answer yourself first.`
          : `Record why ${row.requesterEmail}'s request is not being carried out, for example because a law makes us keep the records. Tell them the reason yourself.`}
      </p>
      <label className="form-label" htmlFor="dr-close-note">Note for the record</label>
      <textarea id="dr-close-note" className="input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} />
    </Modal>
  );
}

function EraseDialog({ row, onClose, onSaved }: { row: DataRequest; onClose: () => void; onSaved: () => void }) {
  const [typed, setTyped] = useState("");
  const [saving, setSaving] = useState(false);
  const ok = typed.trim().toLowerCase() === row.requesterEmail.toLowerCase();
  const save = async () => {
    setSaving(true);
    try {
      await api.post(`/admin/data-requests/${row.id}/erase`, {});
      toast.success("Erased and marked done");
      onSaved();
    } catch (err) {
      toast.error(errorOf(err, "Could not erase this account"));
      setSaving(false);
    }
  };
  return (
    <Modal
      title="Erase this person's data"
      onClose={onClose}
      foot={
        <>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" type="button" disabled={!ok || saving} onClick={save}>{saving ? "Erasing..." : "Erase for good"}</button>
        </>
      }
    >
      <p style={{ fontSize: 14, marginTop: 0 }}>
        This removes their name, email, phone, address, sign-in and notifications, and cannot be undone. Invoices and payment
        records stay, tied to an anonymous account, because the law requires them. Team members must be removed from the team first.
        Download their data first if they also asked for a copy.
      </p>
      <label className="form-label" htmlFor="dr-erase">Type {row.requesterEmail} to confirm</label>
      <input id="dr-erase" className="input" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
    </Modal>
  );
}
