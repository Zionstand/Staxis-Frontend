"use client";

import React, { useEffect, useState } from "react";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import { PageHeader } from "@/components/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { IconPencil, IconExternalLink, IconCheck } from "@tabler/icons-react";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import type { SeoData } from "@/lib/seo";

// ── Known pages ───────────────────────────────────────────────────────────────
// Add new routes here as the site grows.
const KNOWN_PAGES: { slug: string; pageLabel: string; path: string }[] = [
  { slug: "home", pageLabel: "Home Page", path: "/" },
  { slug: "privacy", pageLabel: "Privacy Policy", path: "/privacy" },
  { slug: "terms", pageLabel: "Terms of Service", path: "/terms" },
];

const blankForm = (slug: string, pageLabel: string) => ({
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
  useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [records, setRecords] = useState<Record<string, SeoRecord>>({});
  const [loading, setLoading] = useState(true);

  // Dialog state
  const [dialog, setDialog] = useState<{
    open: boolean;
    slug: string;
    pageLabel: string;
  }>({ open: false, slug: "", pageLabel: "" });
  const [form, setForm] = useState(blankForm("", ""));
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
    fetchAll();
  }, []);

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
        keywords: form.keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        ogTitle: form.ogTitle || undefined,
        ogDescription: form.ogDescription || undefined,
        ogImage: form.ogImage || undefined,
      });
      toast.success("SEO settings saved");
      setDialog((p) => ({ ...p, open: false }));
      fetchAll();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="SEO Management"
        description="Control meta tags, Open Graph, and Twitter cards for each public page"
        back
      />

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader text="Loading SEO settings..." />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {KNOWN_PAGES.map(({ slug, pageLabel, path }) => {
            const rec = records[slug];
            const hasData = !!rec?.title;
            return (
              <Card key={slug}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-base">{pageLabel}</CardTitle>
                        {hasData ? (
                          <Badge className="bg-green-100 text-green-700 border-none text-[10px] flex items-center gap-0.5">
                            <IconCheck className="size-3" /> Configured
                          </Badge>
                        ) : (
                          <Badge className="bg-amber-100 text-amber-700 border-none text-[10px]">
                            Using defaults
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="mt-1 font-mono text-xs">
                        {path}
                      </CardDescription>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button
                        size="icon"
                        variant="ghost"
                        asChild
                      >
                        <a href={path} target="_blank" rel="noopener noreferrer">
                          <IconExternalLink className="size-4" />
                        </a>
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(slug, pageLabel)}
                      >
                        <IconPencil className="size-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                {hasData && (
                  <CardContent className="pt-0 space-y-1.5">
                    <p className="text-xs font-medium text-foreground line-clamp-1">
                      {rec!.title}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {rec!.description}
                    </p>
                    {rec!.keywords && rec!.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {rec!.keywords.slice(0, 4).map((k) => (
                          <span
                            key={k}
                            className="text-[10px] bg-muted px-1.5 py-0.5 rounded"
                          >
                            {k}
                          </span>
                        ))}
                        {rec!.keywords.length > 4 && (
                          <span className="text-[10px] text-muted-foreground">
                            +{rec!.keywords.length - 4} more
                          </span>
                        )}
                      </div>
                    )}
                    {rec!.noIndex && (
                      <Badge className="bg-red-100 text-red-700 border-none text-[10px]">
                        noindex
                      </Badge>
                    )}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* ── Edit Dialog ──────────────────────────────────────────────────────── */}
      <Dialog
        open={dialog.open}
        onOpenChange={(o) => !o && setDialog((p) => ({ ...p, open: false }))}
      >
        <DialogContent className="max-w-xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Edit SEO — {dialog.pageLabel}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 overflow-y-auto flex-1 pr-1">
            <Field label="Page Title">
              <Input
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="Staxis | Zionstand Digital Technologies"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {form.title.length}/60 characters recommended
              </p>
            </Field>

            <Field label="Meta Description">
              <Textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="A short description of the page shown in search results…"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {form.description.length}/160 characters recommended
              </p>
            </Field>

            <Field label="Keywords (comma-separated)">
              <Input
                value={form.keywords}
                onChange={(e) =>
                  setForm((p) => ({ ...p, keywords: e.target.value }))
                }
                placeholder="managed IT, website care, digital support, Nigeria"
              />
            </Field>

            <div className="border-t pt-4 space-y-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Open Graph / Social Preview
              </p>
              <Field label="OG Title (defaults to Page Title if blank)">
                <Input
                  value={form.ogTitle}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, ogTitle: e.target.value }))
                  }
                  placeholder={form.title || "Same as Page Title"}
                />
              </Field>
              <Field label="OG Description (defaults to Meta Description if blank)">
                <Textarea
                  rows={2}
                  value={form.ogDescription}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, ogDescription: e.target.value }))
                  }
                  placeholder={form.description || "Same as Meta Description"}
                />
              </Field>
              <Field label="OG Image URL">
                <Input
                  value={form.ogImage}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, ogImage: e.target.value }))
                  }
                  placeholder="https://staxis.zionstand.com/assets/og-image.png"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Recommended: 1200×630px
                </p>
              </Field>
              <Field label="Twitter Card Type">
                <div className="flex gap-3">
                  {["summary", "summary_large_image"].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() =>
                        setForm((p) => ({ ...p, twitterCard: v }))
                      }
                      className={`flex-1 text-xs border rounded-lg px-3 py-2 transition-colors ${
                        form.twitterCard === v
                          ? "border-primary bg-primary/10 text-primary font-semibold"
                          : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {v === "summary" ? "Summary (small image)" : "Summary Large Image"}
                    </button>
                  ))}
                </div>
              </Field>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Checkbox
                id="noIndex"
                checked={form.noIndex}
                onCheckedChange={(v) =>
                  setForm((p) => ({ ...p, noIndex: !!v }))
                }
              />
              <Label htmlFor="noIndex" className="text-sm flex flex-col">
                <span className="font-medium">
                  Exclude from search engines (noindex)
                </span>
                <span className="text-xs text-muted-foreground font-normal">
                  Tells crawlers not to index this page
                </span>
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialog((p) => ({ ...p, open: false }))}
            >
              Cancel
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? <Loader text="Saving..." /> : "Save SEO"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-1.5">
    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
      {label}
    </Label>
    {children}
  </div>
);
