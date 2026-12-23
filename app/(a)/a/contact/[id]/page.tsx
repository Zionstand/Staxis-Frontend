"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import {
  ContactMessage,
  ContactStatus,
  CONTACT_STATUS_TAG,
  fmtContactDateTime,
} from "@/lib/contact";

const NEXT_STATUS: { to: ContactStatus; label: string }[] = [
  { to: "REPLIED", label: "Mark replied" },
  { to: "ARCHIVED", label: "Archive" },
  { to: "NEW", label: "Mark unread" },
];

export default function AdminContactDetailPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN", "MODERATOR"]);
  const { id } = useParams<{ id: string }>();
  const [message, setMessage] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api
      .get(`/admin/contact/${id}`)
      .then((r) => {
        setMessage(r.data);
        setNote(r.data.adminNote ?? "");
      })
      .catch(() => setMessage(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!allowed) return;
    load();
  }, [allowed, load]);

  const setStatus = async (status: ContactStatus, withNote = false) => {
    setSaving(true);
    try {
      const { data } = await api.patch(`/admin/contact/${id}/status`, {
        status,
        ...(withNote ? { adminNote: note } : {}),
      });
      setMessage(data);
      toast.success("Updated.");
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Could not update.");
    } finally {
      setSaving(false);
    }
  };

  if (!allowed) return null;

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading message…" />
      </div>
    );
  }

  if (!message) {
    return (
      <>
        <div className="page-header">
          <div>
            <Link href="/a/contact" className="card-link" style={{ fontSize: 13 }}>
              ← Back to messages
            </Link>
            <h1 className="page-title" style={{ marginTop: 6 }}>Message</h1>
          </div>
        </div>
        <div className="card">
          <div className="empty">
            <div className="empty-title">We couldn&apos;t load this message.</div>
            <div className="empty-sub">It may have been removed.</div>
          </div>
        </div>
      </>
    );
  }

  const st = CONTACT_STATUS_TAG[message.status];
  const mailtoHref = `mailto:${message.email}?subject=${encodeURIComponent(
    `Re: your message to Staxis`,
  )}`;

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/a/contact" className="card-link" style={{ fontSize: 13 }}>
            ← Back to messages
          </Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>{message.name}</h1>
          <p className="page-sub">Received {fmtContactDateTime(message.createdAt)}</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className={`tag ${st.cls}`}>{st.label}</span>
          <a href={mailtoHref} className="btn btn-primary btn-sm">Reply by email</a>
        </div>
      </div>

      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "minmax(0,1fr) 300px" }}>
        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Message</div>
              <div className="card-sub">
                From {message.name} · {message.email}
                {message.company ? ` · ${message.company}` : ""}
              </div>
            </div>
          </div>
          <p style={{ whiteSpace: "pre-wrap", fontSize: 15, lineHeight: 1.75, color: "var(--text-1)" }}>
            {message.message}
          </p>
        </div>

        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Manage</div>
              <div className="card-sub">Status & internal note</div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {NEXT_STATUS.filter((a) => a.to !== message.status).map((a) => (
              <button
                key={a.to}
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setStatus(a.to)}
                disabled={saving}
              >
                {a.label}
              </button>
            ))}
          </div>

          <div style={{ marginTop: 16 }}>
            <label
              style={{ fontSize: 12, fontWeight: 600, color: "var(--text-2)", display: "block", marginBottom: 6 }}
            >
              Internal note
            </label>
            <textarea
              className="form-input"
              style={{ width: "100%", minHeight: 90, resize: "vertical" }}
              placeholder="Notes for the team (not sent to the sender)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm btn-block"
              style={{ marginTop: 8 }}
              onClick={() => setStatus(message.status, true)}
              disabled={saving}
            >
              {saving ? "Saving…" : "Save note"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
