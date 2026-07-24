"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import api from "@/lib/api";
import { ServiceCategory, formatNaira } from "@/lib/ondemand";
import "../services.css";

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
      <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
        <Loader text="Loading…" />
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/services" className="card-link" style={{ fontSize: 13 }}>
            ← Back to services
          </Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            Request a service
          </h1>
          <p className="page-sub">
            Tell us what you need. We&apos;ll scope it and send a quote before any work starts
          </p>
        </div>
      </div>

      <div className="csvc-form">
        <div className="card card-lg" style={{ marginBottom: 16 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="summary">
              What do you need? <span className="req">*</span>
            </label>
            <input
              id="summary"
              className="form-input"
              placeholder="e.g. Set up email security for our domain"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              maxLength={150}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="details">
              Details (optional)
            </label>
            <textarea
              id="details"
              className="form-textarea"
              placeholder="Anything that helps us scope it — domains, number of users, deadlines…"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </div>
        </div>

        {/* Optional catalogue picker */}
        {catalogue.filter((c) => c.tasks.length > 0).length > 0 && (
          <div className="card card-lg" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <div>
                <div className="card-title">Related tasks (optional)</div>
                <div className="card-sub">
                  Pick any that apply. Prices are guides — we confirm the final quote.
                </div>
              </div>
            </div>
            <div className="csvc-stack">
              {catalogue
                .filter((c) => c.tasks.length > 0)
                .map((cat) => (
                  <div key={cat.id}>
                    <span className="section-label">{cat.name}</span>
                    <ul className="csvc-pick">
                      {cat.tasks.map((task) => (
                        <li key={task.id}>
                          <label>
                            <input
                              type="checkbox"
                              checked={selected.has(task.id)}
                              onChange={() => toggle(task.id)}
                            />
                            <span className="csvc-pick-name">{task.name}</span>
                            <span className="csvc-pick-price">
                              {formatNaira(task.fixedPrice)}
                              {task.unit ? ` ${task.unit}` : ""}
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </div>
        )}

        <label className="csvc-toggle-row" style={{ marginBottom: 16 }}>
          <span>
            <span className="csvc-toggle-title">After-hours / urgent</span>
            <span className="csvc-toggle-sub">
              Outside business hours or over a weekend (a surcharge may apply).
            </span>
          </span>
          <input
            className="csvc-switch"
            type="checkbox"
            checked={afterHours}
            onChange={(e) => setAfterHours(e.target.checked)}
          />
        </label>

        {selectedNames.length > 0 && (
          <p className="form-hint" style={{ marginBottom: 16 }}>
            Selected: {selectedNames.join(", ")}
          </p>
        )}

        <button
          type="button"
          className="btn btn-primary btn-lg btn-block"
          onClick={onSubmit}
          disabled={submitting}
        >
          {submitting ? "Submitting…" : "Submit request"}
        </button>
      </div>
    </>
  );
}

export default function NewServiceRequestPage() {
  return (
    <Suspense
      fallback={
        <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
          <Loader text="Loading…" />
        </div>
      }
    >
      <NewServiceRequest />
    </Suspense>
  );
}
