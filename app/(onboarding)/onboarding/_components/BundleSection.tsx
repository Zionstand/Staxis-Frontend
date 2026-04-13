"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import api from "@/lib/api";

interface ApiBundlePlan {
  id: string;
  name: string;
  price: number;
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
  layout: string;
  plans: BundlePlanItem[];
  bundlePrice: number;
  highlight: boolean;
}

export interface BundleInfo {
  name: string;
  bundlePrice: number;
}

/** Called when user clicks a bundle — passes plan selections + bundle pricing info */
type OnSelectBundle = (
  plansByTrack: Record<string, string>,
  bundleInfo: BundleInfo,
) => void;

export const BundleSection = ({
  onSelectBundle,
}: {
  onSelectBundle: OnSelectBundle;
}) => {
  const [bundles, setBundles] = useState<ApiBundle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/bundles")
      .then((res) => setBundles(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || bundles.length === 0) return null;

  const handleSelect = (bundle: ApiBundle) => {
    const plansByTrack: Record<string, string> = {};
    for (const { plan } of bundle.plans) {
      plansByTrack[plan.track.id] = plan.id;
    }
    onSelectBundle(plansByTrack, {
      name: bundle.name,
      bundlePrice: bundle.bundlePrice,
    });
  };

  return (
    <div className="mt-8 space-y-4">
      <div className="flex items-center gap-3">
        <div className="bg-amber-100 p-2 rounded-lg">
          <Zap className="size-4 text-amber-600 fill-amber-600" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">Quick-select a Bundle</p>
          <p className="text-xs text-slate-500">
            Click a bundle to pre-fill all its plans at once.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {bundles.map((bundle) => {
          const regularTotal = bundle.plans.reduce(
            (s, bp) => s + bp.plan.price,
            0,
          );
          const annualSaving = Math.round(
            (regularTotal - bundle.bundlePrice) * 12,
          );

          return (
            <button
              key={bundle.id}
              type="button"
              onClick={() => handleSelect(bundle)}
              className={cn(
                "relative text-left rounded-xl border-2 p-4 transition-all hover:shadow-md",
                bundle.highlight
                  ? "border-primary bg-primary/5 hover:bg-primary/10"
                  : "border-slate-200 bg-white hover:border-primary/40",
              )}
            >
              {bundle.highlight && (
                <span className="absolute -top-2.5 left-4 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-black text-white uppercase tracking-wider">
                  Best Value
                </span>
              )}

              <p className="font-bold text-sm text-slate-900 mb-1">
                {bundle.name}
              </p>
              {bundle.description && (
                <p className="text-xs text-slate-400 mb-2">{bundle.description}</p>
              )}

              {/* Plan chips */}
              <div className="flex flex-wrap gap-1 mb-3">
                {bundle.plans.map((bp) => (
                  <Badge
                    key={bp.plan.id}
                    variant="outline"
                    className="text-[10px] font-medium border-slate-200 bg-slate-50 text-slate-600"
                  >
                    {bp.plan.name}
                    <span className="ml-1 text-primary font-bold">
                      ₦{(bp.plan.price / 1000).toFixed(0)}k
                    </span>
                  </Badge>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 line-through">
                    ₦{regularTotal.toLocaleString()}/mo
                  </p>
                  <p className="text-base font-black text-slate-900">
                    ₦{bundle.bundlePrice.toLocaleString()}
                    <span className="text-xs font-normal text-slate-400">/mo</span>
                  </p>
                </div>
                <span className="rounded-full bg-green-50 border border-green-200 text-green-700 text-[10px] font-bold px-2 py-0.5">
                  Save ₦{annualSaving.toLocaleString()}/yr
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
