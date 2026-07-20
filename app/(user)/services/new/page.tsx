"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Loader } from "@/components/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import api from "@/lib/api";
import { ServiceCategory, formatNaira } from "@/lib/ondemand";

function NewServiceRequest() {
  const router = useRouter();
  const params = useSearchParams();

  const [catalogue, setCatalogue] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");
  const [afterHours, setAfterHours] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get("/services/catalogue")
      .then((r) => setCatalogue(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Pre-select any task passed in the URL (e.g. "Request" from the rate card).
  useEffect(() => {
    const pre = params.get("tasks");
    if (pre) setSelected(new Set(pre.split(",").filter(Boolean)));
  }, [params]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selectedNames = useMemo(() => {
    const names: string[] = [];
    for (const cat of catalogue)
      for (const t of cat.tasks) if (selected.has(t.id)) names.push(t.name);
    return names;
  }, [catalogue, selected]);

  const onSubmit = async () => {
    if (summary.trim().length < 5) {
      toast.error("Add a short summary of what you need (at least 5 characters).");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post("/services/requests/mine", {
        summary: summary.trim(),
        details: details.trim() || undefined,
        afterHours,
        taskIds: Array.from(selected),
      });
      toast.success("Request submitted. We'll confirm the scope and send a quote.");
      router.push(`/services/${data.id}`);
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ?? "Could not submit your request. Try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader text="Loading…" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        back
        title="Request a service"
        description="Tell us what you need. We'll scope it and send a quote before any work starts."
      />

      <div className="space-y-2">
        <Label htmlFor="summary">What do you need?</Label>
        <Input
          id="summary"
          placeholder="e.g. Set up email security for our domain"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          maxLength={150}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="details">Details (optional)</Label>
        <Textarea
          id="details"
          placeholder="Anything that helps us scope it — domains, number of users, deadlines…"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          rows={4}
        />
      </div>

      {/* Optional catalogue picker */}
      <div className="space-y-3">
        <div>
          <Label>Related tasks (optional)</Label>
          <p className="text-xs text-muted-foreground">
            Pick any that apply. Prices are guides — we confirm the final quote.
          </p>
        </div>
        <div className="space-y-4">
          {catalogue
            .filter((c) => c.tasks.length > 0)
            .map((cat) => (
              <Card key={cat.id}>
                <CardContent className="py-4">
                  <h3 className="mb-2 text-sm font-semibold">{cat.name}</h3>
                  <ul className="space-y-1">
                    {cat.tasks.map((task) => (
                      <li key={task.id}>
                        <label className="flex cursor-pointer items-center gap-3 rounded-md px-1 py-1.5 hover:bg-muted/50">
                          <Checkbox
                            checked={selected.has(task.id)}
                            onCheckedChange={() => toggle(task.id)}
                          />
                          <span className="min-w-0 flex-1 text-sm">
                            {task.name}
                          </span>
                          <span className="text-sm tabular-nums text-muted-foreground">
                            {formatNaira(task.fixedPrice)}
                            {task.unit ? ` ${task.unit}` : ""}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border p-4">
        <div>
          <p className="text-sm font-medium">After-hours / urgent</p>
          <p className="text-xs text-muted-foreground">
            Outside business hours or over a weekend (a surcharge may apply).
          </p>
        </div>
        <Switch checked={afterHours} onCheckedChange={setAfterHours} />
      </div>

      {selectedNames.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Selected: {selectedNames.join(", ")}
        </p>
      )}

      <Button className="w-full" onClick={onSubmit} disabled={submitting}>
        {submitting ? "Submitting…" : "Submit request"}
      </Button>
    </div>
  );
}

export default function NewServiceRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Loader text="Loading…" />
        </div>
      }
    >
      <NewServiceRequest />
    </Suspense>
  );
}
