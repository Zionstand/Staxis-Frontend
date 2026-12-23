"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import NextLink from "next/link";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import { IconGripVertical } from "@tabler/icons-react";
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
import "../plans.css";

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

interface FeatureValue {
  planId: string;
  included: boolean;
  value: string | null;
}

interface TrackFeature {
  id: string;
  name: string;
  order: number;
  values: FeatureValue[];
}

interface ApiTrack {
  id: string;
  label: string;
  color: string;
  title: string;
  subtitle: string;
  order: number;
  plans: ApiPlan[];
  features: TrackFeature[];
}

// ─── Small inline icons (STAXIS uses inline SVG, not an icon font) ────────────
const PlusIcon = () => (
  <svg viewBox="0 0 20 20" fill="none">
    <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
const ChevronIcon = ({ up }: { up: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d={up ? "M5 12.5L10 7.5L15 12.5" : "M5 7.5L10 12.5L15 7.5"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const CheckIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const SelectorIcon = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M6.5 8L10 4.5L13.5 8M6.5 12L10 15.5L13.5 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const CloseIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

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

// ─── Feature Comparison Table ─────────────────────────────────────────────────
function FeatureTable({
  track,
  onRefresh,
}: {
  track: ApiTrack;
  onRefresh: () => void;
}) {
  const [newFeatureName, setNewFeatureName] = useState("");
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState<string | null>(null); // featureId being saved

  const addFeature = async () => {
    if (!newFeatureName.trim()) return;
    setAdding(true);
    try {
      await api.post(`/admin/plans/tracks/${track.id}/features`, {
        name: newFeatureName.trim(),
        order: track.features?.length ?? 0,
      });
      setNewFeatureName("");
      onRefresh();
    } catch {
      toast.error("Failed to add feature row");
    } finally {
      setAdding(false);
    }
  };

  const deleteFeature = async (featureId: string) => {
    if (!confirm("Delete this feature row?")) return;
    try {
      await api.delete(`/admin/plans/features/${featureId}`);
      onRefresh();
    } catch {
      toast.error("Failed to delete feature row");
    }
  };

  const updateCell = async (
    featureId: string,
    planId: string,
    included: boolean,
    value: string | null,
  ) => {
    setSaving(`${featureId}-${planId}`);
    try {
      await api.patch(`/admin/plans/features/${featureId}/values/${planId}`, {
        included,
        value: value || null,
      });
      onRefresh();
    } catch {
      toast.error("Failed to save cell");
    } finally {
      setSaving(null);
    }
  };

  const features = track.features ?? [];
  const plans = track.plans;

  return (
    <div className="pmg-section">
      <span className="section-label">Feature comparison table</span>

      {features.length === 0 && (
        <p className="pmg-note">No feature rows yet. Add one below.</p>
      )}

      {features.length > 0 && (
        <div className="pmg-matrix-wrap">
          <table className="pmg-matrix">
            <thead>
              <tr>
                <th className="pmg-matrix-feature">Feature</th>
                {plans.map((p) => (
                  <th key={p.id} className="pmg-matrix-plan">
                    {p.name}
                  </th>
                ))}
                <th className="pmg-matrix-gutter" />
              </tr>
            </thead>
            <tbody>
              {features.map((feature) => (
                <tr key={feature.id}>
                  <td className="pmg-matrix-feature">{feature.name}</td>
                  {plans.map((plan) => {
                    const fv = feature.values.find((v) => v.planId === plan.id);
                    const cellKey = `${feature.id}-${plan.id}`;
                    const isSaving = saving === cellKey;
                    return (
                      <td key={plan.id} className="pmg-matrix-cell">
                        <div className="pmg-cell">
                          {/* Text value input */}
                          <input
                            type="text"
                            placeholder="text…"
                            defaultValue={fv?.value ?? ""}
                            disabled={isSaving}
                            className="pmg-cell-input"
                            onBlur={(e) => {
                              const val = e.target.value.trim();
                              const prev = fv?.value ?? "";
                              if (val !== prev) {
                                updateCell(
                                  feature.id,
                                  plan.id,
                                  val ? true : (fv?.included ?? false),
                                  val || null,
                                );
                              }
                            }}
                          />
                          {/* Included toggle — only relevant when no text value */}
                          <label className="pmg-cell-check">
                            <input
                              type="checkbox"
                              className="pmg-checkbox pmg-checkbox-sm"
                              disabled={isSaving}
                              checked={!!(fv?.value ? false : fv?.included)}
                              onChange={(e) =>
                                updateCell(
                                  feature.id,
                                  plan.id,
                                  e.target.checked,
                                  fv?.value ?? null,
                                )
                              }
                            />
                            <span aria-hidden="true">✓</span>
                          </label>
                        </div>
                      </td>
                    );
                  })}
                  <td className="pmg-matrix-gutter">
                    <button
                      type="button"
                      onClick={() => deleteFeature(feature.id)}
                      className="pmg-row-del"
                      title="Delete row"
                      aria-label="Delete feature row"
                    >
                      <CloseIcon size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add feature row */}
      <div className="pmg-add-row">
        <input
          type="text"
          className="form-input"
          value={newFeatureName}
          onChange={(e) => setNewFeatureName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addFeature()}
          placeholder="New feature row name…"
        />
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={addFeature}
          disabled={adding || !newFeatureName.trim()}
        >
          <PlusIcon />
          Add row
        </button>
      </div>
    </div>
  );
}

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
  onRefresh,
}: {
  track: ApiTrack;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddPlan: () => void;
  onEditPlan: (plan: ApiPlan) => void;
  onDeletePlan: (plan: ApiPlan) => void;
  onRefresh: () => void;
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
    <div ref={setNodeRef} style={style} className="card card-lg pmg-track">
      <div className="pmg-track-head">
        <div className="pmg-track-lead">
          {/* Drag handle */}
          <button
            type="button"
            className="pmg-grip"
            style={{ touchAction: "none" }}
            {...attributes}
            {...listeners}
            aria-label="Drag to reorder track"
          >
            <IconGripVertical className="size-5" />
          </button>
          <button
            type="button"
            className="pmg-disclosure"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-label={expanded ? "Collapse track" : "Expand track"}
          >
            <ChevronIcon up={expanded} />
          </button>
          <div className="pmg-track-meta">
            <div className="pmg-track-titlerow">
              <span className="pmg-track-title">{track.title}</span>
              <span className={`tag ${track.color}`}>{track.label}</span>
            </div>
            <div className="pmg-track-sub">{track.subtitle}</div>
          </div>
        </div>
        <div className="td-actions pmg-track-actions">
          <button className="btn btn-ghost btn-sm" type="button" onClick={onEdit}>
            Edit
          </button>
          <button
            className="btn btn-ghost btn-sm"
            type="button"
            style={{ color: "var(--signal)" }}
            onClick={onDelete}
          >
            Delete
          </button>
        </div>
      </div>

      {expanded && (
        <div className="pmg-track-body">
          <SortablePlansList
            plans={track.plans}
            trackId={track.id}
            onEditPlan={onEditPlan}
            onDeletePlan={onDeletePlan}
          />
          <button
            type="button"
            className="btn btn-ghost btn-sm pmg-add-plan"
            onClick={onAddPlan}
          >
            <PlusIcon /> Add plan
          </button>
          <FeatureTable track={track} onRefresh={onRefresh} />
        </div>
      )}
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
    return <p className="pmg-note pmg-note-center">No plans yet.</p>;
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
        <div className="pmg-plan-list" data-track={trackId}>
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
    <div ref={setNodeRef} style={style} className="pmg-plan-row">
      <div className="pmg-plan-lead">
        <button
          type="button"
          className="pmg-grip"
          style={{ touchAction: "none" }}
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder plan"
        >
          <IconGripVertical className="size-4" />
        </button>
        <div className="pmg-plan-meta">
          <p className="pmg-plan-name">
            {plan.name}
            {plan.highlight && <span className="tag tag-warn">Popular</span>}
            {plan.isCustom && <span className="tag tag-info">Custom</span>}
          </p>
          <p className="pmg-plan-sub">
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
      <div className="td-actions pmg-plan-actions">
        <button className="btn btn-ghost btn-sm" type="button" onClick={onEdit}>
          Edit
        </button>
        <button
          className="btn btn-ghost btn-sm"
          type="button"
          style={{ color: "var(--signal)" }}
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

// ─── Bundle types ─────────────────────────────────────────────────────────────
interface ApiBundlePlan {
  id: string;
  name: string;
  price: number;
  isCustom: boolean;
  track: { id: string; title: string };
}
interface BundlePlanItem {
  order: number;
  plan: ApiBundlePlan;
}
interface ApiBundle {
  id: string;
  name: string;
  description: string | null;
  groupLabel: string;
  groupTitle: string;
  groupDesc: string | null;
  layout: string;
  plans: BundlePlanItem[];
  bundlePrice: number;
  highlight: boolean;
  order: number;
  isActive: boolean;
}

const blankBundle = () => ({
  name: "",
  description: "",
  groupLabel: "",
  groupTitle: "",
  groupDesc: "",
  layout: "table",
  planIds: [] as string[],
  bundlePrice: 0,
  highlight: false,
  order: 0,
});

// ─── Plan Combobox ────────────────────────────────────────────────────────────
// Replaces native <select> — truncates long track+plan names in the trigger
// while keeping full text readable inside the searchable dropdown. The panel is
// portaled to <body> because the modal is both `overflow-y:auto` and
// transformed, either of which would clip/anchor an in-flow popover.
function PlanCombobox({
  value,
  onChange,
  plans,
  placeholder = "— Select a plan —",
}: {
  value: string;
  onChange: (id: string) => void;
  plans: { id: string; name: string; trackTitle: string; price: number; searchLabel: string }[];
  placeholder?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [rect, setRect] = React.useState<{ top: number; left: number; width: number } | null>(null);
  const panelId = React.useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const selected = plans.find((p) => p.id === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || panelRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const r = triggerRef.current?.getBoundingClientRect();
    if (r) {
      setRect({ top: r.bottom + 4, left: r.left, width: Math.max(r.width, 320) });
    }
    setQuery("");
    setOpen(true);
  };

  const q = query.trim().toLowerCase();
  const filtered = q
    ? plans.filter((p) => p.searchLabel.toLowerCase().includes(q))
    : plans;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        className={`pmg-combo${selected ? "" : " is-empty"}`}
      >
        {selected ? (
          <span className="pmg-combo-value">
            <span className="pmg-combo-name">{selected.name}</span>
            <span className="pmg-combo-track">{selected.trackTitle}</span>
          </span>
        ) : (
          <span className="pmg-combo-name">{placeholder}</span>
        )}
        <SelectorIcon />
      </button>

      {open && rect && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={panelRef}
              id={panelId}
              className="pmg-combo-panel"
              style={{ top: rect.top, left: rect.left, width: rect.width }}
            >
              <input
                autoFocus
                className="pmg-combo-search"
                placeholder="Search plans…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="pmg-combo-list">
                {filtered.length === 0 && (
                  <div className="pmg-combo-empty">No plan found.</div>
                )}
                {filtered.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    className={`pmg-combo-item${value === plan.id ? " selected" : ""}`}
                    onClick={() => {
                      onChange(plan.id);
                      setOpen(false);
                    }}
                  >
                    <span className="pmg-combo-tick">
                      {value === plan.id ? <CheckIcon size={13} /> : null}
                    </span>
                    <span className="pmg-combo-item-body">
                      <span className="pmg-combo-item-name">{plan.name}</span>
                      <span className="pmg-combo-item-sub">
                        {plan.trackTitle} · ₦{plan.price.toLocaleString()}/mo
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminPlansPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const [tracks, setTracks] = useState<ApiTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  // Bundles
  const [bundles, setBundles] = useState<ApiBundle[]>([]);
  const [bundleDialog, setBundleDialog] = useState<{
    open: boolean;
    mode: "create" | "edit";
    data: ApiBundle | null;
  }>({ open: false, mode: "create", data: null });
  const [bundleForm, setBundleForm] = useState(blankBundle());
  const [bundleSaving, setBundleSaving] = useState(false);

  // Flat list of all active plans for the bundle combobox
  const allPlans = tracks.flatMap((t) =>
    t.plans
      .filter((p) => p.isActive && !p.isCustom)
      .map((p) => ({
        id: p.id,
        name: p.name,
        trackTitle: t.title,
        price: p.price,
        // used for combobox filtering
        searchLabel: `${t.title} ${p.name}`,
      })),
  );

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

  const fetchBundles = () => {
    api
      .get("/admin/plans/bundles")
      .then((res) => setBundles(res.data))
      .catch(() => {});
  };

  useEffect(() => {
    if (!allowed) return;
    fetchTracks();
    fetchBundles();
  }, [allowed]);

  // ── Bundle handlers ──────────────────────────────────────────────────────────
  const openCreateBundle = () => {
    setBundleForm(blankBundle());
    setBundleDialog({ open: true, mode: "create", data: null });
  };

  const openEditBundle = (bundle: ApiBundle) => {
    setBundleForm({
      name: bundle.name,
      description: bundle.description ?? "",
      groupLabel: bundle.groupLabel,
      groupTitle: bundle.groupTitle,
      groupDesc: bundle.groupDesc ?? "",
      layout: bundle.layout ?? "table",
      planIds: bundle.plans.map((bp) => bp.plan.id),
      bundlePrice: bundle.bundlePrice,
      highlight: bundle.highlight,
      order: bundle.order,
    });
    setBundleDialog({ open: true, mode: "edit", data: bundle });
  };

  const saveBundle = async () => {
    if (bundleForm.planIds.length < 2) {
      toast.error("A bundle requires at least 2 plans");
      return;
    }
    if (bundleForm.planIds.some((id) => !id)) {
      toast.error("Please select a plan for each slot");
      return;
    }
    setBundleSaving(true);
    try {
      const payload = {
        ...bundleForm,
        bundlePrice: Number(bundleForm.bundlePrice),
        description: bundleForm.description || null,
        groupDesc: bundleForm.groupDesc || null,
      };
      if (bundleDialog.mode === "create") {
        await api.post("/admin/plans/bundles", payload);
        toast.success("Bundle created");
      } else {
        await api.patch(
          `/admin/plans/bundles/${bundleDialog.data!.id}`,
          payload,
        );
        toast.success("Bundle updated");
      }
      setBundleDialog({ open: false, mode: "create", data: null });
      fetchBundles();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to save bundle");
    } finally {
      setBundleSaving(false);
    }
  };

  const deleteBundle = async (bundle: ApiBundle) => {
    if (!confirm(`Delete bundle "${bundle.name}"?`)) return;
    try {
      await api.delete(`/admin/plans/bundles/${bundle.id}`);
      toast.success("Bundle deleted");
      fetchBundles();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to delete bundle");
    }
  };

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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to deactivate plan");
    }
  };

  if (!allowed) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <NextLink href="/a/plans" className="card-link" style={{ fontSize: 13 }}>
            ← Back to plans
          </NextLink>
          <h1 className="page-title" style={{ marginTop: 6 }}>Plan management</h1>
          <p className="page-sub">
            Reorder tracks and plans, edit the feature matrix, and manage bundles
          </p>
        </div>
        <button className="btn btn-primary" type="button" onClick={openCreateTrack}>
          <PlusIcon /> Add track
        </button>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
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
            <div className="pmg-track-list">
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
                  onRefresh={fetchTracks}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* ── Bundles Section ───────────────────────────────────────────────────── */}
      <div className="pmg-bundles">
        <div className="card-header">
          <div>
            <div className="card-title">Bundle offers</div>
            <div className="card-sub">
              Paired plan bundles shown on the pricing page
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" type="button" onClick={openCreateBundle}>
            <PlusIcon /> Add bundle
          </button>
        </div>

        {bundles.length === 0 ? (
          <div className="card">
            <div className="empty">
              <div className="empty-title">No bundles yet.</div>
              <div className="empty-sub">
                Click &quot;Add bundle&quot; to create one.
              </div>
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <div className="pmg-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Bundle</th>
                    <th>Plans</th>
                    <th>Regular total</th>
                    <th>Bundle price</th>
                    <th>Layout</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {bundles.map((bundle) => {
                    const regular = bundle.plans.reduce(
                      (s, bp) => s + bp.plan.price,
                      0,
                    );
                    const saving = Math.round(
                      (regular - bundle.bundlePrice) * 12,
                    );
                    return (
                      <tr key={bundle.id}>
                        <td>
                          <div className="pmg-bundle-name">
                            <span className="td-primary">{bundle.name}</span>
                            {bundle.highlight && (
                              <span className="tag tag-warn">Popular</span>
                            )}
                            {!bundle.isActive && (
                              <span className="tag tag-neutral">Inactive</span>
                            )}
                          </div>
                          {bundle.description && (
                            <div className="td-sub">{bundle.description}</div>
                          )}
                        </td>
                        <td>
                          <div className="pmg-chips">
                            {bundle.plans.map((bp) => (
                              <span key={bp.plan.id} className="pmg-chip">
                                {bp.plan.name}
                                <span className="pmg-chip-price">
                                  ₦{(bp.plan.price / 1000).toFixed(0)}k
                                </span>
                              </span>
                            ))}
                          </div>
                          <div className="td-sub">
                            {bundle.plans.length} plans
                          </div>
                        </td>
                        <td className="td-mono pmg-strike">
                          ₦{regular.toLocaleString()}/mo
                        </td>
                        <td>
                          <div className="td-mono pmg-bundle-price">
                            ₦{bundle.bundlePrice.toLocaleString()}/mo
                          </div>
                          <div className="pmg-saving">
                            Save ₦{saving.toLocaleString()}/yr
                          </div>
                        </td>
                        <td>
                          <span
                            className={`tag ${
                              bundle.layout === "card" ? "tag-info" : "tag-neutral"
                            }`}
                          >
                            {bundle.layout ?? "table"}
                          </span>
                        </td>
                        <td className="td-actions">
                          <button
                            className="btn btn-ghost btn-sm"
                            type="button"
                            onClick={() => openEditBundle(bundle)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            type="button"
                            style={{ color: "var(--signal)" }}
                            onClick={() => deleteBundle(bundle)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ── Bundle Dialog ─────────────────────────────────────────────────────── */}
      <div
        className={`modal-backdrop${bundleDialog.open ? " open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !bundleSaving)
            setBundleDialog((p) => ({ ...p, open: false }));
        }}
      >
        <div className="modal pmg-modal-lg" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">
              {bundleDialog.mode === "create" ? "Add bundle" : "Edit bundle"}
            </div>
            <button
              className="icon-btn modal-close"
              type="button"
              onClick={() => setBundleDialog((p) => ({ ...p, open: false }))}
              aria-label="Close"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="modal-body">
            <Field label="Bundle name">
              <input
                className="form-input"
                value={bundleForm.name}
                onChange={(e) =>
                  setBundleForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Essential Bundle"
              />
            </Field>
            <Field label="Description (optional)">
              <input
                className="form-input"
                value={bundleForm.description}
                onChange={(e) =>
                  setBundleForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="e.g. Small teams, single web presence"
              />
            </Field>
            <div className="form-row-2">
              <Field label="Group badge label">
                <input
                  className="form-input"
                  value={bundleForm.groupLabel}
                  onChange={(e) =>
                    setBundleForm((p) => ({ ...p, groupLabel: e.target.value }))
                  }
                  placeholder="BUNDLE — INFRASTRUCTURE"
                />
              </Field>
              <Field label="Group section title">
                <input
                  className="form-input"
                  value={bundleForm.groupTitle}
                  onChange={(e) =>
                    setBundleForm((p) => ({ ...p, groupTitle: e.target.value }))
                  }
                  placeholder="Infrastructure Bundles"
                />
              </Field>
            </div>
            <Field label="Group description (optional)">
              <textarea
                className="form-textarea pmg-textarea-sm"
                rows={2}
                value={bundleForm.groupDesc}
                onChange={(e) =>
                  setBundleForm((p) => ({ ...p, groupDesc: e.target.value }))
                }
                placeholder="One partner across your full infrastructure stack..."
              />
            </Field>
            {/* Layout toggle */}
            <div className="form-group">
              <label className="form-label">Layout style</label>
              <div className="pmg-segment">
                {(["table", "card"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setBundleForm((p) => ({ ...p, layout: l }))}
                    className={`pmg-segment-opt${bundleForm.layout === l ? " active" : ""}`}
                  >
                    {l === "table" ? "Table (2-column)" : "Card (multi-plan)"}
                  </button>
                ))}
              </div>
              <div className="form-hint">
                {bundleForm.layout === "table"
                  ? "Shows each plan in its own column — best for 2–3 plans."
                  : "Shows plans as chips inside cards — best for 3+ plans."}
              </div>
            </div>

            {/* Dynamic plan list */}
            <div className="form-group">
              <div className="pmg-label-row">
                <label className="form-label" style={{ marginBottom: 0 }}>
                  Plans (minimum 2)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setBundleForm((p) => ({
                      ...p,
                      planIds: [...p.planIds, ""],
                    }))
                  }
                  className="pmg-inline-add"
                >
                  <PlusIcon /> Add plan
                </button>
              </div>
              <div className="pmg-slot-list">
                {bundleForm.planIds.map((planId, i) => (
                  <div key={i} className="pmg-slot">
                    <span className="pmg-slot-index">{i + 1}</span>
                    <div className="pmg-slot-field">
                      <PlanCombobox
                        value={planId}
                        onChange={(id) =>
                          setBundleForm((p) => {
                            const ids = [...p.planIds];
                            ids[i] = id;
                            return { ...p, planIds: ids };
                          })
                        }
                        plans={allPlans}
                      />
                    </div>
                    {bundleForm.planIds.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setBundleForm((p) => ({
                            ...p,
                            planIds: p.planIds.filter((_, j) => j !== i),
                          }))
                        }
                        className="pmg-row-del"
                        aria-label="Remove plan slot"
                      >
                        <CloseIcon size={14} />
                      </button>
                    )}
                  </div>
                ))}
                {bundleForm.planIds.length === 0 && (
                  <div className="form-hint">
                    Click &ldquo;Add plan&rdquo; above to add plans to this
                    bundle.
                  </div>
                )}
              </div>
            </div>

            <Field label="Bundle price (₦/month)">
              <input
                className="form-input"
                type="number"
                value={bundleForm.bundlePrice}
                onChange={(e) =>
                  setBundleForm((p) => ({
                    ...p,
                    bundlePrice: Number(e.target.value),
                  }))
                }
                placeholder="e.g. 110000"
              />
            </Field>
            <label className="pmg-check" htmlFor="bundleHighlight">
              <input
                id="bundleHighlight"
                type="checkbox"
                className="pmg-checkbox"
                checked={bundleForm.highlight}
                onChange={(e) =>
                  setBundleForm((p) => ({ ...p, highlight: e.target.checked }))
                }
              />
              Mark as most popular
            </label>
            <Field label="Order">
              <input
                className="form-input"
                type="number"
                value={bundleForm.order}
                onChange={(e) =>
                  setBundleForm((p) => ({
                    ...p,
                    order: Number(e.target.value),
                  }))
                }
              />
            </Field>
          </div>
          <div className="modal-foot">
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => setBundleDialog((p) => ({ ...p, open: false }))}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={saveBundle}
              disabled={bundleSaving}
            >
              {bundleSaving ? "Saving…" : "Save bundle"}
            </button>
          </div>
        </div>
      </div>

      {/* ── Track Dialog ──────────────────────────────────────────────────────── */}
      <div
        className={`modal-backdrop${trackDialog.open ? " open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !trackSaving)
            setTrackDialog((p) => ({ ...p, open: false }));
        }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">
              {trackDialog.mode === "create" ? "Add track" : "Edit track"}
            </div>
            <button
              className="icon-btn modal-close"
              type="button"
              onClick={() => setTrackDialog((p) => ({ ...p, open: false }))}
              aria-label="Close"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="modal-body">
            <Field label="Label (e.g. TRACK 1 — WEB & DIGITAL CARE PLANS)">
              <input
                className="form-input"
                value={trackForm.label}
                onChange={(e) =>
                  setTrackForm((p) => ({ ...p, label: e.target.value }))
                }
              />
            </Field>
            <Field label="Title (e.g. Website Management & Security)">
              <input
                className="form-input"
                value={trackForm.title}
                onChange={(e) =>
                  setTrackForm((p) => ({ ...p, title: e.target.value }))
                }
              />
            </Field>
            <Field label="Subtitle">
              <textarea
                className="form-textarea pmg-textarea-sm"
                rows={3}
                value={trackForm.subtitle}
                onChange={(e) =>
                  setTrackForm((p) => ({ ...p, subtitle: e.target.value }))
                }
              />
            </Field>
            <Field label="Color">
              <div className="pmg-swatches">
                {COLOR_PALETTE.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onClick={() =>
                      setTrackForm((p) => ({ ...p, color: c.value }))
                    }
                    className={`pmg-swatch ${c.swatch}${trackForm.color === c.value ? " selected" : ""}`}
                    aria-label={c.label}
                  >
                    {trackForm.color === c.value && <CheckIcon size={14} />}
                  </button>
                ))}
              </div>
              {/* Live preview */}
              <div className="pmg-swatch-preview">
                <span className={`tag ${trackForm.color}`}>Preview label</span>
              </div>
            </Field>
            <Field label="Order">
              <input
                className="form-input"
                type="number"
                value={trackForm.order}
                onChange={(e) =>
                  setTrackForm((p) => ({ ...p, order: Number(e.target.value) }))
                }
              />
            </Field>
          </div>
          <div className="modal-foot">
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => setTrackDialog((p) => ({ ...p, open: false }))}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={saveTrack}
              disabled={trackSaving}
            >
              {trackSaving ? "Saving…" : "Save track"}
            </button>
          </div>
        </div>
      </div>

      {/* ── Plan Dialog ───────────────────────────────────────────────────────── */}
      <div
        className={`modal-backdrop${planDialog.open ? " open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !planSaving)
            setPlanDialog((p) => ({ ...p, open: false }));
        }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">
              {planDialog.mode === "create" ? "Add plan" : "Edit plan"}
            </div>
            <button
              className="icon-btn modal-close"
              type="button"
              onClick={() => setPlanDialog((p) => ({ ...p, open: false }))}
              aria-label="Close"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="modal-body">
            <Field label="Plan name">
              <input
                className="form-input"
                value={planForm.name}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. STARTER"
              />
            </Field>
            {/* Custom pricing toggle */}
            <label className="pmg-custom-toggle" htmlFor="isCustom">
              <input
                id="isCustom"
                type="checkbox"
                className="pmg-checkbox"
                checked={planForm.isCustom}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, isCustom: e.target.checked }))
                }
              />
              <span>
                <span className="pmg-custom-title">Custom pricing</span>
                <span className="pmg-custom-sub">
                  No fixed price, shows &quot;Request Custom Proposal&quot;
                  button
                </span>
              </span>
            </label>

            <div className="form-row-2">
              <Field label="Monthly price (₦)">
                <input
                  className="form-input"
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
                  style={planForm.isCustom ? { opacity: 0.4 } : undefined}
                />
              </Field>
              <Field label="Setup fee (₦) (optional)">
                <input
                  className="form-input"
                  type="number"
                  value={planForm.setupFee}
                  onChange={(e) =>
                    setPlanForm((p) => ({ ...p, setupFee: e.target.value }))
                  }
                  placeholder="Leave blank if none"
                />
              </Field>
            </div>
            <Field label="For label (who is this plan for?)">
              <input
                className="form-input"
                value={planForm.forLabel}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, forLabel: e.target.value }))
                }
                placeholder="For: Micro-businesses and startups"
              />
            </Field>
            <Field label="Response time">
              <input
                className="form-input"
                value={planForm.responseTime}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, responseTime: e.target.value }))
                }
                placeholder="Critical issue response: < 8 hours"
              />
            </Field>
            <Field label="Paystack plan ID (monthly) — for recurring single-plan">
              <input
                className="form-input"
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
              <textarea
                className="form-textarea"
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
            <label className="pmg-check" htmlFor="highlight">
              <input
                id="highlight"
                type="checkbox"
                className="pmg-checkbox"
                checked={planForm.highlight}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, highlight: e.target.checked }))
                }
              />
              Mark as popular / highlighted
            </label>
            <Field label="Order">
              <input
                className="form-input"
                type="number"
                value={planForm.order}
                onChange={(e) =>
                  setPlanForm((p) => ({ ...p, order: Number(e.target.value) }))
                }
              />
            </Field>
          </div>
          <div className="modal-foot">
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => setPlanDialog((p) => ({ ...p, open: false }))}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={savePlan}
              disabled={planSaving}
            >
              {planSaving ? "Saving…" : "Save plan"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="form-group">
    <label className="form-label">{label}</label>
    {children}
  </div>
);
