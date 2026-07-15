"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import api from "@/lib/api";
import { useSubscription } from "@/hooks/use-subscription";
import { IconAlertTriangle } from "@tabler/icons-react";

type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

const CATEGORIES = [
  { value: "GENERAL", label: "General" },
  { value: "BILLING", label: "Billing" },
  { value: "TECHNICAL", label: "Technical Issue" },
  { value: "FEATURE_REQUEST", label: "Feature Request" },
];

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

function NewTicketForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillSubject = searchParams.get("subject") ?? "";
  const { subscription } = useSubscription();

  const [form, setForm] = useState({
    subject: prefillSubject,
    description: "",
    category: "GENERAL",
    priority: "LOW" as Priority,
  });
  const [submitting, setSubmitting] = useState(false);

  // Locked out of general tickets — mirror the backend, which still permits a
  // BILLING ticket so a lapsed customer can reach us about their payment.
  const gated = subscription ? !subscription.allowed : false;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const category = gated ? "BILLING" : form.category;
    if (!form.subject.trim() || !form.description.trim()) {
      toast.error("Subject and description are required");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post("/tickets", { ...form, category });
      toast.success("Ticket created successfully");
      router.push(`/support/${res.data.id}`);
    } catch (err) {
      // A 402 (subscription required) is already surfaced by the API interceptor
      // with a "View plans" action — don't stack a misleading generic error on it.
      if ((err as { response?: { status?: number } })?.response?.status !== 402) {
        toast.error("Failed to create ticket");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        back
        title="Open a New Ticket"
        description="Describe your issue and our team will respond shortly"
      />

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {gated && (
              <div className="flex gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm dark:border-amber-900/50 dark:bg-amber-950/30">
                <IconAlertTriangle className="size-4 shrink-0 text-amber-600 mt-0.5" />
                <div className="space-y-1.5">
                  <p className="text-amber-800 dark:text-amber-200">
                    {subscription?.message ??
                      "Your subscription is inactive. Subscribe to open general support tickets."}{" "}
                    You can still contact us about billing or payment issues below.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 border-amber-300 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:text-amber-200"
                    onClick={() => router.push("/billing")}
                  >
                    View plans
                  </Button>
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Brief summary of the issue"
                maxLength={150}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={gated ? "BILLING" : form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                  disabled={gated}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <Select
                  value={form.priority}
                  onValueChange={(v) =>
                    setForm({ ...form, priority: v as Priority })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe your issue in detail..."
                rows={6}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Ticket"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewTicketPage() {
  return (
    <Suspense>
      <NewTicketForm />
    </Suspense>
  );
}
