"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";

interface Broadcast {
  id: string;
  subject: string;
  recipientCount: number;
  sentAt: string;
  sentBy: { firstName: string; lastName: string; email: string } | null;
  content: string;
  targetTracks: { id: string; label: string; color: string }[];
}

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function BroadcastPage() {
  useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Broadcast | null>(null);
  const [selectedContent, setSelectedContent] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    api
      .get("/broadcast")
      .then((res) => setBroadcasts(res.data.broadcasts))
      .catch(() => toast.error("Failed to load broadcasts"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) {
      setSelectedContent("");
      return;
    }

    setSelectedContent(sanitizeBroadcastHtml(selected.content));
  }, [selected]);

  const handleDelete = async (b: Broadcast) => {
    if (!confirm(`Delete the broadcast "${b.subject}"? This cannot be undone.`)) return;
    setDeletingId(b.id);
    try {
      await api.delete(`/broadcast/${b.id}`);
      setBroadcasts((prev) => prev.filter((x) => x.id !== b.id));
      toast.success("Broadcast deleted");
    } catch {
      toast.error("Failed to delete broadcast");
    } finally {
      setDeletingId(null);
    }
  };

  const totalReach = broadcasts.reduce((s, b) => s + (b.recipientCount ?? 0), 0);
  const lastSent = broadcasts[0]?.sentAt;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Broadcast</h1>
          <p className="page-sub">Email announcements sent to your users</p>
        </div>
        <Link href="/a/broadcast/new" className="btn btn-primary">
          <svg viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          New broadcast
        </Link>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Broadcasts Sent</span></div>
          <div className="metric-value">{broadcasts.length}</div>
          <div className="metric-foot">All time</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Total Reach</span></div>
          <div className="metric-value">{totalReach.toLocaleString()}</div>
          <div className="metric-foot">Recipients across all sends</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Avg Recipients</span></div>
          <div className="metric-value">
            {broadcasts.length ? Math.round(totalReach / broadcasts.length).toLocaleString() : 0}
          </div>
          <div className="metric-foot">Per broadcast</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Last Sent</span></div>
          <div className="metric-value" style={{ fontSize: 18 }}>{lastSent ? fmtDate(lastSent) : "—"}</div>
          <div className="metric-foot">Most recent send</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Sent broadcasts</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              History and recipient counts
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading broadcasts..." />
          </div>
        ) : broadcasts.length === 0 ? (
          <div className="empty">
            <div className="empty-title">No broadcasts sent yet</div>
            <div className="empty-sub">
              Send your first broadcast email to notify all or selected users.
            </div>
            <Link href="/a/broadcast/new" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>
              Create broadcast
            </Link>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Subject</th><th>Audience</th><th>Recipients</th><th>Sent by</th><th>Sent</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {broadcasts.map((b) => (
                <tr key={b.id}>
                  <td><div className="td-primary">{b.subject}</div></td>
                  <td>
                    {b.targetTracks?.length ? (
                      <span style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {b.targetTracks.map((t) => (
                          <span className="tag tag-neutral" key={t.id}>{t.label}</span>
                        ))}
                      </span>
                    ) : (
                      <span className="tag tag-info">All users</span>
                    )}
                  </td>
                  <td className="td-mono">{(b.recipientCount ?? 0).toLocaleString()}</td>
                  <td>{b.sentBy ? `${b.sentBy.firstName} ${b.sentBy.lastName}` : "—"}</td>
                  <td className="td-mono">{fmtDate(b.sentAt)}</td>
                  <td className="td-actions">
                    <button className="btn btn-ghost btn-sm" type="button" onClick={() => setSelected(b)}>
                      View
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      type="button"
                      style={{ color: "var(--signal)" }}
                      disabled={deletingId === b.id}
                      onClick={() => handleDelete(b)}
                    >
                      {deletingId === b.id ? "…" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* View modal */}
      <div
        className={`modal-backdrop${selected ? " open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">{selected?.subject}</div>
            <button className="icon-btn modal-close" type="button" onClick={() => setSelected(null)} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="modal-body">
            {selected && (
              <>
                <div className="form-hint" style={{ marginBottom: 12 }}>
                  Sent {fmtDate(selected.sentAt)} to {(selected.recipientCount ?? 0).toLocaleString()} recipient
                  {selected.recipientCount === 1 ? "" : "s"}
                  {selected.sentBy ? ` by ${selected.sentBy.firstName} ${selected.sentBy.lastName}` : ""}.
                </div>
                <div
                  style={{
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r-sm)",
                    padding: 16,
                    background: "var(--bone-2)",
                    fontSize: 13.5,
                    lineHeight: 1.6,
                    maxHeight: 360,
                    overflowY: "auto",
                  }}
                  dangerouslySetInnerHTML={{ __html: selectedContent }}
                />
              </>
            )}
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" type="button" onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      </div>
    </>
  );
}

function sanitizeBroadcastHtml(html: string) {
  if (typeof window === "undefined") return "";

  const template = document.createElement("template");
  template.innerHTML = html;

  const allowedTags = new Set([
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "a",
    "img",
    "ul",
    "ol",
    "li",
    "blockquote",
    "code",
    "pre",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "span",
    "div",
  ]);

  const allowedAttributes: Record<string, Set<string>> = {
    a: new Set(["href", "target", "rel", "class", "style"]),
    img: new Set(["src", "alt", "title", "class", "style"]),
    p: new Set(["class", "style"]),
    span: new Set(["class", "style"]),
    div: new Set(["class", "style"]),
    blockquote: new Set(["class", "style"]),
    pre: new Set(["class", "style"]),
    code: new Set(["class", "style"]),
    ul: new Set(["class", "style"]),
    ol: new Set(["class", "style"]),
    li: new Set(["class", "style"]),
    h1: new Set(["class", "style"]),
    h2: new Set(["class", "style"]),
    h3: new Set(["class", "style"]),
    h4: new Set(["class", "style"]),
    h5: new Set(["class", "style"]),
    h6: new Set(["class", "style"]),
  };

  const elements = Array.from(template.content.querySelectorAll("*"));
  for (const node of elements) {
    const tag = node.tagName.toLowerCase();

    if (!allowedTags.has(tag)) {
      const parent = node.parentNode;
      if (!parent) continue;
      while (node.firstChild) {
        parent.insertBefore(node.firstChild, node);
      }
      parent.removeChild(node);
      continue;
    }

    for (const attr of Array.from(node.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim();
      const allowed = allowedAttributes[tag] ?? new Set<string>();

      if (name.startsWith("on") || name === "srcdoc") {
        node.removeAttribute(attr.name);
        continue;
      }

      if (!allowed.has(name)) {
        node.removeAttribute(attr.name);
        continue;
      }

      if (name === "href" || name === "src") {
        const safeUrl = /^(https?:|mailto:|tel:|\/|data:image\/)/i.test(value);
        if (!safeUrl) {
          node.removeAttribute(attr.name);
        }
      }

      if (name === "style") {
        const unsafeStyle = /(url\s*\(|expression\s*\(|javascript:)/i.test(value);
        if (unsafeStyle) {
          node.removeAttribute(attr.name);
        }
      }
    }

    if (tag === "a") {
      node.setAttribute("rel", "noopener noreferrer");
    }
  }

  return template.innerHTML;
}
