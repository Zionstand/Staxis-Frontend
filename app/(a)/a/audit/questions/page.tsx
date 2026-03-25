"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  IconPlus,
  IconPencil,
  IconTrash,
  IconChevronDown,
  IconChevronUp,
  IconGripVertical,
  IconToggleLeft,
  IconToggleRight,
  IconLoader2,
  IconChartDots,
  IconCopy,
  IconUpload,
  IconDownload,
} from "@tabler/icons-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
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
import { cn } from "@/lib/utils";

// ─── Types ──────────────────────────────────────────────────────────────────────

type RiskLevel = "CRITICAL" | "HIGH" | "MEDIUM";

interface AuditOption {
  id: string;
  text: string;
  score: number;
  order: number;
}

interface AuditQuestion {
  id: string;
  text: string;
  riskLevel: RiskLevel;
  order: number;
  isActive: boolean;
  trackId: string;
  track: { id: string; title: string; label: string; color: string };
  options: AuditOption[];
}

interface Track {
  id: string;
  label: string;
  color: string;
  title: string;
}

// ─── Helpers ────────────────────────────────────────────────────────────────────

const RISK_OPTIONS: { value: RiskLevel; label: string; className: string }[] = [
  {
    value: "CRITICAL",
    label: "Critical",
    className: "bg-red-100 text-red-700",
  },
  { value: "HIGH", label: "High", className: "bg-amber-100 text-amber-700" },
  { value: "MEDIUM", label: "Medium", className: "bg-blue-100 text-blue-700" },
];

function RiskBadge({ level }: { level: RiskLevel }) {
  const cfg = RISK_OPTIONS.find((r) => r.value === level)!;
  return (
    <span
      className={cn(
        "text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded",
        cfg.className,
      )}
    >
      {cfg.label}
    </span>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

// ─── Sortable Question Row ───────────────────────────────────────────────────────

function SortableQuestion({
  question,
  onEdit,
  onDelete,
  onToggle,
  onDuplicate,
  isToggling,
  isDuplicating,
}: {
  question: AuditQuestion;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
  onDuplicate: () => void;
  isToggling: boolean;
  isDuplicating: boolean;
}) {
  const [open, setOpen] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: question.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex flex-col md:flex-row items-start gap-2 px-4 pb-4 pt-4 border-b last:border-0">
          <button
            className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground touch-none shrink-0 mt-0.5"
            {...attributes}
            {...listeners}
            aria-label="Drag to reorder"
          >
            <IconGripVertical className="size-4" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2 flex-wrap mb-1">
              <RiskBadge level={question.riskLevel} />
              {!question.isActive && (
                <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-100 text-slate-400">
                  Inactive
                </span>
              )}
            </div>
            <p
              className={cn(
                "text-sm leading-relaxed",
                !question.isActive && "opacity-50",
              )}
            >
              {question.text}
            </p>

            <CollapsibleTrigger asChild>
              <button className="mt-2 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                {open ? (
                  <IconChevronUp className="size-3" />
                ) : (
                  <IconChevronDown className="size-3" />
                )}
                {question.options.length} option
                {question.options.length !== 1 ? "s" : ""}
              </button>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <div className="mt-2 flex flex-wrap gap-2">
                {question.options.map((opt) => (
                  <div
                    key={opt.id}
                    className="flex items-center gap-1.5 text-xs border rounded-full px-3 py-1"
                  >
                    <span>{opt.text}</span>
                    <span className="font-bold text-teal-600">
                      {opt.score}pt{opt.score !== 1 ? "s" : ""}
                    </span>
                  </div>
                ))}
              </div>
            </CollapsibleContent>
          </div>
          <div className="flex gap-1 shrink-0">
            <Button
              size="icon"
              variant="ghost"
              onClick={onToggle}
              disabled={isToggling}
              title={question.isActive ? "Deactivate" : "Activate"}
            >
              {isToggling ? (
                <IconLoader2 className="size-4 animate-spin text-muted-foreground" />
              ) : question.isActive ? (
                <IconToggleRight className="size-4 text-teal-600" />
              ) : (
                <IconToggleLeft className="size-4 text-muted-foreground" />
              )}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="flex-1"
              onClick={onDuplicate}
              disabled={isDuplicating}
              title="Duplicate question"
            >
              {isDuplicating ? (
                <IconLoader2 className="size-4 animate-spin text-muted-foreground" />
              ) : (
                <IconCopy className="size-4" />
              )}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="flex-1"
              onClick={onEdit}
            >
              <IconPencil className="size-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="size-8 text-destructive"
              onClick={onDelete}
            >
              <IconTrash className="size-4" />
            </Button>
          </div>
        </div>
      </Collapsible>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────────

export default function AuditQuestionsPage() {
  useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const router = useRouter();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [questions, setQuestions] = useState<AuditQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTrackId, setActiveTrackId] = useState<string>("ALL");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  // Toggle loading state
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Duplicate loading state
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  // Bulk import dialog
  const [importOpen, setImportOpen] = useState(false);
  const [importPreview, setImportPreview] = useState<
    Array<{
      text: string;
      trackId: string;
      trackTitle: string;
      riskLevel: string;
      optionCount: number;
      valid: boolean;
      error?: string;
    }>
  >([]);
  const [importRaw, setImportRaw] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<AuditQuestion | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Question dialog
  const [qDialog, setQDialog] = useState<{
    open: boolean;
    mode: "create" | "edit";
    data: AuditQuestion | null;
  }>({ open: false, mode: "create", data: null });
  const [qForm, setQForm] = useState({
    text: "",
    trackId: "",
    riskLevel: "HIGH" as RiskLevel,
    order: 0,
    isActive: true,
  });
  const [qSaving, setQSaving] = useState(false);

  // Options (within question dialog)
  const [optionForms, setOptionForms] = useState<
    Array<{ text: string; score: string; id?: string }>
  >([]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [tracksRes, questionsRes] = await Promise.all([
        api.get("/plans"),
        api.get("/audit/questions"),
      ]);
      const trackList: Track[] = tracksRes.data.map((t: any) => ({
        id: t.id,
        label: t.label,
        color: t.color,
        title: t.title,
      }));
      setTracks(trackList);
      setQuestions(questionsRes.data);
      // Default expand all tracks
      const init: Record<string, boolean> = { ALL: true };
      for (const t of trackList) init[t.id] = true;
      setExpanded((p) => ({ ...init, ...p }));
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Filtered questions by active track ─────────────────────────────────────

  const filteredQuestions =
    activeTrackId === "ALL"
      ? questions
      : questions.filter((q) => q.trackId === activeTrackId);

  // Group by track for display — always sorted by order field
  const questionsByTrack = tracks.map((track) => ({
    track,
    questions: filteredQuestions
      .filter((q) => q.trackId === track.id)
      .sort((a, b) => a.order - b.order),
  }));

  // ── Drag-and-drop reorder ───────────────────────────────────────────────────

  async function handleDragEnd(event: DragEndEvent, trackId: string) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    // Work with the sorted list so indices match visual order
    const trackQs = questions
      .filter((q) => q.trackId === trackId)
      .sort((a, b) => a.order - b.order);

    const oldIndex = trackQs.findIndex((q) => q.id === active.id);
    const newIndex = trackQs.findIndex((q) => q.id === over.id);
    const reordered = arrayMove(trackQs, oldIndex, newIndex);

    // Optimistic update: assign new order values immediately
    const orderMap = new Map(reordered.map((q, i) => [q.id, i]));
    setQuestions((prev) =>
      prev.map((q) =>
        orderMap.has(q.id) ? { ...q, order: orderMap.get(q.id)! } : q,
      ),
    );

    try {
      await api.patch("/audit/questions/reorder", {
        items: reordered.map((q, i) => ({ id: q.id, order: i })),
      });
    } catch {
      toast.error("Failed to save order");
      fetchData();
    }
  }

  // ── Question CRUD ───────────────────────────────────────────────────────────

  function openCreateQuestion(trackId?: string) {
    setQForm({
      text: "",
      trackId: trackId ?? tracks[0]?.id ?? "",
      riskLevel: "HIGH",
      order: 0,
      isActive: true,
    });
    setOptionForms([
      { text: "", score: "2" },
      { text: "", score: "1" },
      { text: "", score: "0" },
    ]);
    setQDialog({ open: true, mode: "create", data: null });
  }

  function openEditQuestion(q: AuditQuestion) {
    setQForm({
      text: q.text,
      trackId: q.trackId,
      riskLevel: q.riskLevel,
      order: q.order,
      isActive: q.isActive,
    });
    setOptionForms(
      q.options.map((o) => ({
        id: o.id,
        text: o.text,
        score: String(o.score),
      })),
    );
    setQDialog({ open: true, mode: "edit", data: q });
  }

  async function saveQuestion() {
    if (!qForm.text.trim()) {
      toast.error("Question text is required");
      return;
    }
    if (!qForm.trackId) {
      toast.error("Please select a track");
      return;
    }
    const validOptions = optionForms.filter((o) => o.text.trim());
    if (validOptions.length < 2) {
      toast.error("At least 2 options are required");
      return;
    }

    setQSaving(true);
    try {
      if (qDialog.mode === "create") {
        await api.post("/audit/questions", {
          text: qForm.text,
          trackId: qForm.trackId,
          riskLevel: qForm.riskLevel,
          order: qForm.order,
          isActive: qForm.isActive,
          options: validOptions.map((o, i) => ({
            text: o.text,
            score: Number(o.score) || 0,
            order: i,
          })),
        });
        toast.success("Question created");
      } else {
        const q = qDialog.data!;
        await api.patch(`/audit/questions/${q.id}`, {
          text: qForm.text,
          trackId: qForm.trackId,
          riskLevel: qForm.riskLevel,
          order: qForm.order,
          isActive: qForm.isActive,
        });

        // Handle options: update existing, create new, delete removed
        const existingIds = new Set(q.options.map((o) => o.id));
        const keptIds = new Set(
          optionForms.filter((o) => o.id).map((o) => o.id!),
        );

        // Delete removed options
        for (const oldId of existingIds) {
          if (!keptIds.has(oldId)) {
            await api
              .delete(`/audit/questions/${q.id}/options/${oldId}`)
              .catch(() => {});
          }
        }
        // Update or create options
        for (let i = 0; i < optionForms.length; i++) {
          const o = optionForms[i];
          if (!o.text.trim()) continue;
          if (o.id) {
            await api
              .patch(`/audit/questions/${q.id}/options/${o.id}`, {
                text: o.text,
                score: Number(o.score) || 0,
                order: i,
              })
              .catch(() => {});
          } else {
            await api
              .post(`/audit/questions/${q.id}/options`, {
                text: o.text,
                score: Number(o.score) || 0,
                order: i,
              })
              .catch(() => {});
          }
        }
        toast.success("Question updated");
      }
      setQDialog({ open: false, mode: "create", data: null });
      fetchData();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to save question");
    } finally {
      setQSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/audit/questions/${deleteTarget.id}`);
      toast.success("Question deleted");
      setDeleteTarget(null);
      fetchData();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to delete");
    } finally {
      setDeleting(false);
    }
  }

  function downloadTemplate() {
    const trackNames = tracks.map((t) => t.title).join(", ");
    const rows = [
      `# HOW TO USE: Fill in rows below this section. Delete these # comment lines if you like.`,
      `# AVAILABLE TRACKS (use exact name): ${trackNames}`,
      `# RISK LEVELS: CRITICAL, HIGH, MEDIUM`,
      `# ACTIVE: TRUE or FALSE`,
      `# OPTIONS: write each option as "Answer Text:Score" and separate multiple with a pipe |`,
      `# Example options cell: Yes, fully implemented:2|Partially implemented:1|Not implemented:0`,
      `#`,
      `Question Text,Track,Risk Level,Active,Options`,
      ...tracks.map(
        (t) =>
          `"Sample question for ${t.title}?","${t.title}","HIGH","TRUE","Yes, fully implemented:2|Partially implemented:1|Not implemented:0"`,
      ),
    ];
    const blob = new Blob([rows.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "audit-questions-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const content = ev.target?.result as string;
        const isCSV =
          file.name.endsWith(".csv") || file.type === "text/csv";

        // Build lookup maps: title→id (case-insensitive) and id→title
        const trackByName = new Map(
          tracks.map((t) => [t.title.toLowerCase(), t]),
        );
        const trackById = new Map(tracks.map((t) => [t.id, t.title]));

        let rawList: any[] = [];

        if (isCSV) {
          const lines = content.split(/\r?\n/);
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("#")) continue;
            const cols = parseCSVLine(trimmed);
            // Skip header row
            if (
              cols[0].toLowerCase() === "question text" ||
              cols[0].toLowerCase() === "text"
            )
              continue;
            const [text, trackName, riskLevel, active, optionsRaw] = cols;
            const track = trackByName.get((trackName ?? "").toLowerCase());
            const optionPairs = (optionsRaw ?? "")
              .split("|")
              .map((s) => s.trim())
              .filter(Boolean)
              .map((pair) => {
                const lastColon = pair.lastIndexOf(":");
                const optText =
                  lastColon >= 0 ? pair.slice(0, lastColon).trim() : pair;
                const score =
                  lastColon >= 0 ? Number(pair.slice(lastColon + 1)) : 0;
                return { text: optText, score: isNaN(score) ? 0 : score };
              });
            rawList.push({
              text: text ?? "",
              trackId: track?.id ?? trackName ?? "",
              _trackName: trackName ?? "",
              riskLevel: (riskLevel ?? "MEDIUM").toUpperCase(),
              isActive: (active ?? "TRUE").toUpperCase() !== "FALSE",
              options: optionPairs,
            });
          }
        } else {
          // JSON fallback
          const parsed = JSON.parse(content);
          rawList = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed.questions)
              ? parsed.questions
              : [];
          // Normalize: if JSON uses track name instead of id, resolve it
          rawList = rawList.map((q: any) => {
            if (q.trackId && !trackById.has(q.trackId)) {
              const resolved = trackByName.get(
                (q.trackId ?? "").toLowerCase(),
              );
              return resolved ? { ...q, trackId: resolved.id } : q;
            }
            return q;
          });
        }

        if (rawList.length === 0) {
          toast.error("No questions found in file");
          return;
        }

        const preview = rawList.map((q: any) => {
          if (!q.text?.trim())
            return {
              ...q,
              valid: false,
              error: "Missing question text",
              trackTitle: "",
              optionCount: 0,
            };
          if (!q.trackId || !trackById.has(q.trackId))
            return {
              ...q,
              valid: false,
              error: `Unknown track: "${q._trackName || q.trackId}"`,
              trackTitle: "?",
              optionCount: q.options?.length ?? 0,
            };
          if (!Array.isArray(q.options) || q.options.length < 2)
            return {
              ...q,
              valid: false,
              error: "Needs at least 2 options",
              trackTitle: trackById.get(q.trackId)!,
              optionCount: q.options?.length ?? 0,
            };
          return {
            text: q.text,
            trackId: q.trackId,
            trackTitle: trackById.get(q.trackId)!,
            riskLevel: q.riskLevel ?? "MEDIUM",
            isActive: q.isActive ?? true,
            options: q.options,
            optionCount: q.options.length,
            valid: true,
          };
        });

        setImportRaw(rawList);
        setImportPreview(preview);
      } catch {
        toast.error("Could not parse file. Check the format and try again.");
      }
    };
    reader.readAsText(file);
    // Reset input so the same file can be re-selected
    e.target.value = "";
  }

  async function confirmImport() {
    const validItems = importRaw
      .filter((_, i) => importPreview[i]?.valid)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .map(({ _trackName, ...rest }) => rest);
    if (validItems.length === 0) return;
    setImporting(true);
    try {
      const res = await api.post("/audit/questions/bulk", {
        questions: validItems,
      });
      toast.success(
        `${res.data.imported} question${res.data.imported !== 1 ? "s" : ""} imported`,
      );
      setImportOpen(false);
      setImportPreview([]);
      setImportRaw([]);
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Import failed");
    } finally {
      setImporting(false);
    }
  }

  async function duplicateQuestion(q: AuditQuestion) {
    setDuplicatingId(q.id);
    try {
      const res = await api.post(`/audit/questions/${q.id}/duplicate`);
      const created: AuditQuestion = res.data;
      setQuestions((prev) => [...prev, created]);
      toast.success(
        "Question duplicated — it's inactive by default. Edit to review.",
      );
      openEditQuestion(created);
    } catch {
      toast.error("Failed to duplicate question");
    } finally {
      setDuplicatingId(null);
    }
  }

  async function toggleQuestion(q: AuditQuestion) {
    setTogglingId(q.id);
    try {
      await api.patch(`/audit/questions/${q.id}`, { isActive: !q.isActive });
      setQuestions((prev) =>
        prev.map((item) =>
          item.id === q.id ? { ...item, isActive: !q.isActive } : item,
        ),
      );
      toast.success(q.isActive ? "Question deactivated" : "Question activated");
    } catch {
      toast.error("Failed to update");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-1">
        <PageHeader
          title="Audit Questions"
          description="Manage questions, options, and scoring per service track"
          back
        />
        <div className="flex gap-2 w-full md:w-auto">
          <Button
            variant="outline"
            className="flex-1 md:flex-none"
            onClick={() => router.push("/a/audit/thresholds")}
          >
            <IconChartDots className="size-4" /> Thresholds
          </Button>
          <Button
            variant="outline"
            className="flex-1 md:flex-none"
            onClick={() => {
              setImportPreview([]);
              setImportRaw([]);
              setImportOpen(true);
            }}
          >
            <IconUpload className="size-4" /> Import
          </Button>
          <Button
            className="flex-1 md:flex-none"
            onClick={() => openCreateQuestion()}
          >
            <IconPlus className="size-4" /> Add Question
          </Button>
        </div>
      </div>

      {/* Track filter tabs */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setActiveTrackId("ALL")}
          className={cn(
            "px-3 py-1.5 rounded-full text-xs font-semibold border transition-all",
            activeTrackId === "ALL"
              ? "bg-foreground text-background border-foreground"
              : "border-input text-muted-foreground hover:border-foreground",
          )}
        >
          All ({questions.length})
        </button>
        {tracks.map((t) => {
          const count = questions.filter((q) => q.trackId === t.id).length;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTrackId(t.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all",
                activeTrackId === t.id
                  ? "bg-foreground text-background border-foreground"
                  : "border-input text-muted-foreground hover:border-foreground",
              )}
            >
              <Badge
                className={cn(t.color, "text-[9px] border-none px-1 py-0")}
              >
                {t.title}
              </Badge>
              {count}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader text="Loading questions..." />
        </div>
      ) : (
        <div className="space-y-4">
          {questionsByTrack
            .filter(
              ({ questions: qs }) => qs.length > 0 || activeTrackId === "ALL",
            )
            .map(({ track, questions: trackQs }) => (
              <Card className="pb-0" key={track.id}>
                <CardHeader className="pb-0 border-b flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{track.title}</span>
                    <span className="text-xs text-muted-foreground">
                      ({trackQs.length})
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openCreateQuestion(track.id)}
                  >
                    <IconPlus /> Add
                  </Button>
                </CardHeader>
                <CardContent className="px-0">
                  {trackQs.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      No questions yet for this track.
                    </p>
                  ) : (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={(e) => handleDragEnd(e, track.id)}
                    >
                      <SortableContext
                        items={trackQs.map((q) => q.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="divide-y rounded-b-xl overflow-hidden">
                          {trackQs.map((q) => (
                            <SortableQuestion
                              key={q.id}
                              question={q}
                              onEdit={() => openEditQuestion(q)}
                              onDelete={() => setDeleteTarget(q)}
                              onToggle={() => toggleQuestion(q)}
                              onDuplicate={() => duplicateQuestion(q)}
                              isToggling={togglingId === q.id}
                              isDuplicating={duplicatingId === q.id}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  )}
                </CardContent>
              </Card>
            ))}
        </div>
      )}

      {/* ── Delete Confirmation ──────────────────────────────────────────────── */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this question?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the question and all its options.
              Existing audit submissions that included this question will retain
              their recorded answers, but the question text will no longer be
              available.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteTarget && (
            <div className="my-1 p-3 bg-muted rounded-md text-sm text-muted-foreground line-clamp-3">
              "{deleteTarget.text}"
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete Question"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Bulk Import Dialog ───────────────────────────────────────────────── */}
      <Dialog
        open={importOpen}
        onOpenChange={(o) => {
          if (!importing) setImportOpen(o);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Bulk Import Questions</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 overflow-y-auto flex-1 py-2 pr-1">
            <p className="text-sm text-muted-foreground">
              Upload a <strong>CSV</strong> or <strong>Excel-exported CSV</strong> file. Download
              the template to see the correct format. Each row needs a question,
              track name, risk level, and at least 2 options.
            </p>

            <div className="flex gap-2">
              <label className="flex-1">
                <div className="flex items-center justify-center gap-2 border-2 border-dashed rounded-lg p-4 cursor-pointer hover:border-foreground transition-colors text-sm text-muted-foreground hover:text-foreground">
                  <IconUpload className="size-4" />
                  Choose CSV file
                </div>
                <input
                  type="file"
                  accept=".csv,text/csv,.json,application/json"
                  className="sr-only"
                  onChange={handleImportFile}
                />
              </label>
              <Button
                variant="outline"
                onClick={downloadTemplate}
                className="shrink-0"
              >
                <IconDownload className="size-4" /> Template
              </Button>
            </div>

            {importPreview.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Preview — {importPreview.length} question
                    {importPreview.length !== 1 ? "s" : ""}
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {importPreview.filter((p) => p.valid).length} valid ·{" "}
                    <span className="text-destructive">
                      {importPreview.filter((p) => !p.valid).length} invalid
                    </span>
                  </span>
                </div>
                <div className="border rounded-lg divide-y max-h-64 overflow-y-auto">
                  {importPreview.map((p, i) => (
                    <div
                      key={i}
                      className={cn(
                        "px-3 py-2 text-sm",
                        !p.valid && "bg-destructive/5",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            "line-clamp-1 flex-1",
                            !p.valid && "text-muted-foreground",
                          )}
                        >
                          {p.text || (
                            <span className="italic text-muted-foreground">
                              No text
                            </span>
                          )}
                        </p>
                        {p.valid ? (
                          <div className="flex items-center gap-2 shrink-0 text-xs text-muted-foreground">
                            <span>{p.trackTitle}</span>
                            <span className="font-medium">{p.riskLevel}</span>
                            <span>{p.optionCount} opts</span>
                          </div>
                        ) : (
                          <span className="text-xs text-destructive shrink-0">
                            {p.error}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setImportOpen(false)}
              disabled={importing}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmImport}
              disabled={
                importing || importPreview.filter((p) => p.valid).length === 0
              }
            >
              {importing ? (
                <>
                  <IconLoader2 className="size-4 animate-spin" /> Importing...
                </>
              ) : (
                <>
                  Import {importPreview.filter((p) => p.valid).length} Question
                  {importPreview.filter((p) => p.valid).length !== 1 ? "s" : ""}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Question Dialog ───────────────────────────────────────────────────── */}
      <Dialog
        open={qDialog.open}
        onOpenChange={(o) => !o && setQDialog((p) => ({ ...p, open: false }))}
      >
        <DialogContent className="max-w-xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {qDialog.mode === "create" ? "Add Question" : "Edit Question"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 px-2 overflow-y-auto flex-1 pr-1 py-2">
            <Field label="Question Text">
              <Textarea
                rows={3}
                value={qForm.text}
                onChange={(e) =>
                  setQForm((p) => ({ ...p, text: e.target.value }))
                }
                placeholder="e.g. Multi-Factor Authentication (MFA) is enforced on all user accounts..."
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Track">
                <Select
                  value={qForm.trackId}
                  onValueChange={(v) => setQForm((p) => ({ ...p, trackId: v }))}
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
              </Field>
              <Field label="Risk Level">
                <Select
                  value={qForm.riskLevel}
                  onValueChange={(v) =>
                    setQForm((p) => ({ ...p, riskLevel: v as RiskLevel }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RISK_OPTIONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={qForm.isActive}
                onChange={(e) =>
                  setQForm((p) => ({ ...p, isActive: e.target.checked }))
                }
              />
              <label htmlFor="isActive" className="text-sm cursor-pointer">
                Active (shown in public audit)
              </label>
            </div>

            {/* Options */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Answer Options
                </Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setOptionForms((p) => [...p, { text: "", score: "0" }])
                  }
                >
                  <IconPlus className="size-3.5 mr-1" /> Add Option
                </Button>
              </div>
              <div className="text-xs text-muted-foreground">
                Set a score for each option. Higher score = better answer. The
                max score per question is the highest option score.
              </div>
              {optionForms.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    value={opt.text}
                    onChange={(e) =>
                      setOptionForms((p) =>
                        p.map((o, idx) =>
                          idx === i ? { ...o, text: e.target.value } : o,
                        ),
                      )
                    }
                    placeholder={`Option ${i + 1} text`}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    min={0}
                    value={opt.score}
                    onChange={(e) =>
                      setOptionForms((p) =>
                        p.map((o, idx) =>
                          idx === i ? { ...o, score: e.target.value } : o,
                        ),
                      )
                    }
                    className="w-20"
                    placeholder="Score"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="text-destructive shrink-0"
                    onClick={() =>
                      setOptionForms((p) => p.filter((_, idx) => idx !== i))
                    }
                    disabled={optionForms.length <= 2}
                  >
                    <IconTrash className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setQDialog((p) => ({ ...p, open: false }))}
            >
              Cancel
            </Button>
            <Button onClick={saveQuestion} disabled={qSaving}>
              {qSaving ? <Loader text="Saving..." /> : "Save Question"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
