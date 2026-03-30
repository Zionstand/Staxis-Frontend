"use client";
import { useEffect, useState } from "react";
import { Check, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import api from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────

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

interface ApiPlan {
  id: string;
  name: string;
  price: number;
  setupFee?: number | null;
  forLabel: string;
  highlight: boolean;
  isCustom: boolean;
  order: number;
}

interface ApiTrack {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  plans: ApiPlan[];
  features: TrackFeature[];
}

// ─── Cell renderer ─────────────────────────────────────────────────────────────

function CellValue({
  fv,
  dark,
}: {
  fv: FeatureValue | undefined;
  dark?: boolean;
}) {
  if (fv?.value) {
    return (
      <span
        className={cn(
          "text-xs font-medium text-center block leading-snug",
          dark ? "text-slate-300" : "text-slate-700",
        )}
      >
        {fv.value}
      </span>
    );
  }
  if (fv?.included) {
    return (
      <span className="flex justify-center">
        <Check
          className={cn("w-4 h-4", dark ? "text-red-400" : "text-primary")}
          strokeWidth={2.5}
        />
      </span>
    );
  }
  return (
    <span className="flex justify-center">
      <Minus className="w-4 h-4 text-slate-300" strokeWidth={1.5} />
    </span>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

export function ComparisonTables() {
  const [tracks, setTracks] = useState<ApiTrack[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    api
      .get("/plans")
      .then((res) => {
        // Only show tracks that have both plans and feature rows defined
        const withFeatures = (res.data as ApiTrack[]).filter(
          (t) => t.plans.length > 0 && t.features?.length > 0,
        );
        setTracks(withFeatures);
      })
      .catch(() => {});
  }, []);

  if (!tracks.length) return null;

  const track = tracks[Math.min(active, tracks.length - 1)];
  const plans = track.plans;
  const features = track.features ?? [];

  return (
    <section className="py-16 md:py-24 bg-slate-50 border-t border-slate-100">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-10">
          <Badge
            variant="outline"
            className="text-primary border-primary/20 bg-primary/5 mb-4 px-4 py-1"
          >
            FULL PLAN COMPARISON
          </Badge>
          <h2 className="text-4xl font-bold text-slate-900 mb-3 tracking-tight">
            See Everything That&apos;s{" "}
            <span className="text-primary">Included</span>
          </h2>
          <p className="text-slate-500 max-w-xl mx-auto">
            Compare every feature across all tiers, for each service track.
          </p>
        </div>

        {/* Track Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {tracks.map((t, i) => (
            <button
              key={t.id}
              onClick={() => setActive(i)}
              className={cn(
                "text-xs font-medium px-4 py-2 rounded-full border transition-all",
                active === i
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-slate-500 border-slate-200 hover:border-primary/40 hover:text-primary",
              )}
            >
              {t.title}
            </button>
          ))}
        </div>

        {/* Track Info */}
        <div className="mb-6">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-primary bg-primary/10 px-3 py-1 rounded-full">
            {track.label}
          </span>
          <h3 className="text-xl font-semibold text-slate-900 mt-3 mb-1">
            {track.title}
          </h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            {track.subtitle}
          </p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white shadow-sm">
          <table
            className="w-full border-collapse text-sm"
            style={{ minWidth: 560 }}
          >
            <colgroup>
              <col style={{ width: "36%" }} />
              {plans.map((p) => (
                <col key={p.id} style={{ width: `${64 / plans.length}%` }} />
              ))}
            </colgroup>
            <thead>
              {/* Price row */}
              <tr className="border-b border-slate-100">
                <th className="text-left px-5 py-4 bg-slate-50" />
                {plans.map((plan) => {
                  const isDark =
                    plan.isCustom && plans.indexOf(plan) === plans.length - 1;
                  return (
                    <th
                      key={plan.id}
                      className={cn(
                        "px-3 py-4 text-center",
                        isDark
                          ? "bg-slate-900"
                          : plan.highlight
                            ? "bg-primary/5"
                            : "bg-slate-50",
                      )}
                    >
                      <div
                        className={cn(
                          "text-base font-bold",
                          isDark
                            ? "text-white"
                            : plan.highlight
                              ? "text-primary"
                              : "text-slate-900",
                        )}
                      >
                        {plan.name}
                      </div>
                      <div
                        className={cn(
                          "text-xs font-semibold mt-0.5",
                          isDark || plan.highlight
                            ? "text-primary"
                            : "text-slate-600",
                        )}
                      >
                        {plan.isCustom
                          ? "Custom"
                          : `₦${plan.price.toLocaleString()}/mo`}
                      </div>
                      {plan.setupFee ? (
                        <div
                          className={cn(
                            "text-[11px] mt-0.5",
                            isDark ? "text-slate-400" : "text-slate-400",
                          )}
                        >
                          + ₦{plan.setupFee.toLocaleString()} setup
                        </div>
                      ) : null}
                    </th>
                  );
                })}
              </tr>
              {/* For label row */}
              <tr className="border-b border-slate-100">
                <th className="text-left px-5 py-2 bg-slate-50 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                  Feature
                </th>
                {plans.map((plan) => {
                  const isDark =
                    plan.isCustom && plans.indexOf(plan) === plans.length - 1;
                  return (
                    <th
                      key={plan.id}
                      className={cn(
                        "px-3 py-2 text-center text-[11px] font-normal",
                        isDark
                          ? "bg-slate-900 text-muted-foreground"
                          : plan.highlight
                            ? "bg-primary/5 text-primary/70"
                            : "bg-slate-50 text-muted-foreground",
                      )}
                    >
                      {plan.forLabel}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {features.map((feature) => (
                <tr
                  key={feature.id}
                  className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors"
                >
                  <td className="px-5 py-3 text-muted-foreground text-[13px] leading-snug">
                    {feature.name}
                  </td>
                  {plans.map((plan) => {
                    const isDark =
                      plan.isCustom && plans.indexOf(plan) === plans.length - 1;
                    const fv = feature.values.find((v) => v.planId === plan.id);
                    return (
                      <td
                        key={plan.id}
                        className={cn(
                          "px-3 py-3 text-center",
                          isDark
                            ? "bg-slate-900/40"
                            : plan.highlight
                              ? "bg-primary/[0.03]"
                              : "",
                        )}
                      >
                        <CellValue fv={fv} dark={isDark} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
