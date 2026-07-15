"use client";

import React, { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Loader } from "@/components/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IconPlus, IconPencil, IconTrash, IconClock } from "@tabler/icons-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import {
  ServiceCategory,
  ServiceTask,
  ServicePricingType,
  formatNaira,
} from "@/lib/ondemand";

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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit category" : "New category"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Technical Operations" />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          </div>
          <div className="space-y-1.5">
            <Label>Hourly rate (₦)</Label>
            <Input type="number" inputMode="numeric" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} placeholder="25000" />
          </div>
          <div className="flex items-center justify-between">
            <Label>Active (visible to customers)</Label>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit service" : "New service"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. SSL certificate installation" />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Pricing</Label>
              <Select value={pricingType} onValueChange={(v) => setPricingType(v as ServicePricingType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="FIXED">Fixed price</SelectItem>
                  <SelectItem value="HOURLY">Hourly (quote)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {pricingType === "FIXED" && (
              <div className="space-y-1.5">
                <Label>Price (₦)</Label>
                <Input type="number" inputMode="numeric" value={fixedPrice} onChange={(e) => setFixedPrice(e.target.value)} placeholder="18000" />
              </div>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Unit (optional)</Label>
            <Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. per user" />
          </div>
          <div className="flex items-center justify-between">
            <Label>Active (visible to customers)</Label>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
      <div className="flex h-64 items-center justify-center">
        <Loader text="Loading catalogue…" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          title="Service Catalogue"
          description="Add, price, and manage the On-Demand services customers can buy."
        />
        <Button onClick={() => setCatDialog({ open: true, editing: null })}>
          <IconPlus className="size-4" />
          Add category
        </Button>
      </div>

      {categories.length === 0 ? (
        <Card>
          <CardContent className="flex h-40 items-center justify-center text-sm text-muted-foreground">
            No categories yet. Add one to start building the catalogue.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {categories.map((cat) => (
            <Card key={cat.id} className={cn(!cat.isActive && "opacity-60")}>
              <CardContent className="py-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{cat.name}</h3>
                      <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                        <IconClock className="size-3" />
                        {formatNaira(cat.hourlyRate)}/hr
                      </span>
                      {!cat.isActive && <Badge variant="secondary">Hidden</Badge>}
                    </div>
                    {cat.description && (
                      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => setCatDialog({ open: true, editing: cat })} aria-label="Edit category">
                      <IconPencil className="size-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteCategory(cat)} aria-label="Delete category">
                      <IconTrash className="size-4" />
                    </Button>
                  </div>
                </div>

                <ul className="mt-4 divide-y">
                  {cat.tasks.map((task) => (
                    <li key={task.id} className={cn("flex flex-wrap items-center gap-2 py-2.5", !task.isActive && "opacity-50")}>
                      <span className="min-w-0 flex-1 text-sm">
                        {task.name}
                        {task.pricingType === "HOURLY" && (
                          <Badge variant="secondary" className="ml-2">Hourly</Badge>
                        )}
                        {!task.isActive && (
                          <Badge variant="secondary" className="ml-2">Hidden</Badge>
                        )}
                      </span>
                      <span className="text-sm font-semibold tabular-nums">
                        {task.pricingType === "FIXED" ? formatNaira(task.fixedPrice) : "—"}
                        {task.unit ? <span className="ml-1 font-normal text-muted-foreground">{task.unit}</span> : null}
                      </span>
                      <Button size="icon" variant="ghost" onClick={() => setSvcDialog({ open: true, categoryId: cat.id, editing: task })} aria-label="Edit service">
                        <IconPencil className="size-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => deleteService(task)} aria-label="Delete service">
                        <IconTrash className="size-4" />
                      </Button>
                    </li>
                  ))}
                </ul>

                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => setSvcDialog({ open: true, categoryId: cat.id, editing: null })}
                >
                  <IconPlus className="size-4" />
                  Add service
                </Button>
              </CardContent>
            </Card>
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
    </div>
  );
}
