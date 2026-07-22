"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader } from "@/components/Loader";
import { IconPlus, IconPencil, IconTrash, IconClock } from "@tabler/icons-react";
import { toast } from "sonner";
import api from "@/lib/api";
import {
  ServiceCategory,
  ServiceTask,
  ServicePricingType,
  formatNaira,
} from "@/lib/ondemand";
import "./services.css";

/* ── Shared modal chrome (STAXIS `.modal-backdrop` / `.modal`, as used by
      /a/subscribers/[id]) ─────────────────────────────────────────────── */
function Modal({
  open,
  onClose,
  title,
  locked,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  locked?: boolean;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div
      className={`modal-backdrop${open ? " open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !locked) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title">{title}</div>
          <button className="icon-btn modal-close" type="button" onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-foot">{footer}</div>
      </div>
    </div>
  );
}

/* ── Category create/edit dialog ─────────────────────────────────────────── */
function CategoryDialog({
  open,
  onOpenChange,
  editing,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing: ServiceCategory | null;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(editing?.name ?? "");
      setDescription(editing?.description ?? "");
      setHourlyRate(editing ? String(editing.hourlyRate) : "");
      setIsActive(editing?.isActive ?? true);
    }
  }, [open, editing]);

  const save = async () => {
    if (name.trim().length < 2) return toast.error("Give the category a name.");
    setSaving(true);
    const body = {
      name: name.trim(),
      description: description.trim() || undefined,
      hourlyRate: Number(hourlyRate) || 0,
      isActive,
    };
    try {
      if (editing) await api.patch(`/admin/services/categories/${editing.id}`, body);
      else await api.post(`/admin/services/categories`, body);
      toast.success(editing ? "Category updated." : "Category added.");
      onSaved();
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Could not save the category.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      locked={saving}
      onClose={() => onOpenChange(false)}
      title={editing ? "Edit category" : "New category"}
      footer={
        <>
          <button className="btn btn-ghost" type="button" onClick={() => onOpenChange(false)}>
            Cancel
          </button>
          <button className="btn btn-primary" type="button" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Name</label>
        <input
          className="form-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Technical Operations"
        />
      </div>
      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          className="form-textarea"
          style={{ minHeight: 72 }}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Hourly rate (₦)</label>
        <input
          className="form-input"
          type="number"
          inputMode="numeric"
          value={hourlyRate}
          onChange={(e) => setHourlyRate(e.target.value)}
          placeholder="25000"
        />
      </div>
      <label className="asvc-switch-row">
        <span>
          <span className="asvc-switch-label">Active</span>
          <span className="asvc-switch-hint">Visible to customers in the storefront</span>
        </span>
        <input
          className="asvc-switch"
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
      </label>
    </Modal>
  );
}

/* ── Service create/edit dialog ──────────────────────────────────────────── */
function ServiceDialog({
  open,
  onOpenChange,
  categoryId,
  editing,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  categoryId: string;
  editing: ServiceTask | null;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [pricingType, setPricingType] = useState<ServicePricingType>("FIXED");
  const [fixedPrice, setFixedPrice] = useState("");
  const [unit, setUnit] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(editing?.name ?? "");
      setDescription(editing?.description ?? "");
      setPricingType(editing?.pricingType ?? "FIXED");
      setFixedPrice(editing?.fixedPrice != null ? String(editing.fixedPrice) : "");
      setUnit(editing?.unit ?? "");
      setIsActive(editing?.isActive ?? true);
    }
  }, [open, editing]);

  const save = async () => {
    if (name.trim().length < 2) return toast.error("Give the service a name.");
    if (pricingType === "FIXED" && !fixedPrice)
      return toast.error("Set a price for a fixed-price service.");
    setSaving(true);
    const body = {
      name: name.trim(),
      description: description.trim() || undefined,
      pricingType,
      fixedPrice: pricingType === "FIXED" ? Number(fixedPrice) || 0 : undefined,
      unit: unit.trim() || undefined,
      isActive,
    };
    try {
      if (editing) await api.patch(`/admin/services/tasks/${editing.id}`, body);
      else await api.post(`/admin/services/tasks`, { ...body, categoryId });
      toast.success(editing ? "Service updated." : "Service added.");
      onSaved();
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Could not save the service.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      locked={saving}
      onClose={() => onOpenChange(false)}
      title={editing ? "Edit service" : "New service"}
      footer={
        <>
          <button className="btn btn-ghost" type="button" onClick={() => onOpenChange(false)}>
            Cancel
          </button>
          <button className="btn btn-primary" type="button" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Name</label>
        <input
          className="form-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. SSL certificate installation"
        />
      </div>
      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          className="form-textarea"
          style={{ minHeight: 72 }}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="asvc-grid-2">
        <div className="form-group">
          <label className="form-label">Pricing</label>
          <select
            className="form-select"
            value={pricingType}
            onChange={(e) => setPricingType(e.target.value as ServicePricingType)}
          >
            <option value="FIXED">Fixed price</option>
            <option value="HOURLY">Hourly (quote)</option>
          </select>
        </div>
        {pricingType === "FIXED" && (
          <div className="form-group">
            <label className="form-label">Price (₦)</label>
            <input
              className="form-input"
              type="number"
              inputMode="numeric"
              value={fixedPrice}
              onChange={(e) => setFixedPrice(e.target.value)}
              placeholder="18000"
            />
          </div>
        )}
      </div>
      <div className="form-group">
        <label className="form-label">Unit (optional)</label>
        <input
          className="form-input"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          placeholder="e.g. per user"
        />
      </div>
      <label className="asvc-switch-row">
        <span>
          <span className="asvc-switch-label">Active</span>
          <span className="asvc-switch-hint">Visible to customers in the storefront</span>
        </span>
        <input
          className="asvc-switch"
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
      </label>
    </Modal>
  );
}

/* ── Page ─────────────────────────────────────────────────────────────────── */
export default function AdminServicesCataloguePage() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [catDialog, setCatDialog] = useState<{ open: boolean; editing: ServiceCategory | null }>({ open: false, editing: null });
  const [svcDialog, setSvcDialog] = useState<{ open: boolean; categoryId: string; editing: ServiceTask | null }>({ open: false, categoryId: "", editing: null });

  const load = useCallback(() => {
    api
      .get("/admin/services/catalogue")
      .then((r) => setCategories(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const deleteCategory = async (cat: ServiceCategory) => {
    if (!confirm(`Delete "${cat.name}" and all its services? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/services/categories/${cat.id}`);
      toast.success("Category deleted.");
      load();
    } catch {
      toast.error("Could not delete the category.");
    }
  };

  const deleteService = async (task: ServiceTask) => {
    if (!confirm(`Delete "${task.name}"?`)) return;
    try {
      await api.delete(`/admin/services/tasks/${task.id}`);
      toast.success("Service deleted.");
      load();
    } catch {
      toast.error("Could not delete the service.");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading catalogue…" />
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Catalogue</h1>
          <p className="page-sub">
            Add, price, and manage the On-Demand services customers can buy
          </p>
        </div>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => setCatDialog({ open: true, editing: null })}
        >
          <IconPlus />
          Add category
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="card">
          <div className="empty">
            <div className="empty-title">No categories yet.</div>
            <div className="empty-sub">Add one to start building the catalogue.</div>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => setCatDialog({ open: true, editing: null })}
            >
              Add category
            </button>
          </div>
        </div>
      ) : (
        <div className="asvc-stack">
          {categories.map((cat) => (
            <div className={`card card-lg asvc-cat${!cat.isActive ? " is-hidden" : ""}`} key={cat.id}>
              <div className="card-header">
                <div>
                  <div className="asvc-cat-name">
                    <h3>{cat.name}</h3>
                    <span className="asvc-rate">
                      <IconClock />
                      {formatNaira(cat.hourlyRate)}/hr
                    </span>
                    {!cat.isActive && <span className="tag tag-neutral">Hidden</span>}
                  </div>
                  {cat.description && <p className="asvc-cat-desc">{cat.description}</p>}
                </div>
                <div className="asvc-cat-tools">
                  <button
                    className="asvc-iconbtn"
                    type="button"
                    onClick={() => setCatDialog({ open: true, editing: cat })}
                    aria-label="Edit category"
                  >
                    <IconPencil />
                  </button>
                  <button
                    className="asvc-iconbtn asvc-danger"
                    type="button"
                    onClick={() => deleteCategory(cat)}
                    aria-label="Delete category"
                  >
                    <IconTrash />
                  </button>
                </div>
              </div>

              {cat.tasks.length === 0 ? (
                <div className="asvc-empty-tasks">No services in this category yet.</div>
              ) : (
                <ul className="asvc-tasks">
                  {cat.tasks.map((task) => (
                    <li
                      key={task.id}
                      className={`asvc-task${!task.isActive ? " is-hidden" : ""}`}
                    >
                      <span className="asvc-task-name">
                        {task.name}
                        {task.pricingType === "HOURLY" && (
                          <span className="tag tag-info">Hourly</span>
                        )}
                        {!task.isActive && <span className="tag tag-neutral">Hidden</span>}
                      </span>
                      <span className="asvc-task-price">
                        {task.pricingType === "FIXED" ? formatNaira(task.fixedPrice) : "—"}
                        {task.unit ? <span className="asvc-unit">{task.unit}</span> : null}
                      </span>
                      <span className="asvc-task-tools">
                        <button
                          className="asvc-iconbtn"
                          type="button"
                          onClick={() => setSvcDialog({ open: true, categoryId: cat.id, editing: task })}
                          aria-label="Edit service"
                        >
                          <IconPencil />
                        </button>
                        <button
                          className="asvc-iconbtn asvc-danger"
                          type="button"
                          onClick={() => deleteService(task)}
                          aria-label="Delete service"
                        >
                          <IconTrash />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <button
                className="btn btn-ghost btn-sm"
                type="button"
                style={{ marginTop: 14 }}
                onClick={() => setSvcDialog({ open: true, categoryId: cat.id, editing: null })}
              >
                <IconPlus />
                Add service
              </button>
            </div>
          ))}
        </div>
      )}

      <CategoryDialog
        open={catDialog.open}
        onOpenChange={(v) => setCatDialog((p) => ({ ...p, open: v }))}
        editing={catDialog.editing}
        onSaved={load}
      />
      <ServiceDialog
        open={svcDialog.open}
        onOpenChange={(v) => setSvcDialog((p) => ({ ...p, open: v }))}
        categoryId={svcDialog.categoryId}
        editing={svcDialog.editing}
        onSaved={load}
      />
    </>
  );
}
