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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  IconPlus,
  IconPencil,
  IconTrash,
  IconChevronDown,
  IconChevronUp,
  IconCheck,
  IconGripVertical,
} from "@tabler/icons-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import { NairaIcon } from "@/components/NairaIcon";

interface ApiPlan {
  id: string;
  name: string;
  price: number;
  setupFee?: number | null;
  forLabel: string;
  features: string[];
  highlight: boolean;
  responseTime: string;
  paystackMonthlyId?: string | null;
  isCustom: boolean;
  order: number;
  isActive: boolean;
}

interface ApiTrack {
  id: string;
  label: string;
  color: string;
  title: string;
  subtitle: string;
  order: number;
  plans: ApiPlan[];
}

// ─── Color palette ────────────────────────────────────────────────────────────
const COLOR_PALETTE = [
  {
    label: "Rose",
    value: "bg-rose-100 text-rose-700 border border-rose-200",
    swatch: "bg-rose-400",
  },
  {
    label: "Red",
    value: "bg-red-100 text-red-700 border border-red-200",
    swatch: "bg-red-500",
  },
  {
    label: "Orange",
    value: "bg-orange-100 text-orange-700 border border-orange-200",
    swatch: "bg-orange-400",
  },
  {
    label: "Amber",
    value: "bg-amber-100 text-amber-700 border border-amber-200",
    swatch: "bg-amber-400",
  },
  {
    label: "Yellow",
    value: "bg-yellow-100 text-yellow-700 border border-yellow-200",
    swatch: "bg-yellow-400",
  },
  {
    label: "Lime",
    value: "bg-lime-100 text-lime-700 border border-lime-200",
    swatch: "bg-lime-400",
  },
  {
    label: "Green",
    value: "bg-green-100 text-green-700 border border-green-200",
    swatch: "bg-green-500",
  },
  {
    label: "Teal",
    value: "bg-teal-100 text-teal-700 border border-teal-200",
    swatch: "bg-teal-500",
  },
  {
    label: "Cyan",
    value: "bg-cyan-100 text-cyan-700 border border-cyan-200",
    swatch: "bg-cyan-500",
  },
  {
    label: "Sky",
    value: "bg-sky-100 text-sky-700 border border-sky-200",
    swatch: "bg-sky-500",
  },
  {
    label: "Blue",
    value: "bg-blue-100 text-blue-700 border border-blue-200",
    swatch: "bg-blue-500",
  },
  {
    label: "Indigo",
    value: "bg-indigo-100 text-indigo-700 border border-indigo-200",
    swatch: "bg-indigo-500",
  },
  {
    label: "Violet",
    value: "bg-violet-100 text-violet-700 border border-violet-200",
    swatch: "bg-violet-500",
  },
  {
    label: "Purple",
    value: "bg-purple-100 text-purple-700 border border-purple-200",
    swatch: "bg-purple-500",
  },
  {
    label: "Pink",
    value: "bg-pink-100 text-pink-700 border border-pink-200",
    swatch: "bg-pink-400",
  },
  {
    label: "Slate",
    value: "bg-slate-100 text-slate-700 border border-slate-200",
    swatch: "bg-slate-400",
  },
];

// ─── Default blank states ─────────────────────────────────────────────────────
const blankTrack = () => ({
  label: "",
  color: "bg-rose-100 text-rose-700 border border-rose-200",
  title: "",
  subtitle: "",
  order: 0,
});
const blankPlan = () => ({
  name: "",
  price: 0,
  setupFee: "",
  forLabel: "",
  features: "",
  highlight: false,
  isCustom: false,
  responseTime: "",
  paystackMonthlyId: "",
  order: 0,
});

// ─── Sortable Track Card ───────────────────────────────────────────────────────
function SortableTrackCard({
  track,
  expanded,
  onToggle,
  onEdit,
  onDelete,
  onAddPlan,
  onEditPlan,
  onDeletePlan,
}: {
  track: ApiTrack;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddPlan: () => void;
  onEditPlan: (plan: ApiPlan) => void;
  onDeletePlan: (plan: ApiPlan) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: track.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {/* Drag handle */}
              <button
                className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none shrink-0"
                {...attributes}
                {...listeners}
                aria-label="Drag to reorder track"
              >
                <IconGripVertical className="size-5" />
              </button>
              <Button
                size="icon"
                variant={"ghost"}
                onClick={onToggle}
              >
                {expanded ? (
                  <IconChevronUp className="size-5" />
                ) : (
                  <IconChevronDown className="size-5" />
                )}
              </Button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle>{track.title}</CardTitle>
                  <Badge className={track.color + " text-[10px] border-none"}>
                    {track.label}
                  </Badge>
                </div>
                <CardDescription className="mt-1.5 line-clamp-1">
                  {track.subtitle}
                </CardDescription>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="icon" variant="ghost" onClick={onEdit}>
                <IconPencil />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="text-primary"
                onClick={onDelete}
              >
                <IconTrash />
              </Button>
            </div>
          </div>
        </CardHeader>

        {expanded && (
          <CardContent className="pt-4 border-t space-y-2">
            <SortablePlansList
              plans={track.plans}
              trackId={track.id}
              onEditPlan={onEditPlan}
              onDeletePlan={onDeletePlan}
            />
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-2"
              onClick={onAddPlan}
            >
              <IconPlus className="size-4 mr-1" /> Add Plan
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

// ─── Sortable Plans List ───────────────────────────────────────────────────────
function SortablePlansList({
  plans,
  trackId,
  onEditPlan,
  onDeletePlan,
}: {
  plans: ApiPlan[];
  trackId: string;
  onEditPlan: (plan: ApiPlan) => void;
  onDeletePlan: (plan: ApiPlan) => void;
}) {
  const [localPlans, setLocalPlans] = useState(plans);

  useEffect(() => {
    setLocalPlans(plans);
  }, [plans]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = localPlans.findIndex((p) => p.id === active.id);
    const newIndex = localPlans.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(localPlans, oldIndex, newIndex);
    setLocalPlans(reordered);

    try {
      await api.patch("/admin/plans/reorder", {
        items: reordered.map((p, i) => ({ id: p.id, order: i })),
      });
    } catch {
      toast.error("Failed to save plan order");
      setLocalPlans(plans); // revert
    }
  };

  if (localPlans.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        No plans yet.
      </p>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={localPlans.map((p) => p.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {localPlans.map((plan) => (
            <SortablePlanRow
              key={plan.id}
              plan={plan}
              onEdit={() => onEditPlan(plan)}
              onDelete={() => onDeletePlan(plan)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

// ─── Sortable Plan Row ─────────────────────────────────────────────────────────
function SortablePlanRow({
  plan,
  onEdit,
  onDelete,
}: {
  plan: ApiPlan;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: plan.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center justify-between border rounded-lg px-4 py-3"
    >
      <div className="flex items-center gap-3">
        <button
          className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder plan"
        >
          <IconGripVertical className="size-4" />
        </button>
        <div>
          <p className="font-semibold text-sm flex items-center gap-1.5 flex-wrap">
            {plan.name}
            {plan.highlight && (
              <Badge className="bg-amber-100 text-amber-700 border-none text-[10px]">
                Popular
              </Badge>
            )}
            {plan.isCustom && (
              <Badge className="bg-violet-100 text-violet-700 border-none text-[10px]">
                Custom
              </Badge>
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            {plan.isCustom ? (
              "Custom pricing, scoped per engagement"
            ) : (
              <>
                <NairaIcon />
                {plan.price.toLocaleString()}/mo
              </>
            )}
            {" · "}
            {plan.features.length} features
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button size="icon" variant="ghost" onClick={onEdit}>
          <IconPencil />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="text-primary"
          onClick={onDelete}
        >
          <IconTrash />
        </Button>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminPlansPage() {
  useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [tracks, setTracks] = useState<ApiTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  // Track dialog
  const [trackDialog, setTrackDialog] = useState<{
    open: boolean;
    mode: "create" | "edit";
    data: ApiTrack | null;
  }>({ open: false, mode: "create", data: null });
  const [trackForm, setTrackForm] = useState(blankTrack());
  const [trackSaving, setTrackSaving] = useState(false);

  // Plan dialog
  const [planDialog, setPlanDialog] = useState<{
    open: boolean;
    mode: "create" | "edit";
    trackId: string;
    data: ApiPlan | null;
  }>({ open: false, mode: "create", trackId: "", data: null });
  const [planForm, setPlanForm] = useState(blankPlan());
  const [planSaving, setPlanSaving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const fetchTracks = () => {
    setLoading(true);
    api
      .get("/plans")
      .then((res) => {
        setTracks(res.data);
        const init: Record<string, boolean> = {};
        for (const t of res.data) init[t.id] = true;
        setExpanded((prev) => ({ ...init, ...prev }));
      })
      .catch(() => toast.error("Failed to load plans"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTracks();
  }, []);

  // ── Track drag-and-drop ──────────────────────────────────────────────────────
  const handleTrackDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = tracks.findIndex((t) => t.id === active.id);
    const newIndex = tracks.findIndex((t) => t.id === over.id);
    const reordered = arrayMove(tracks, oldIndex, newIndex);
    setTracks(reordered);

    try {
      await api.patch("/admin/plans/tracks/reorder", {
        items: reordered.map((t, i) => ({ id: t.id, order: i })),
      });
    } catch {
      toast.error("Failed to save track order");
      fetchTracks(); // revert
    }
  };

  // ── Track handlers ──────────────────────────────────────────────────────────
  const openCreateTrack = () => {
    setTrackForm(blankTrack());
    setTrackDialog({ open: true, mode: "create", data: null });
  };

  const openEditTrack = (track: ApiTrack) => {
    setTrackForm({
      label: track.label,
      color: track.color,
      title: track.title,
      subtitle: track.subtitle,
      order: track.order,
    });
    setTrackDialog({ open: true, mode: "edit", data: track });
  };

  const saveTrack = async () => {
    setTrackSaving(true);
    try {
      if (trackDialog.mode === "create") {
        await api.post("/admin/plans/tracks", trackForm);
        toast.success("Track created");
      } else {
        await api.patch(
          `/admin/plans/tracks/${trackDialog.data!.id}`,
          trackForm,
        );
        toast.success("Track updated");
      }
      setTrackDialog({ open: false, mode: "create", data: null });
      fetchTracks();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to save track");
    } finally {
      setTrackSaving(false);
    }
  };

  const deleteTrack = async (track: ApiTrack) => {
    if (
      !confirm(`Delete track "${track.title}"? This will fail if it has plans.`)
    )
      return;
    try {
      await api.delete(`/admin/plans/tracks/${track.id}`);
      toast.success("Track deleted");
      fetchTracks();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to delete track");
    }
  };

  // ── Plan handlers ───────────────────────────────────────────────────────────
  const openCreatePlan = (trackId: string) => {
    setPlanForm(blankPlan());
    setPlanDialog({ open: true, mode: "create", trackId, data: null });
  };

  const openEditPlan = (plan: ApiPlan, trackId: string) => {
    setPlanForm({
      name: plan.name,
      price: plan.price,
      setupFee: plan.setupFee != null ? String(plan.setupFee) : "",
      forLabel: plan.forLabel,
      features: plan.features.join("\n"),
      highlight: plan.highlight,
      isCustom: plan.isCustom ?? false,
      responseTime: plan.responseTime ?? "",
      paystackMonthlyId: plan.paystackMonthlyId ?? "",
      order: plan.order,
    });
    setPlanDialog({ open: true, mode: "edit", trackId, data: plan });
  };

  const savePlan = async () => {
    setPlanSaving(true);
    try {
      const payload = {
        name: planForm.name,
        price: planForm.isCustom ? 0 : Number(planForm.price),
        setupFee:
          planForm.setupFee !== "" ? Number(planForm.setupFee) : undefined,
        forLabel: planForm.forLabel,
        features: planForm.features
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean),
        highlight: planForm.highlight,
        isCustom: planForm.isCustom,
        responseTime: planForm.responseTime || "",
        paystackMonthlyId: planForm.isCustom
          ? undefined
          : planForm.paystackMonthlyId || undefined,
        order: Number(planForm.order),
      };

      if (planDialog.mode === "create") {
        await api.post(
          `/admin/plans/tracks/${planDialog.trackId}/plans`,
          payload,
        );
        toast.success("Plan created");
      } else {
        await api.patch(`/admin/plans/${planDialog.data!.id}`, payload);
        toast.success("Plan updated");
      }
      setPlanDialog({ open: false, mode: "create", trackId: "", data: null });
      fetchTracks();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to save plan");
    } finally {
      setPlanSaving(false);
    }
  };

  const deletePlan = async (plan: ApiPlan) => {
    if (!confirm(`Deactivate plan "${plan.name}"?`)) return;
    try {
      await api.delete(`/admin/plans/${plan.id}`);
      toast.success("Plan deactivated");
      fetchTracks();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to deactivate plan");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-start md:justify-between gap-2">
        <PageHeader
          title="Plan Management"
          description="Manage service tracks and plans"
          back
        />
        <Button className="w-full md:w-auto" onClick={openCreateTrack}>
          <IconPlus /> Add Track
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader text="Loading plans..." />
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleTrackDragEnd}
        >
          <SortableContext
            items={tracks.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {tracks.map((track) => (
                <SortableTrackCard
                  key={track.id}
                  track={track}
                  expanded={!!expanded[track.id]}
                  onToggle={() =>
                    setExpanded((p) => ({ ...p, [track.id]: !p[track.id] }))
                  }
                  onEdit={() => openEditTrack(track)}
                  onDelete={() => deleteTrack(track)}
                  onAddPlan={() => openCreatePlan(track.id)}
                  onEditPlan={(plan) => openEditPlan(plan, track.id)}
                  onDeletePlan={deletePlan}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* ── Track Dialog ──────────────────────────────────────────────────────── */}
      <Dialog
        open={trackDialog.open}
        onOpenChange={(o) =>
          !o && setTrackDialog((p) => ({ ...p, open: false }))
        }
      >
        <DialogContent className="max-w-lg max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {trackDialog.mode === "create" ? "Add Track" : "Edit Track"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 overflow-y-auto flex-1 pr-1">
            <Field label="Label (e.g. TRACK 1 — WEB & DIGITAL CARE PLANS)">
              <Input
                value={trackForm.label}
                onChange={(e) =>
                  setTrackForm((p) => ({ ...p, label: e.target.value }))
                }
              />
            </Field>
            <Field label="Title (e.g. Website Management & Security)">
              <Input
                value={trackForm.title}
                onChange={(e) =>
                  setTrackForm((p) => ({ ...p, title: e.target.value }))
                }
              />
            </Field>
            <Field label="Subtitle">
              <Textarea
                rows={3}
                value={trackForm.subtitle}
                onChange={(e) =>
                  setTrackForm((p) => ({ ...p, subtitle: e.target.value }))
                }
              />
            </Field>
            <Field label="Color">
              <div className="flex flex-wrap gap-4 py-1 px-2">
                {COLOR_PALETTE.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onClick={() =>
                      setTrackForm((p) => ({ ...p, color: c.value }))
                    }
                    className={`relative size-7 rounded-full ${c.swatch} ring-offset-background transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${trackForm.color === c.value ? "ring-2 ring-ring ring-offset-2" : ""}`}
                  >
                    {trackForm.color === c.value && (
                      <IconCheck className="absolute inset-0 m-auto size-4 text-white drop-shadow" />
                    )}
                  </button>
                ))}
              </div>
              {/* Live preview */}
              <div className="mt-2">
                <Badge className={trackForm.color + " text-[11px]"}>
                  Preview label
                </Badge>
              </div>
            </Field>
            <Field label="Order">
              <Input
                type="number"
                value={trackForm.order}
                onChange={(e) =>
                  setTrackForm((p) => ({ ...p, order: Number(e.target.value) }))
                }
              />
            </Field>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setTrackDialog((p) => ({ ...p, open: false }))}
            >
              Cancel
            </Button>
            <Button onClick={saveTrack} disabled={trackSaving}>
              {trackSaving ? <Loader text="Saving..." /> : "Save Track"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Plan Dialog ───────────────────────────────────────────────────────── */}
      <Dialog
        open={planDialog.open}
        onOpenChange={(o) =>
          !o && setPlanDialog((p) => ({ ...p, open: false }))
        }
      >
        <DialogContent className="max-w-lg max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {planDialog.mode === "create" ? "Add Plan" : "Edit Plan"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 overflow-y-auto flex-1 pr-1">
            <Field label="Plan Name">
              <Input
                value={planForm.name}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. STARTER"
              />
            </Field>
            {/* Custom pricing toggle */}
            <div className="flex items-center gap-2 p-3 rounded-lg border border-primary/20 bg-primary/10">
              <Checkbox
                id="isCustom"
                checked={planForm.isCustom}
                onCheckedChange={(v) =>
                  setPlanForm((p) => ({ ...p, isCustom: !!v }))
                }
              />
              <Label
                htmlFor="isCustom"
                className="text-sm flex flex-col items-start gap-0 cursor-pointer"
              >
                <span className="font-semibold text-primary">
                  Custom pricing
                </span>
                <span className="text-slate-500 dark:text-muted-foreground">
                  No fixed price, shows &quot;Request Custom Proposal&quot;
                  button
                </span>
              </Label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Monthly Price (₦)">
                <Input
                  type="number"
                  disabled={planForm.isCustom}
                  value={planForm.isCustom ? "" : planForm.price}
                  onChange={(e) =>
                    setPlanForm((p) => ({
                      ...p,
                      price: Number(e.target.value),
                    }))
                  }
                  placeholder={planForm.isCustom ? "N/A — custom plan" : ""}
                  className={planForm.isCustom ? "opacity-40" : ""}
                />
              </Field>
              <Field label="Setup Fee (₦) (optional)">
                <Input
                  type="number"
                  value={planForm.setupFee}
                  onChange={(e) =>
                    setPlanForm((p) => ({ ...p, setupFee: e.target.value }))
                  }
                  placeholder="Leave blank if none"
                />
              </Field>
            </div>
            <Field label="For Label (who is this plan for?)">
              <Input
                value={planForm.forLabel}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, forLabel: e.target.value }))
                }
                placeholder="For: Micro-businesses and startups"
              />
            </Field>
            <Field label="Response Time">
              <Input
                value={planForm.responseTime}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, responseTime: e.target.value }))
                }
                placeholder="Critical issue response: < 8 hours"
              />
            </Field>
            <Field label="Paystack Plan ID (monthly) — for recurring single-plan">
              <Input
                value={planForm.paystackMonthlyId}
                onChange={(e) =>
                  setPlanForm((p) => ({
                    ...p,
                    paystackMonthlyId: e.target.value,
                  }))
                }
                placeholder="PLN_xxxxxxxxxxxxxxxx"
              />
            </Field>
            <Field label="Features (one per line)">
              <Textarea
                rows={8}
                value={planForm.features}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, features: e.target.value }))
                }
                placeholder={
                  "Monthly WordPress updates\nWeekly malware scanning\n24/7 uptime monitoring"
                }
              />
            </Field>
            <div className="flex items-center gap-2">
              <Checkbox
                id="highlight"
                checked={planForm.highlight}
                onCheckedChange={(v) =>
                  setPlanForm((p) => ({ ...p, highlight: !!v }))
                }
              />
              <Label htmlFor="highlight" className="text-sm">
                Mark as Popular / Highlighted
              </Label>
            </div>
            <Field label="Order">
              <Input
                type="number"
                value={planForm.order}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, order: Number(e.target.value) }))
                }
              />
            </Field>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPlanDialog((p) => ({ ...p, open: false }))}
            >
              Cancel
            </Button>
            <Button onClick={savePlan} disabled={planSaving}>
              {planSaving ? <Loader text="Saving..." /> : "Save Plan"}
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
