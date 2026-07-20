"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";
import { useSubscription } from "@/hooks/use-subscription";

// Shared "open a support ticket" modal in the STAXIS app style
// (design-reference modal markup). Reuses the real POST /tickets wiring that
// the old /support/new page + support dialog used. Replaces the /support/new route.

type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

const CATEGORIES = [
  { value: "GENERAL", label: "General" },
  { value: "BILLING", label: "Billing" },
  { value: "TECHNICAL", label: "Technical" },
  { value: "FEATURE_REQUEST", label: "Feature request" },
];
const PRIORITIES: { value: Priority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

const EMPTY = {
  subject: "",
  description: "",
  category: "GENERAL",
  priority: "MEDIUM" as Priority,
};

export function TicketModal({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  // Called with the created ticket so a list can prepend it. Optional —
  // when omitted the modal navigates to the new ticket's thread.
  onCreated?: (ticket: { id: string }) => void;
}) {
  const router = useRouter();
  const { subscription } = useSubscription();
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  // Locked out of general tickets — mirror the backend, which still permits a
  // BILLING ticket so a lapsed customer can reach us about their payment.
  const gated = subscription ? !subscription.allowed : false;

  function close() {
    if (submitting) return;
    onOpenChange(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // Locked-out users may only file a billing ticket (backend enforces this too).
    const category = gated ? "BILLING" : form.category;
    if (!form.subject.trim() || !form.description.trim()) {
      toast.error("Subject and description are required");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post("/tickets", { ...form, category });
      toast.success("Ticket submitted. We'll respond within your SLA window.");
      setForm(EMPTY);
      onOpenChange(false);
      if (onCreated) onCreated(res.data);
      else if (res.data?.id) router.push(`/support/${res.data.id}`);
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
    <div
      className={`modal-backdrop${open ? " open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title">Open a support ticket</div>
          <button className="icon-btn modal-close" onClick={close} type="button" aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            {gated && (
              <div className="banner banner-warn">
                <svg className="banner-icon" viewBox="0 0 20 20" fill="none"><path d="M10 7v4m0 3h.01M8.6 2.9L1.5 15a1.6 1.6 0 001.4 2.4h14.2A1.6 1.6 0 0018.5 15L11.4 2.9a1.6 1.6 0 00-2.8 0z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <div className="banner-body">
                  <span className="banner-sub">
                    {subscription?.message ??
                      "Your subscription is inactive. Subscribe to open general support tickets."}{" "}
                    You can still contact us about billing or payment issues below.
                  </span>
                </div>
                <button
                  className="banner-action"
                  type="button"
                  onClick={() => router.push("/billing")}
                >
                  View plans
                </button>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Subject <span className="req">*</span></label>
              <input
                className="form-input"
                placeholder="Short description of the issue"
                maxLength={150}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={gated ? "BILLING" : form.category}
                  disabled={gated}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Priority</label>
                <select
                  className="form-select"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Describe the issue <span className="req">*</span></label>
              <textarea
                className="form-textarea"
                placeholder="What's happening? What have you already tried? Include any error messages."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="form-hint">
              Response times follow your plan&apos;s SLA — critical issues within 4 hours.
            </div>
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" type="button" onClick={close}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
