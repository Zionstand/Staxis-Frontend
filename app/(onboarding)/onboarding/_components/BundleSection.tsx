"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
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
    <section className="ob-bundles">
      <div className="ob-section-head">
        <span className="ob-section-icon">
          <Zap />
        </span>
        <div>
          <p className="ob-section-title">Quick-select a Bundle</p>
          <p className="ob-section-sub">
            Click a bundle to pre-fill all its plans at once.
          </p>
        </div>
      </div>

      <div className="ob-bundle-grid">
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
              className={`ob-bundle${bundle.highlight ? " highlight" : ""}`}
            >
              {bundle.highlight && (
                <span className="ob-bundle-flag">Best Value</span>
              )}

              <p className="ob-bundle-name">{bundle.name}</p>
              {bundle.description && (
                <p className="ob-bundle-desc">{bundle.description}</p>
              )}

              {/* Plan chips */}
              <div className="ob-chips">
                {bundle.plans.map((bp) => (
                  <span key={bp.plan.id} className="ob-chip">
                    {bp.plan.name}
                    <em>₦{(bp.plan.price / 1000).toFixed(0)}k</em>
                  </span>
                ))}
              </div>

              <div className="ob-bundle-foot">
                <div>
                  <p className="ob-bundle-was">
                    ₦{regularTotal.toLocaleString()}/mo
                  </p>
                  <p className="ob-bundle-price">
                    ₦{bundle.bundlePrice.toLocaleString()}
                    <span className="unit">/mo</span>
                  </p>
                </div>
                <span className="ob-bundle-save">
                  Save ₦{annualSaving.toLocaleString()}/yr
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
