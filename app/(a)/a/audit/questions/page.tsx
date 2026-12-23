"use client";

import React, { useCallback, useEffect, useState } from "react";
import NextLink from "next/link";
import { toast } from "sonner";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IconGripVertical } from "@tabler/icons-react";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";

type RiskLevel = "CRITICAL" | "HIGH" | "MEDIUM";

interface AuditOption { id: string; text: string; score: number; order: number }
interface AuditQuestion {
  id: string; text: string; riskLevel: RiskLevel; order: number; isActive: boolean;
  trackId: string;
  track: { id: string; title: string; label: string; color: string };
  options: AuditOption[];
}
interface Track { id: string; label: string; color: string; title: string }

const RISK_OPTIONS: { value: RiskLevel; label: string; cls: string }[] = [
  { value: "CRITICAL", label: "Critical", cls: "tag-danger" },
  { value: "HIGH", label: "High", cls: "tag-warn" },
  { value: "MEDIUM", label: "Medium", cls: "tag-info" },
];
const riskTag = (level: RiskLevel) => RISK_OPTIONS.find((r) => r.value === level) ?? RISK_OPTIONS[2];

type OptionForm = { id?: string; text: string; score: string };

// ── Sortable question row ────────────────────────────────────────────────────
function SortableQuestion({
  question, onEdit, onDelete, onToggle, onDuplicate, isToggling, isDuplicating,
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
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: question.id });
  const risk = riskTag(question.riskLevel);

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : question.isActive ? 1 : 0.6,
        borderBottom: "1px solid var(--line)",
        padding: "14px 4px",
      }}
    >
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          style={{ cursor: "grab", color: "var(--text-3)", touchAction: "none", marginTop: 2, background: "none", border: "none" }}
        >
          <IconGripVertical className="size-4" />
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className={`tag ${risk.cls}`}>{risk.label}</span>
            {!question.isActive && <span className="tag tag-neutral">Inactive</span>}
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              style={{ background: "none", border: "none", padding: 0, fontSize: 12, color: "var(--text-2)", cursor: "pointer" }}
            >
              {question.options.length} option{question.options.length !== 1 ? "s" : ""} {open ? "▲" : "▼"}
            </button>
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 500, marginTop: 4, lineHeight: 1.45 }}>
            {question.text}
          </div>

          {open && (
            <div style={{ marginTop: 10, paddingLeft: 12, borderLeft: "2px solid var(--line)" }}>
              {question.options
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((o) => (
                  <div key={o.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 12.5, color: "var(--text-2)", padding: "3px 0" }}>
                    <span>{o.text}</span>
                    <span className="td-mono" style={{ flexShrink: 0 }}>{o.score} pt{o.score !== 1 ? "s" : ""}</span>
                  </div>
                ))}
            </div>
          )}
        </div>

        <div className="td-actions" style={{ flexShrink: 0 }}>
          <button className="btn btn-ghost btn-sm" type="button" onClick={onEdit}>Edit</button>
          <button className="btn btn-ghost btn-sm" type="button" onClick={onToggle} disabled={isToggling}>
            {isToggling ? "…" : question.isActive ? "Deactivate" : "Activate"}
          </button>
          <button className="btn btn-ghost btn-sm" type="button" onClick={onDuplicate} disabled={isDuplicating}>
            {isDuplicating ? "…" : "Duplicate"}
          </button>
          <button className="btn btn-ghost btn-sm" type="button" style={{ color: "var(--signal)" }} onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function AuditQuestionsPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);

  const [tracks, setTracks] = useState<Track[]>([]);
  const [questions, setQuestions] = useState<AuditQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTrackId, setActiveTrackId] = useState<string>("ALL");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  const [importOpen, setImportOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [importPreview, setImportPreview] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [importRaw, setImportRaw] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);

  const [qDialog, setQDialog] = useState<{ open: boolean; mode: "create" | "edit"; data: AuditQuestion | null }>({
    open: false, mode: "create", data: null,
  });
  const [qForm, setQForm] = useState({
    text: "", trackId: "", riskLevel: "HIGH" as RiskLevel, order: 0, isActive: true,
  });
  const [optionForms, setOptionForms] = useState<OptionForm[]>([]);
  const [qSaving, setQSaving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [tracksRes, questionsRes] = await Promise.all([
        api.get("/plans"),
        api.get("/audit/questions"),
      ]);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const trackList: Track[] = tracksRes.data.map((t: any) => ({
        id: t.id, label: t.label, color: t.color, title: t.title,
      }));
      setTracks(trackList);
      setQuestions(questionsRes.data);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!allowed) return;
    fetchData();
  }, [allowed, fetchData]);

  const filteredQuestions =
    activeTrackId === "ALL" ? questions : questions.filter((q) => q.trackId === activeTrackId);

  const questionsByTrack = tracks.map((track) => ({
    track,
    questions: filteredQuestions.filter((q) => q.trackId === track.id).sort((a, b) => a.order - b.order),
  }));

  async function handleDragEnd(event: DragEndEvent, trackId: string) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const trackQs = questions.filter((q) => q.trackId === trackId).sort((a, b) => a.order - b.order);
    const oldIndex = trackQs.findIndex((q) => q.id === active.id);
    const newIndex = trackQs.findIndex((q) => q.id === over.id);
    const reordered = arrayMove(trackQs, oldIndex, newIndex);

    const orderMap = new Map(reordered.map((q, i) => [q.id, i]));
    setQuestions((prev) =>
      prev.map((q) => (orderMap.has(q.id) ? { ...q, order: orderMap.get(q.id)! } : q)),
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

  function openCreateQuestion(trackId?: string) {
    setQForm({
      text: "", trackId: trackId ?? tracks[0]?.id ?? "", riskLevel: "HIGH", order: 0, isActive: true,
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
      text: q.text, trackId: q.trackId, riskLevel: q.riskLevel, order: q.order, isActive: q.isActive,
    });
    setOptionForms(q.options.map((o) => ({ id: o.id, text: o.text, score: String(o.score) })));
    setQDialog({ open: true, mode: "edit", data: q });
  }

  async function saveQuestion() {
    if (!qForm.text.trim()) return toast.error("Question text is required");
    if (!qForm.trackId) return toast.error("Please select a track");
    const validOptions = optionForms.filter((o) => o.text.trim());
    if (validOptions.length < 2) return toast.error("At least 2 options are required");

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
            text: o.text, score: Number(o.score) || 0, order: i,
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

        const existingIds = new Set(q.options.map((o) => o.id));
        const keptIds = new Set(optionForms.filter((o) => o.id).map((o) => o.id!));

        for (const oldId of existingIds) {
          if (!keptIds.has(oldId)) {
            await api.delete(`/audit/questions/${q.id}/options/${oldId}`).catch(() => {});
          }
        }
        for (let i = 0; i < optionForms.length; i++) {
          const o = optionForms[i];
          if (!o.text.trim()) continue;
          if (o.id) {
            await api
              .patch(`/audit/questions/${q.id}/options/${o.id}`, {
                text: o.text, score: Number(o.score) || 0, order: i,
              })
              .catch(() => {});
          } else {
            await api
              .post(`/audit/questions/${q.id}/options`, {
                text: o.text, score: Number(o.score) || 0, order: i,
              })
              .catch(() => {});
          }
        }
        toast.success("Question updated");
      }
      setQDialog({ open: false, mode: "create", data: null });
      fetchData();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to save question");
    } finally {
      setQSaving(false);
    }
  }

  async function handleDelete(q: AuditQuestion) {
    if (!confirm(`Delete this question? This cannot be undone.\n\n"${q.text}"`)) return;
    try {
      await api.delete(`/audit/questions/${q.id}`);
      toast.success("Question deleted");
      fetchData();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to delete");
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
    const blob = new Blob([rows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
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
        if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else current += ch;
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
        const isCSV = file.name.endsWith(".csv") || file.type === "text/csv";
        const trackByName = new Map(tracks.map((t) => [t.title.toLowerCase(), t]));
        const trackById = new Map(tracks.map((t) => [t.id, t.title]));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let rawList: any[] = [];

        if (isCSV) {
          const lines = content.split(/\r?\n/);
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("#")) continue;
            const cols = parseCSVLine(trimmed);
            if (cols[0].toLowerCase() === "question text" || cols[0].toLowerCase() === "text") continue;
            const [text, trackName, riskLevel, active, optionsRaw] = cols;
            const track = trackByName.get((trackName ?? "").toLowerCase());
            const optionPairs = (optionsRaw ?? "")
              .split("|").map((s) => s.trim()).filter(Boolean)
              .map((pair) => {
                const lastColon = pair.lastIndexOf(":");
                const optText = lastColon >= 0 ? pair.slice(0, lastColon).trim() : pair;
                const score = lastColon >= 0 ? Number(pair.slice(lastColon + 1)) : 0;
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
          const parsed = JSON.parse(content);
          rawList = Array.isArray(parsed) ? parsed : Array.isArray(parsed.questions) ? parsed.questions : [];
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          rawList = rawList.map((q: any) => {
            if (q.trackId && !trackById.has(q.trackId)) {
              const resolved = trackByName.get((q.trackId ?? "").toLowerCase());
              return resolved ? { ...q, trackId: resolved.id } : q;
            }
            return q;
          });
        }

        if (rawList.length === 0) return toast.error("No questions found in file");

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const preview = rawList.map((q: any) => {
          if (!q.text?.trim())
            return { ...q, valid: false, error: "Missing question text", trackTitle: "", optionCount: 0 };
          if (!q.trackId || !trackById.has(q.trackId))
            return { ...q, valid: false, error: `Unknown track: "${q._trackName || q.trackId}"`, trackTitle: "?", optionCount: q.options?.length ?? 0 };
          if (!Array.isArray(q.options) || q.options.length < 2)
            return { ...q, valid: false, error: "Needs at least 2 options", trackTitle: trackById.get(q.trackId)!, optionCount: q.options?.length ?? 0 };
          return {
            text: q.text, trackId: q.trackId, trackTitle: trackById.get(q.trackId)!,
            riskLevel: q.riskLevel ?? "MEDIUM", isActive: q.isActive ?? true,
            options: q.options, optionCount: q.options.length, valid: true,
          };
        });

        setImportRaw(rawList);
        setImportPreview(preview);
      } catch {
        toast.error("Could not parse file. Check the format and try again.");
      }
    };
    reader.readAsText(file);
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
      const res = await api.post("/audit/questions/bulk", { questions: validItems });
      toast.success(`${res.data.imported} question${res.data.imported !== 1 ? "s" : ""} imported`);
      setImportOpen(false);
      setImportPreview([]);
      setImportRaw([]);
      fetchData();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
      toast.success("Question duplicated — it's inactive by default. Edit to review.");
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
        prev.map((item) => (item.id === q.id ? { ...item, isActive: !q.isActive } : item)),
      );
      toast.success(q.isActive ? "Question deactivated" : "Question activated");
    } catch {
      toast.error("Failed to update");
    } finally {
      setTogglingId(null);
    }
  }

  if (!allowed) return null;

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading questions..." />
      </div>
    );
  }

  const activeCount = questions.filter((q) => q.isActive).length;
  const validImportCount = importPreview.filter((p) => p.valid).length;

  return (
    <>
      <div className="page-header">
        <div>
          <NextLink href="/a/audit" className="card-link" style={{ fontSize: 13 }}>← Back to audit leads</NextLink>
          <h1 className="page-title" style={{ marginTop: 6 }}>Audit questions</h1>
          <p className="page-sub">Questions, answer options, and scoring per track</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <NextLink href="/a/audit/thresholds" className="btn btn-ghost">Thresholds</NextLink>
          <button className="btn btn-ghost" type="button" onClick={downloadTemplate}>Template</button>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => { setImportPreview([]); setImportRaw([]); setImportOpen(true); }}
          >
            Import
          </button>
          <button className="btn btn-primary" type="button" onClick={() => openCreateQuestion()}>
            <svg viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            New question
          </button>
        </div>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Questions</span></div>
          <div className="metric-value">{questions.length}</div>
          <div className="metric-foot">Across all tracks</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Active</span></div>
          <div className="metric-value" style={{ color: "var(--success)" }}>{activeCount}</div>
          <div className="metric-foot">Shown in the audit</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Inactive</span></div>
          <div className="metric-value">{questions.length - activeCount}</div>
          <div className="metric-foot">Hidden from leads</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Tracks</span></div>
          <div className="metric-value">{tracks.length}</div>
          <div className="metric-foot">Question groups</div>
        </div>
      </div>

      {/* Track filter */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 24, marginBottom: 16 }}>
        <button
          type="button"
          className={`tag ${activeTrackId === "ALL" ? "tag-danger" : "tag-neutral"}`}
          style={{ cursor: "pointer", border: "none" }}
          onClick={() => setActiveTrackId("ALL")}
        >
          All tracks
        </button>
        {tracks.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tag ${activeTrackId === t.id ? "tag-danger" : "tag-neutral"}`}
            style={{ cursor: "pointer", border: "none" }}
            onClick={() => setActiveTrackId(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Questions per track */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {questionsByTrack
          .filter(({ questions: qs }) => activeTrackId === "ALL" || qs.length > 0 || true)
          .map(({ track, questions: qs }) => (
            <div className="card card-lg" key={track.id}>
              <div className="card-header">
                <div>
                  <div className="card-title">{track.title}</div>
                  <div className="card-sub">
                    {qs.length} question{qs.length !== 1 ? "s" : ""} · drag to reorder
                  </div>
                </div>
                <button className="btn btn-ghost btn-sm" type="button" onClick={() => openCreateQuestion(track.id)}>
                  + Add question
                </button>
              </div>

              {qs.length === 0 ? (
                <div className="empty">
                  <div className="empty-title">No questions for this track.</div>
                  <div className="empty-sub">Add one, or import a batch from CSV.</div>
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={(e) => handleDragEnd(e, track.id)}
                >
                  <SortableContext items={qs.map((q) => q.id)} strategy={verticalListSortingStrategy}>
                    {qs.map((q) => (
                      <SortableQuestion
                        key={q.id}
                        question={q}
                        onEdit={() => openEditQuestion(q)}
                        onDelete={() => handleDelete(q)}
                        onToggle={() => toggleQuestion(q)}
                        onDuplicate={() => duplicateQuestion(q)}
                        isToggling={togglingId === q.id}
                        isDuplicating={duplicatingId === q.id}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              )}
            </div>
          ))}
      </div>

      {/* Question create/edit modal */}
      <div
        className={`modal-backdrop${qDialog.open ? " open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget && !qSaving) setQDialog({ open: false, mode: "create", data: null }); }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">{qDialog.mode === "create" ? "New question" : "Edit question"}</div>
            <button className="icon-btn modal-close" type="button" onClick={() => setQDialog({ open: false, mode: "create", data: null })} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Question <span className="req">*</span></label>
              <textarea
                className="form-textarea"
                value={qForm.text}
                onChange={(e) => setQForm({ ...qForm, text: e.target.value })}
                placeholder="Do you have documented backup and recovery procedures?"
              />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Track <span className="req">*</span></label>
                <select className="form-select" value={qForm.trackId} onChange={(e) => setQForm({ ...qForm, trackId: e.target.value })}>
                  <option value="">Select a track…</option>
                  {tracks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Risk level</label>
                <select
                  className="form-select"
                  value={qForm.riskLevel}
                  onChange={(e) => setQForm({ ...qForm, riskLevel: e.target.value as RiskLevel })}
                >
                  {RISK_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer", marginBottom: 16 }}>
              <input
                type="checkbox"
                checked={qForm.isActive}
                onChange={(e) => setQForm({ ...qForm, isActive: e.target.checked })}
                style={{ width: 16, height: 16, accentColor: "var(--signal)" }}
              />
              Active (shown to leads taking the audit)
            </label>

            <div className="form-group">
              <label className="form-label">Answer options <span className="req">*</span></label>
              <div className="form-hint" style={{ marginBottom: 8 }}>
                At least 2. Higher score = healthier answer.
              </div>
              {optionForms.map((o, i) => (
                <div key={o.id ?? `new-${i}`} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                  <input
                    className="form-input"
                    style={{ flex: 1 }}
                    value={o.text}
                    placeholder={`Option ${i + 1}`}
                    onChange={(e) => {
                      const next = [...optionForms];
                      next[i] = { ...next[i], text: e.target.value };
                      setOptionForms(next);
                    }}
                  />
                  <input
                    className="form-input"
                    style={{ width: 80 }}
                    type="number"
                    value={o.score}
                    placeholder="0"
                    onChange={(e) => {
                      const next = [...optionForms];
                      next[i] = { ...next[i], score: e.target.value };
                      setOptionForms(next);
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: "var(--signal)" }}
                    onClick={() => setOptionForms(optionForms.filter((_, idx) => idx !== i))}
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setOptionForms([...optionForms, { text: "", score: "0" }])}
              >
                + Add option
              </button>
            </div>
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" type="button" onClick={() => setQDialog({ open: false, mode: "create", data: null })}>Cancel</button>
            <button className="btn btn-primary" type="button" onClick={saveQuestion} disabled={qSaving}>
              {qSaving ? "Saving…" : qDialog.mode === "create" ? "Create question" : "Save changes"}
            </button>
          </div>
        </div>
      </div>

      {/* Import modal */}
      <div
        className={`modal-backdrop${importOpen ? " open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget && !importing) setImportOpen(false); }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">Import questions</div>
            <button className="icon-btn modal-close" type="button" onClick={() => setImportOpen(false)} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="modal-body">
            <div className="form-hint" style={{ marginBottom: 12 }}>
              Upload a CSV (or JSON). Download the template first if you&apos;re unsure of the format —
              it lists your exact track names.
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              <button className="btn btn-ghost btn-sm" type="button" onClick={downloadTemplate}>
                Download template
              </button>
              <label className="btn btn-primary btn-sm" style={{ cursor: "pointer" }}>
                Choose file
                <input type="file" accept=".csv,.json,text/csv,application/json" hidden onChange={handleImportFile} />
              </label>
            </div>

            {importPreview.length > 0 && (
              <>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                  Preview — {validImportCount} of {importPreview.length} ready to import
                </div>
                <div style={{ maxHeight: 300, overflowY: "auto", border: "1px solid var(--line)", borderRadius: "var(--r-sm)" }}>
                  {importPreview.map((p, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        gap: 10,
                        padding: "10px 12px",
                        borderBottom: "1px solid var(--line)",
                        background: p.valid ? undefined : "var(--signal-tint)",
                      }}
                    >
                      <span className={`tag ${p.valid ? "tag-success" : "tag-danger"}`} style={{ flexShrink: 0 }}>
                        {p.valid ? "OK" : "Error"}
                      </span>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{p.text || "(no text)"}</div>
                        <div style={{ fontSize: 11.5, color: "var(--text-2)", marginTop: 2 }}>
                          {p.valid
                            ? `${p.trackTitle} · ${p.riskLevel} · ${p.optionCount} options`
                            : p.error}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" type="button" onClick={() => setImportOpen(false)}>Cancel</button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={confirmImport}
              disabled={importing || validImportCount === 0}
            >
              {importing ? "Importing…" : `Import ${validImportCount} question${validImportCount !== 1 ? "s" : ""}`}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
