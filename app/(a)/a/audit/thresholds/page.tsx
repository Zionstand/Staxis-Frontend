"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconInfoCircle,
} from "@tabler/icons-react";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ─── Types ──────────────────────────────────────────────────────────────────

interface Plan {
  id: string;
  name: string;
  price: number;
}

interface Track {
  id: string;
  title: string;
  label: string;
  color: string;
  plans: Plan[];
}

interface Threshold {
  id: string;
  trackId: string;
  planId: string | null;
  minScore: number;
  maxScore: number;
  label: string;
  order: number;
  track: { id: string; title: string; label: string; color: string };
  plan: Plan | null;
}

interface ThresholdForm {
  trackId: string;
  planId: string;
  minScore: string;
  maxScore: string;
  label: string;
}

const EMPTY_FORM: ThresholdForm = {
  trackId: "",
  planId: "",
  minScore: "",
  maxScore: "",
  label: "",
};

// ─── Score range bar ─────────────────────────────────────────────────────────

function ScoreRangeBar({ thresholds }: { thresholds: Threshold[] }) {
  const sorted = [...thresholds].sort((a, b) => a.minScore - b.minScore);
  const COLORS = [
    "bg-red-400",
    "bg-amber-400",
    "bg-blue-400",
    "bg-green-400",
    "bg-purple-400",
    "bg-pink-400",
  ];
  return (
    <div className="mt-3 mb-1">
      <div className="relative h-5 bg-muted rounded-full overflow-hidden flex">
        {sorted.map((t, i) => {
          const width = t.maxScore - t.minScore;
          return (
            <div
              key={t.id}
              className={cn(
                "h-full flex items-center justify-center",
                COLORS[i % COLORS.length],
              )}
              style={{
                width: `${width}%`,
                marginLeft: i === 0 ? `${t.minScore}%` : 0,
              }}
              title={`${t.minScore}–${t.maxScore}%: ${t.label}`}
            />
          );
        })}
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground mt-0.5 px-0.5">
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function ThresholdsPage() {
  useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [thresholds, setThresholds] = useState<Threshold[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ThresholdForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Threshold | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, pRes] = await Promise.all([
        api.get("/audit/thresholds"),
        api.get("/plans"),
      ]);
      setThresholds(tRes.data);
      setTracks(pRes.data);
    } catch {
      toast.error("Failed to load thresholds");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Group thresholds by track
  const byTrack = tracks.map((track) => ({
    track,
    thresholds: thresholds
      .filter((t) => t.trackId === track.id)
      .sort((a, b) => a.minScore - b.minScore),
  }));

  // Plans for the currently-selected track in the form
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
          planId,
          minScore: min,
          maxScore: max,
          label: form.label.trim(),
        });
        setThresholds((prev) =>
          prev.map((t) => (t.id === editingId ? { ...t, ...res.data } : t)),
        );
        toast.success("Threshold updated");
      } else {
        const res = await api.post("/audit/thresholds", {
          trackId: form.trackId,
          planId,
          minScore: min,
          maxScore: max,
          label: form.label.trim(),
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

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/audit/thresholds/${deleteTarget.id}`);
      setThresholds((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      toast.success("Threshold deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete threshold");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader text="Loading thresholds..." />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
        <PageHeader
          title="Score Thresholds"
          description="Configure which plan gets recommended at each score range per track"
          back
        />
        <Button onClick={() => openAdd()} className="w-full md:w-auto">
          <IconPlus className="size-4 mr-1" /> Add Threshold
        </Button>
      </div>

      {/* Explainer */}
      <div className="flex items-start gap-2 p-3 rounded-lg border bg-muted/40 text-sm text-muted-foreground">
        <IconInfoCircle className="size-4 shrink-0 mt-0.5 text-primary" />
        <p>
          When a user completes the audit, their score per track is matched
          against these ranges. The matched threshold determines the{" "}
          <strong>label</strong> (e.g. &ldquo;At Risk&rdquo;) and{" "}
          <strong>recommended plan</strong> shown in their results. Ranges
          should cover <strong>0–100%</strong> with no gaps.
        </p>
      </div>

      {byTrack.map(({ track, thresholds: trackThresholds }) => (
        <Card key={track.id}>
          <CardHeader className="border-b flex flex-row items-center justify-between gap-2">
            <CardTitle>
              {track.title}{" "}
              <span className="text-xs text-muted-foreground">
                ({trackThresholds.length} threshold
                {trackThresholds.length !== 1 ? "s" : ""})
              </span>
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => openAdd(track.id)}
            >
              <IconPlus /> Add
            </Button>
          </CardHeader>

          <CardContent className="p-0">
            {trackThresholds.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-muted-foreground">
                No thresholds yet. Add one to enable recommendations for this
                track.
              </div>
            ) : (
              <>
                <div className="px-5 pt-3 pb-1">
                  <ScoreRangeBar thresholds={trackThresholds} />
                </div>
                <Separator />
                <div className="divide-y">
                  {trackThresholds.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center gap-4 px-5 py-3 flex-wrap"
                    >
                      {/* Score range pill */}
                      <div className="text-xs font-mono font-bold bg-muted px-2.5 py-1 rounded-full shrink-0 min-w-[80px] text-center">
                        {t.minScore}% – {t.maxScore}%
                      </div>

                      {/* Label */}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{t.label}</p>
                        {t.plan ? (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Recommends:{" "}
                            <span className="font-medium text-foreground">
                              {t.plan.name}
                            </span>{" "}
                            · ₦{t.plan.price.toLocaleString()}/mo
                          </p>
                        ) : (
                          <p className="text-xs text-muted-foreground mt-0.5 italic">
                            No plan linked
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openEdit(t)}
                        >
                          <IconEdit className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(t)}
                        >
                          <IconTrash className="size-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ))}

      {tracks.length === 0 && (
        <div className="text-center py-16 text-muted-foreground text-sm">
          No tracks found. Add plans/tracks first.
        </div>
      )}

      {/* ── Add / Edit Dialog ── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Threshold" : "Add Threshold"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2 overflow-y-auto flex-1 pr-1">
            {/* Track */}
            <div className="space-y-1.5">
              <Label>Track *</Label>
              <Select
                value={form.trackId}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, trackId: v, planId: "" }))
                }
                disabled={!!editingId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select track" />
                </SelectTrigger>
                <SelectContent>
                  {tracks.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {editingId && (
                <p className="text-xs text-muted-foreground">
                  Track cannot be changed after creation.
                </p>
              )}
            </div>

            {/* Score range */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Min Score % *</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="e.g. 0"
                  value={form.minScore}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, minScore: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Max Score % *</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="e.g. 39"
                  value={form.maxScore}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, maxScore: e.target.value }))
                  }
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground -mt-2">
              A user scoring between min% and max% on this track will match this
              threshold. Ranges should be inclusive and cover 0–100%.
            </p>

            {/* Label */}
            <div className="space-y-1.5">
              <Label>Label *</Label>
              <Input
                placeholder="e.g. Critical Gap, At Risk, Well Managed"
                value={form.label}
                onChange={(e) =>
                  setForm((p) => ({ ...p, label: e.target.value }))
                }
              />
              <p className="text-xs text-muted-foreground">
                Shown to the user in their results (e.g. &ldquo;At Risk ·
                34%&rdquo;).
              </p>
            </div>

            {/* Plan */}
            <div className="space-y-1.5">
              <Label>Recommended Plan</Label>
              <Select
                value={form.planId}
                onValueChange={(v) => setForm((p) => ({ ...p, planId: v }))}
                disabled={!form.trackId}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      form.trackId
                        ? "Select plan (optional)"
                        : "Select a track first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No plan</SelectItem>
                  {trackPlans.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} — ₦{p.price.toLocaleString()}/mo
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                The plan displayed as the recommendation. Only plans in the
                selected track are shown.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader text="Saving..." />
              ) : editingId ? (
                "Save Changes"
              ) : (
                "Create Threshold"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirmation ── */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Threshold?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget && (
                <>
                  This will permanently remove the{" "}
                  <strong>
                    {deleteTarget.minScore}%–{deleteTarget.maxScore}%
                  </strong>{" "}
                  threshold (&ldquo;{deleteTarget.label}&rdquo;) for{" "}
                  <strong>{deleteTarget.track.title}</strong>. Users scoring in
                  this range will no longer receive a recommendation for that
                  track.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
