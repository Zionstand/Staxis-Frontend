"use client";

import React, { useEffect, useState } from "react";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import type { SeoData } from "@/lib/seo";

// Every public page that actually calls fetchSeo(slug). Keep in sync when new
// marketing routes are added — a slug listed here that no page reads is a
// control that does nothing.
const KNOWN_PAGES: { slug: string; pageLabel: string; path: string }[] = [
  { slug: "home", pageLabel: "Home page", path: "/" },
  { slug: "about", pageLabel: "About", path: "/about" },
  { slug: "contact", pageLabel: "Contact", path: "/contact" },
  { slug: "on-demand", pageLabel: "On-demand catalog", path: "/on-demand" },
  { slug: "solution-business-it", pageLabel: "Solution · Business IT", path: "/solutions/business-it" },
  { slug: "solution-digital-systems", pageLabel: "Solution · Digital Systems", path: "/solutions/digital-systems" },
  { slug: "solution-data-analytics", pageLabel: "Solution · Data & Analytics", path: "/solutions/data-analytics" },
  { slug: "solution-ai-operations", pageLabel: "Solution · AI Operations", path: "/solutions/ai-operations" },
  { slug: "case-studies", pageLabel: "Client stories", path: "/case-studies" },
  { slug: "careers", pageLabel: "Careers", path: "/careers" },
  { slug: "privacy", pageLabel: "Privacy policy", path: "/privacy" },
  { slug: "terms", pageLabel: "Terms of service", path: "/terms" },
  { slug: "sla", pageLabel: "SLA agreement", path: "/sla" },
  { slug: "ndpr", pageLabel: "NDPR compliance", path: "/ndpr" },
];

const blankForm = (pageLabel: string) => ({
  pageLabel,
  title: "",
  description: "",
  keywords: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  twitterCard: "summary_large_image",
  noIndex: false,
});

type SeoRecord = Partial<SeoData> & { slug: string; pageLabel: string };

export default function AdminSeoPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [records, setRecords] = useState<Record<string, SeoRecord>>({});
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<{ open: boolean; slug: string; pageLabel: string }>({
    open: false, slug: "", pageLabel: "",
  });
  const [form, setForm] = useState(blankForm(""));
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await api.get<SeoRecord[]>("/admin/seo");
      const map: Record<string, SeoRecord> = {};
      for (const r of res.data) map[r.slug] = r;
      setRecords(map);
    } catch {
      toast.error("Failed to load SEO settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!allowed) return;
    fetchAll();
  }, [allowed]);

  const openEdit = (slug: string, pageLabel: string) => {
    const existing = records[slug];
    setForm({
      pageLabel: existing?.pageLabel ?? pageLabel,
      title: existing?.title ?? "",
      description: existing?.description ?? "",
      keywords: existing?.keywords?.join(", ") ?? "",
      ogTitle: existing?.ogTitle ?? "",
      ogDescription: existing?.ogDescription ?? "",
      ogImage: existing?.ogImage ?? "",
      twitterCard: existing?.twitterCard ?? "summary_large_image",
      noIndex: existing?.noIndex ?? false,
    });
    setDialog({ open: true, slug, pageLabel });
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.patch(`/admin/seo/${dialog.slug}`, {
        ...form,
        keywords: form.keywords.split(",").map((k) => k.trim()).filter(Boolean),
        ogTitle: form.ogTitle || undefined,
        ogDescription: form.ogDescription || undefined,
        ogImage: form.ogImage || undefined,
      });
      toast.success("SEO settings saved");
      setDialog((p) => ({ ...p, open: false }));
      fetchAll();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const configured = KNOWN_PAGES.filter((p) => records[p.slug]?.title).length;
  const noIndexed = KNOWN_PAGES.filter((p) => records[p.slug]?.noIndex).length;

  if (!allowed) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">SEO</h1>
          <p className="page-sub">Meta tags, Open Graph, and Twitter cards for each public page</p>
        </div>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Public Pages</span></div>
          <div className="metric-value">{KNOWN_PAGES.length}</div>
          <div className="metric-foot">Managed here</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Configured</span></div>
          <div className="metric-value" style={{ color: "var(--success)" }}>{configured}</div>
          <div className="metric-foot">Have a custom title</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Using Fallback</span></div>
          <div className="metric-value">{KNOWN_PAGES.length - configured}</div>
          <div className="metric-foot">Default metadata</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">No-index</span></div>
          <div className="metric-value" style={{ color: noIndexed ? "var(--warn)" : undefined }}>{noIndexed}</div>
          <div className="metric-foot">Hidden from search</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Public pages</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              Pages without a custom title fall back to their built-in metadata
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading SEO settings..." />
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Page</th><th>Title</th><th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {KNOWN_PAGES.map((page) => {
                const rec = records[page.slug];
                return (
                  <tr key={page.slug}>
                    <td>
                      <div className="td-primary">{page.pageLabel}</div>
                      <div className="td-sub td-mono">{page.path}</div>
                    </td>
                    <td>
                      {rec?.title ? (
                        <span style={{ fontSize: 13 }}>{rec.title}</span>
                      ) : (
                        <span style={{ fontSize: 13, color: "var(--text-3)" }}>Using fallback</span>
                      )}
                    </td>
                    <td>
                      <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <span className={`tag ${rec?.title ? "tag-success" : "tag-neutral"}`}>
                          {rec?.title ? "Configured" : "Default"}
                        </span>
                        {rec?.noIndex && <span className="tag tag-warn">No-index</span>}
                      </span>
                    </td>
                    <td className="td-actions">
                      <a href={page.path} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                        Visit
                      </a>
                      <button className="btn btn-ghost btn-sm" type="button" onClick={() => openEdit(page.slug, page.pageLabel)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit modal */}
      <div
        className={`modal-backdrop${dialog.open ? " open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget && !saving) setDialog((p) => ({ ...p, open: false })); }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">SEO · {dialog.pageLabel}</div>
            <button className="icon-btn modal-close" type="button" onClick={() => setDialog((p) => ({ ...p, open: false }))} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Meta title</label>
              <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Page title shown in search results" />
            </div>
            <div className="form-group">
              <label className="form-label">Meta description</label>
              <textarea className="form-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="A short summary shown under the title in search results" />
            </div>
            <div className="form-group">
              <label className="form-label">Keywords</label>
              <input className="form-input" value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} placeholder="managed IT, Lagos, support" />
              <div className="form-hint">Comma-separated.</div>
            </div>
            <div className="form-group">
              <label className="form-label">Open Graph title</label>
              <input className="form-input" value={form.ogTitle} onChange={(e) => setForm({ ...form, ogTitle: e.target.value })} placeholder="Falls back to the meta title" />
            </div>
            <div className="form-group">
              <label className="form-label">Open Graph description</label>
              <textarea className="form-textarea" value={form.ogDescription} onChange={(e) => setForm({ ...form, ogDescription: e.target.value })} placeholder="Falls back to the meta description" />
            </div>
            <div className="form-group">
              <label className="form-label">Open Graph image URL</label>
              <input className="form-input" value={form.ogImage} onChange={(e) => setForm({ ...form, ogImage: e.target.value })} placeholder="https://…/og-image.png" />
            </div>
            <div className="form-group">
              <label className="form-label">Twitter card</label>
              <select className="form-select" value={form.twitterCard} onChange={(e) => setForm({ ...form, twitterCard: e.target.value })}>
                <option value="summary_large_image">summary_large_image</option>
                <option value="summary">summary</option>
              </select>
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={form.noIndex}
                onChange={(e) => setForm({ ...form, noIndex: e.target.checked })}
                style={{ width: 16, height: 16, accentColor: "var(--signal)" }}
              />
              Hide this page from search engines (no-index)
            </label>
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" type="button" onClick={() => setDialog((p) => ({ ...p, open: false }))}>Cancel</button>
            <button className="btn btn-primary" type="button" onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save SEO settings"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
