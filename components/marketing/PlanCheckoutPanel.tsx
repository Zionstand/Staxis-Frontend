"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Tag, X, Zap } from "lucide-react";
import { publicFetch } from "@/lib/api";
import { CUSTOM_EMAIL } from "@/constants";
import {
  type ApiBundle,
  type ApiPlan,
  type ApiTrack,
  type BillingCycle,
  type SelectedRow,
  BILLING_OPTIONS,
  PENDING_CHECKOUT_KEY,
  bundleIdFor,
  computeTotals,
  isUsableBundle,
} from "@/lib/pricing";
import "./plan-checkout.css";

/** How many plan features a card lists before collapsing into a "+N more". */
const FEATURES_SHOWN = 3;

/**
 * Restored plan-selection modal (was `MultiTrackPricing.tsx`'s builder Sheet on
 * the pre-redesign homepage, deleted with the rest of that page in 1b60a9c).
 * Always fetches live /plans + /bundles on open — `trackHint`/`planHint` are
 * only a best-effort convenience preselection (which tab opens first), never
 * trusted for the actual purchase, so a stale marketing tier name can't cause
 * the wrong plan to be bought.
 */
interface PlanCheckoutPanelProps {
  open: boolean;
  onClose: () => void;
  trackHint?: string;
  planHint?: string;
}

export function PlanCheckoutPanel({
  open,
  onClose,
  trackHint,
  planHint,
}: PlanCheckoutPanelProps) {
  const router = useRouter();
  const [tracks, setTracks] = useState<ApiTrack[]>([]);
  const [bundles, setBundles] = useState<ApiBundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [showBundles, setShowBundles] = useState(false);
  const [selectedPlansByTrack, setSelectedPlansByTrack] = useState<
    Record<string, ApiPlan>
  >({});
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [activeBundle, setActiveBundle] = useState<ApiBundle | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([
      publicFetch<ApiTrack[]>("/plans"),
      publicFetch<ApiBundle[]>("/bundles").catch(() => [] as ApiBundle[]),
    ])
      .then(([tracksRes, bundlesRes]) => {
        if (cancelled) return;
        setTracks(tracksRes);
        setBundles(bundlesRes.filter(isUsableBundle));

        if (trackHint) {
          const hintLower = trackHint.toLowerCase();
          const idx = tracksRes.findIndex(
            (t) =>
              t.title.toLowerCase().includes(hintLower) ||
              hintLower.includes(t.title.toLowerCase()) ||
              t.label.toLowerCase().includes(hintLower),
          );
          if (idx >= 0) {
            setActiveTrackIndex(idx);
            if (planHint) {
              const planLower = planHint.toLowerCase();
              const plan = tracksRes[idx].plans.find(
                (p) => p.name.toLowerCase() === planLower,
              );
              if (plan) {
                setSelectedPlansByTrack({ [tracksRes[idx].id]: plan });
              }
            }
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTracks([]);
          setBundles([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // Only re-run when the panel opens — hints are read once per open, not on
    // every keystroke of a parent's state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const togglePlan = (trackId: string, plan: ApiPlan) => {
    if (plan.isCustom) return;
    setActiveBundle(null);
    setSelectedPlansByTrack((prev) => {
      if (prev[trackId]?.id === plan.id) {
        const next = { ...prev };
        delete next[trackId];
        return next;
      }
      return { ...prev, [trackId]: plan };
    });
  };

  const handleSelectBundle = (bundle: ApiBundle) => {
    const selections: Record<string, ApiPlan> = {};
    for (const { plan: bundlePlan } of bundle.plans) {
      const track = tracks.find((t) => t.id === bundlePlan.track.id);
      const fullPlan = track?.plans.find((p) => p.id === bundlePlan.id);
      if (track && fullPlan) selections[track.id] = fullPlan;
    }
    setSelectedPlansByTrack(selections);
    setActiveBundle(bundle);
    setShowBundles(false);
  };

  const selectedRows: SelectedRow[] = Object.entries(selectedPlansByTrack).map(
    ([trackId, plan]) => ({
      planId: plan.id,
      planName: plan.name,
      trackTitle: tracks.find((t) => t.id === trackId)?.title ?? "",
      price: plan.price,
    }),
  );

  // The bundle price only applies while the selection is exactly its plans;
  // otherwise the server prices the plans as a normal order.
  const bundlePlanIds = activeBundle?.plans.map((bp) => bp.plan.id) ?? [];
  const pricedBundle =
    activeBundle &&
    bundleIdFor(
      { id: activeBundle.id, planIds: bundlePlanIds },
      selectedRows.map((r) => r.planId),
    )
      ? activeBundle
      : null;
  const totals = computeTotals(
    selectedRows,
    billingCycle,
    pricedBundle?.bundlePrice ?? null,
  );

  const handleContinue = () => {
    const selectedPlansByTrackOut = Object.fromEntries(
      Object.entries(selectedPlansByTrack).map(([trackId, plan]) => [
        trackId,
        {
          ...plan,
          trackTitle: tracks.find((t) => t.id === trackId)?.title ?? "",
        },
      ]),
    );
    localStorage.setItem(
      PENDING_CHECKOUT_KEY,
      JSON.stringify({
        selectedPlansByTrack: selectedPlansByTrackOut,
        billingCycle,
        activeBundle: pricedBundle
          ? {
              id: pricedBundle.id,
              name: pricedBundle.name,
              bundlePrice: pricedBundle.bundlePrice,
              planIds: bundlePlanIds,
            }
          : null,
      }),
    );
    onClose();
    router.push("/checkout");
  };

  const activeTrack = tracks[activeTrackIndex];
  const cycleLabel = BILLING_OPTIONS.find((o) => o.value === billingCycle)?.label;

  return (
    <div
      className="pkc-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="pkc-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pkc-title"
      >
        <div className="pkc-head">
          <div>
            <h3 id="pkc-title" className="pkc-title">
              Build your package
            </h3>
            <p className="pkc-sub">
              Pick a plan per track, then choose your billing cycle. Your total
              updates as you go.
            </p>
          </div>
          <button
            type="button"
            className="pkc-close"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="pkc-main">
          <div className="pkc-picker">
            <div className="pkc-billing">
              {BILLING_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`pkc-billing-opt${billingCycle === opt.value ? " active" : ""}`}
                  onClick={() => setBillingCycle(opt.value)}
                >
                  {opt.label}
                  {opt.badge && (
                    <span className="pkc-billing-badge">{opt.badge}</span>
                  )}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="pkc-loading">Loading plans…</div>
            ) : (
              <>
                <div className="pkc-tabs">
                  {tracks.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`pkc-tab${!showBundles && activeTrackIndex === idx ? " active" : ""}`}
                      onClick={() => {
                        setShowBundles(false);
                        setActiveTrackIndex(idx);
                      }}
                    >
                      {t.title}
                      {selectedPlansByTrack[t.id] && (
                        <span className="pkc-tab-dot" />
                      )}
                    </button>
                  ))}
                  {bundles.length > 0 && (
                    <button
                      type="button"
                      className={`pkc-tab${showBundles ? " active" : ""}`}
                      onClick={() => setShowBundles(true)}
                    >
                      Bundles
                    </button>
                  )}
                </div>

                <div className="pkc-body">
                  {tracks.length === 0 ? (
                    <p className="pkc-empty">
                      We couldn&apos;t load plans right now. Please try again in
                      a moment, or{" "}
                      <a href={`mailto:${CUSTOM_EMAIL}`}>reach out directly</a>.
                    </p>
                  ) : showBundles ? (
                    <div className="pkc-bundles">
                      {bundles.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          className={`pkc-bundle${activeBundle?.id === b.id ? " active" : ""}`}
                          onClick={() => handleSelectBundle(b)}
                        >
                          <span className="pkc-bundle-name">
                            {b.name}
                            {b.highlight && (
                              <span className="pkc-bundle-tag">Popular</span>
                            )}
                          </span>
                          {b.description && (
                            <span className="pkc-bundle-desc">
                              {b.description}
                            </span>
                          )}
                          <span className="pkc-bundle-plans">
                            {b.plans.map((bp) => bp.plan.name).join(" + ")}
                          </span>
                          <span className="pkc-bundle-price">
                            ₦{b.bundlePrice.toLocaleString()}
                            <span className="unit">/mo</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : activeTrack ? (
                    <>
                      <p className="pkc-track-sub">{activeTrack.subtitle}</p>
                      <div className="pkc-plan-grid">
                        {activeTrack.plans.map((plan) => {
                          const isSelected =
                            selectedPlansByTrack[activeTrack.id]?.id ===
                            plan.id;

                          if (plan.isCustom) {
                            return (
                              <a
                                key={plan.id}
                                href={`mailto:${CUSTOM_EMAIL}`}
                                className="pkc-plan pkc-plan-custom"
                              >
                                <span className="pkc-plan-name">
                                  {plan.name}
                                </span>
                                <span className="pkc-plan-price-custom">
                                  Custom pricing
                                </span>
                                <span className="pkc-plan-for">
                                  {plan.forLabel}
                                </span>
                                <span className="pkc-plan-cta-text">
                                  Request proposal →
                                </span>
                              </a>
                            );
                          }

                          const features = plan.features ?? [];
                          return (
                            <button
                              key={plan.id}
                              type="button"
                              className={`pkc-plan${isSelected ? " selected" : ""}`}
                              aria-pressed={isSelected}
                              onClick={() => togglePlan(activeTrack.id, plan)}
                            >
                              {plan.highlight && (
                                <span className="pkc-plan-badge">Popular</span>
                              )}
                              <span className="pkc-plan-name">{plan.name}</span>
                              <span className="pkc-plan-price">
                                ₦{plan.price.toLocaleString()}
                                <span className="unit">/mo</span>
                              </span>
                              <span className="pkc-plan-for">
                                {plan.forLabel}
                              </span>
                              {features.length > 0 && (
                                <ul className="pkc-plan-features">
                                  {features
                                    .slice(0, FEATURES_SHOWN)
                                    .map((f) => (
                                      <li key={f}>
                                        <Check size={11} />
                                        <span>{f}</span>
                                      </li>
                                    ))}
                                  {features.length > FEATURES_SHOWN && (
                                    <li className="pkc-plan-more">
                                      +{features.length - FEATURES_SHOWN} more
                                    </li>
                                  )}
                                </ul>
                              )}
                              {plan.responseTime && (
                                <span className="pkc-plan-meta">
                                  {plan.responseTime} response
                                </span>
                              )}
                              {isSelected && (
                                <span className="pkc-plan-check">
                                  <Check size={14} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <p className="pkc-empty">No plans available yet.</p>
                  )}
                </div>
              </>
            )}
          </div>

          <aside className="pkc-rail">
            <div className="pkc-rail-head">Your order</div>
            <div className="pkc-rail-body">
              {selectedRows.length === 0 ? (
                <p className="pkc-foot-empty">
                  Nothing selected yet. Choose a plan from any track — you can
                  mix one plan per track, or pick a bundle.
                </p>
              ) : (
                <div className="pkc-summary">
                  {activeBundle && (
                    <div className="pkc-summary-bundle">
                      <Zap size={12} /> {activeBundle.name} active
                    </div>
                  )}
                  {selectedRows.map((row) => (
                    <div key={row.planId} className="pkc-summary-row">
                      <span>
                        {row.planName}
                        <em>{row.trackTitle}</em>
                      </span>
                      <span>₦{row.price.toLocaleString()}/mo</span>
                    </div>
                  ))}
                  {totals.bundleDiscountAmount > 0 && (
                    <div className="pkc-summary-row discount">
                      <span>
                        <Tag size={11} /> Bundle discount
                      </span>
                      <span>
                        −₦{totals.bundleDiscountAmount.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {totals.multiPlanDiscountAmount > 0 && (
                    <div className="pkc-summary-row discount">
                      <span>
                        <Tag size={11} /> Multi-plan discount (7.5%)
                      </span>
                      <span>
                        −₦{totals.multiPlanDiscountAmount.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {totals.billingDiscountAmount > 0 && (
                    <div className="pkc-summary-row discount">
                      <span>
                        <Tag size={11} /> {cycleLabel} discount
                      </span>
                      <span>
                        −₦{totals.billingDiscountAmount.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pkc-rail-foot">
              <div className="pkc-summary-total">
                <span className="label">
                  {billingCycle === "monthly"
                    ? "Monthly total"
                    : billingCycle === "quarterly"
                      ? "Quarterly total"
                      : "Annual total"}
                </span>
                <span className="amount">
                  ₦{totals.finalAmount.toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-primary pkc-continue"
                disabled={selectedRows.length === 0}
                onClick={handleContinue}
              >
                {selectedRows.length === 0
                  ? "Select a plan to continue"
                  : "Continue to checkout →"}
              </button>
              <p className="pkc-rail-note">
                No charge yet — you&apos;ll review the full order summary before
                paying.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
