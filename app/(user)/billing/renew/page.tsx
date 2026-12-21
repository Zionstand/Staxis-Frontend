"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";
import {
  paymentErrorMessage,
  openPaystackCheckout,
  readPaymentReference,
} from "@/lib/payment-checkout";
import { Loader } from "@/components/Loader";
import {
  BILLING_OPTIONS,
  BILLING_MULTIPLIERS,
  PER_LABEL,
  naira,
  type BillingCycle,
} from "@/lib/billing-cycle";
import {
  bundleIdFor,
  computeTotals,
  isUsableBundle,
  type ApiBundle,
} from "@/lib/pricing";
import { bankTransferAvailable, type BankTransfer } from "@/lib/bank-transfer";
import { BankTransferCard } from "@/components/billing/BankTransferCard";
import "./renew.css";

// ── Types ─────────────────────────────────────────────────────────────────────

interface ApiPlan {
  id: string;
  name: string;
  price: number;
  setupFee?: number;
  forLabel: string;
  features: string[];
  highlight: boolean;
  isCustom: boolean;
  responseTime: string;
  paystackMonthlyId?: string;
}
interface ApiTrack {
  id: string;
  label: string;
  color: string;
  title: string;
  subtitle: string;
  plans: ApiPlan[];
}

// ── Constants ─────────────────────────────────────────────────────────────────

const CUSTOM_EMAIL = "staxis@zionstand.com";

// ── Page ─────────────────────────────────────────────────────────────────────
export default function RenewPage() {
  const router = useRouter();

  const [tracks, setTracks] = useState<ApiTrack[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(true);
  // Distinguishes "the request failed" from "the catalogue is genuinely empty".
  // Without this the page renders its header over a void when the API is down.
  const [loadError, setLoadError] = useState(false);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [selectedPlans, setSelectedPlans] = useState<Record<string, string>>(
    {},
  );
  const [pending, setPending] = useState(false);
  const [currentPlanIds, setCurrentPlanIds] = useState<string[]>([]);
  // End of the period already paid for, when there are days left in it.
  const [paidUntil, setPaidUntil] = useState<Date | null>(null);
  const [bundles, setBundles] = useState<ApiBundle[]>([]);
  const [transferAvailable, setTransferAvailable] = useState(false);
  // The invoice, with the selection it was issued for.
  const [invoice, setInvoice] = useState<{
    key: string;
    transfer: BankTransfer;
  } | null>(null);

  useEffect(() => {
    let live = true;
    void bankTransferAvailable().then((ok) => {
      if (live) setTransferAvailable(ok);
    });
    return () => {
      live = false;
    };
  }, []);

  const load = useCallback(() => {
    setLoadingTracks(true);
    setLoadError(false);
    Promise.all([
      api.get("/plans"),
      api.get("/user/dashboard"),
      // Without bundles the page still works, at the standard discount.
      api.get<ApiBundle[]>("/bundles").catch(() => ({ data: [] })),
    ])
      .then(([plansRes, dashRes, bundlesRes]) => {
        setBundles(
          Array.isArray(bundlesRes.data)
            ? bundlesRes.data.filter(isUsableBundle)
            : [],
        );
        const tracksData: ApiTrack[] = plansRes.data;
        setTracks(tracksData);
        const company = dashRes.data?.company;
        if (company) {
          const existingPlanIds: string[] =
            company.plans?.map((p: ApiPlan) => p.id) ?? [];
          setCurrentPlanIds(existingPlanIds);
          const ends = company.nextBilling
            ? new Date(company.nextBilling)
            : null;
          setPaidUntil(
            company.paymentVerified &&
              company.status !== "CANCELLED" &&
              ends &&
              ends.getTime() > Date.now()
              ? ends
              : null,
          );
          const prefilled: Record<string, string> = {};
          for (const track of tracksData) {
            const match = track.plans.find((p) =>
              existingPlanIds.includes(p.id),
            );
            if (match) prefilled[track.id] = match.id;
          }
          setSelectedPlans(prefilled);
          if (company.subscriptionType === "annually")
            setBillingCycle("annually");
          else if (company.subscriptionType === "quarterly")
            setBillingCycle("quarterly");
        }
      })
      .catch(() => {
        setLoadError(true);
        toast.error("Failed to load plans");
      })
      .finally(() => setLoadingTracks(false));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const activeTrack = tracks[activeTrackIndex];

  const togglePlan = (trackId: string, planId: string) => {
    setSelectedPlans((prev) => {
      if (prev[trackId] === planId) {
        const next = { ...prev };
        delete next[trackId];
        return next;
      }
      return { ...prev, [trackId]: planId };
    });
  };

  const planMap: Record<string, ApiPlan & { trackTitle: string }> = {};
  for (const track of tracks) {
    for (const plan of track.plans)
      planMap[plan.id] = { ...plan, trackTitle: track.title };
  }

  const selectedPlanIds = Object.values(selectedPlans);
  // Mirrors the server: only a renewal of the same plans keeps the days left.
  const samePlans =
    selectedPlanIds.length === currentPlanIds.length &&
    selectedPlanIds.every((id) => currentPlanIds.includes(id));
  const paidUntilLabel = paidUntil?.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const multiplier = BILLING_MULTIPLIERS[billingCycle];
  const rows = selectedPlanIds
    .filter((id) => planMap[id])
    .map((id) => ({
      planId: id,
      planName: planMap[id].name,
      trackTitle: planMap[id].trackTitle,
      price: planMap[id].price,
    }));
  // When the selection is exactly a bundle, charge the bundle price, unless
  // the standard multi-plan discount happens to be cheaper.
  let totals = computeTotals(rows, billingCycle, null);
  let bundle: ApiBundle | null = null;
  for (const candidate of bundles) {
    const planIds = candidate.plans.map(({ plan }) => plan.id);
    if (!bundleIdFor({ id: candidate.id, planIds }, selectedPlanIds)) continue;
    const priced = computeTotals(rows, billingCycle, candidate.bundlePrice);
    if (priced.finalAmount < totals.finalAmount) {
      totals = priced;
      bundle = candidate;
    }
  }
  const { finalAmount } = totals;
  const purchase = {
    selectedPlans: selectedPlanIds,
    billingCycle,
    ...(bundle ? { bundleId: bundle.id } : {}),
  };
  const purchaseKey = JSON.stringify(purchase);
  const transfer = invoice?.key === purchaseKey ? invoice.transfer : null;

  useEffect(() => {
    const reference = readPaymentReference(
      new URLSearchParams(window.location.search),
    );
    if (!reference) return;
    const timer = window.setTimeout(() => {
      setPending(true);
      api
        .post("/payment/reconcile", { reference })
        .then(() => {
          toast.success("Payment status confirmed.");
          router.replace("/billing");
        })
        .catch((error) =>
          toast.error(
            paymentErrorMessage(
              error,
              "Payment is not confirmed yet. Check your billing page or contact Support.",
            ),
          ),
        )
        .finally(() => setPending(false));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [router]);

  const handleRenew = async () => {
    if (selectedPlanIds.length === 0) {
      toast.error("Please select at least one plan");
      return;
    }
    setPending(true);
    try {
      const { data } = await api.post("/payment/initialize", {
        ...purchase,
        autoRenew: billingCycle === "monthly" && selectedPlanIds.length === 1,
      });
      openPaystackCheckout(data.authorizationUrl);
    } catch (error: unknown) {
      toast.error(
        paymentErrorMessage(
          error,
          "Could not start checkout. Please try again.",
        ),
      );
      setPending(false);
    }
  };

  // The current plan stays as it is until staff confirm the money arrived.
  const handleRequestInvoice = async () => {
    if (selectedPlanIds.length === 0) return;
    setPending(true);
    try {
      const { data } = await api.post<BankTransfer>(
        "/payment/transfer",
        purchase,
      );
      setInvoice({ key: purchaseKey, transfer: data });
      toast.success(
        data.reused
          ? "You already have this invoice. Here it is again."
          : "Invoice ready. We've emailed it to you too.",
      );
    } catch (error: unknown) {
      toast.error(
        paymentErrorMessage(
          error,
          "We couldn't create your invoice. Please try again.",
        ),
      );
    } finally {
      setPending(false);
    }
  };

  // Shared header so the loading / error / empty states don't look like a
  // different page — the user keeps their bearings and the back link.
  const header = (
    <div className="page-header">
      <div>
        <Link href="/billing" className="card-link" style={{ fontSize: 13 }}>
          ← Back to billing
        </Link>
        <h1 className="page-title" style={{ marginTop: 6 }}>
          Renew or change plan
        </h1>
        <p className="page-sub">
          Your current plans are pre-selected. Adjust before paying.
        </p>
      </div>
    </div>
  );

  if (loadingTracks) {
    return (
      <>
        {header}
        <div className="renew-state">
          <Loader text="Loading your plans..." />
        </div>
      </>
    );
  }

  // The API call failed — say so plainly and offer a retry. Previously this fell
  // through to the normal render, which drew the header and billing chips above
  // an empty void and read as "there are no plans".
  if (loadError) {
    return (
      <>
        {header}
        <div className="renew-state">
          <div className="renew-state-title">
            We couldn&apos;t load the plans
          </div>
          <p className="renew-state-sub">
            This is usually a connection problem, not a change to your
            subscription. Your current plan is unaffected.
          </p>
          <div className="renew-state-actions">
            <button type="button" className="btn btn-primary" onClick={load}>
              Try again
            </button>
            <Link href="/billing" className="btn btn-ghost">
              Back to billing
            </Link>
          </div>
        </div>
      </>
    );
  }

  // Loaded fine, but the catalogue is genuinely empty.
  if (tracks.length === 0) {
    return (
      <>
        {header}
        <div className="renew-state">
          <div className="renew-state-title">No plans are available yet</div>
          <p className="renew-state-sub">
            There are no subscription plans published at the moment. Please
            check back shortly, or contact us and we&apos;ll sort it out.
          </p>
          <div className="renew-state-actions">
            <Link href="/support" className="btn btn-primary">
              Contact support
            </Link>
            <Link href="/billing" className="btn btn-ghost">
              Back to billing
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {header}

      {/* Billing cycle */}
      <div className="seg">
        {BILLING_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`seg-chip${billingCycle === opt.value ? " active" : ""}`}
            onClick={() => setBillingCycle(opt.value)}
          >
            {opt.label}
            {opt.badge && <span className="tag tag-success">{opt.badge}</span>}
          </button>
        ))}
      </div>

      <div className="renew-grid">
        {/* Plan selector */}
        <div>
          <div className="track-tabs">
            {tracks.map((track, i) => (
              <button
                key={track.id}
                type="button"
                className={`track-tab${activeTrackIndex === i ? " active" : ""}`}
                onClick={() => setActiveTrackIndex(i)}
              >
                {track.title}
                {selectedPlans[track.id] && <span className="dot" />}
              </button>
            ))}
          </div>

          {activeTrack && (
            <>
              <p
                style={{
                  fontSize: 12.5,
                  color: "var(--text-2)",
                  marginBottom: 12,
                }}
              >
                {activeTrack.title} — {activeTrack.subtitle}
              </p>
              <div className="plan-grid">
                {activeTrack.plans
                  .filter((p) => !p.isCustom)
                  .map((plan) => {
                    const isSelected =
                      selectedPlans[activeTrack.id] === plan.id;
                    const displayPrice = plan.price * multiplier;
                    const isCurrent = currentPlanIds.includes(plan.id);
                    return (
                      <div
                        key={plan.id}
                        className={`plan-card${isSelected ? " selected" : ""}`}
                        onClick={() => togglePlan(activeTrack.id, plan.id)}
                      >
                        <div className="pc-head">
                          <span className="pc-name">
                            {plan.name}
                            {isCurrent && (
                              <span className="tag tag-info">Current</span>
                            )}
                            {plan.highlight && (
                              <span className="tag tag-warn">Popular</span>
                            )}
                          </span>
                          <span className="pc-check">
                            {isSelected ? "✓" : ""}
                          </span>
                        </div>
                        <div className="pc-for">{plan.forLabel}</div>
                        <div className="pc-price">
                          {naira(displayPrice)}
                          <span className="per">
                            /{PER_LABEL[billingCycle]}
                          </span>
                        </div>
                        <ul className="pc-list">
                          {plan.features.slice(0, 4).map((f) => (
                            <li key={f}>
                              <span style={{ color: "var(--signal)" }}>✓</span>
                              {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}

                {activeTrack.plans.some((p) => p.isCustom) && (
                  <div className="plan-card dashed">
                    <div className="pc-name">Enterprise</div>
                    <div className="pc-for">Custom pricing for large teams</div>
                    <p
                      style={{
                        fontSize: 13,
                        color: "var(--text-2)",
                        margin: "8px 0 12px",
                      }}
                    >
                      Need something tailored? Let&apos;s talk.
                    </p>
                    <a
                      href={`mailto:${CUSTOM_EMAIL}`}
                      className="btn btn-ghost btn-sm btn-block"
                    >
                      Contact sales
                    </a>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Summary */}
        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Order summary</div>
              <div className="card-sub">
                {billingCycle === "monthly"
                  ? "Billed monthly"
                  : `Billed ${billingCycle}`}
              </div>
            </div>
          </div>

          {selectedPlanIds.length === 0 ? (
            <p
              style={{
                fontSize: 13,
                color: "var(--text-2)",
                padding: "12px 0",
              }}
            >
              Select at least one plan to continue.
            </p>
          ) : (
            <div style={{ marginBottom: 16 }}>
              {selectedPlanIds.map((id) => (
                <div className="sum-row" key={id}>
                  <span>
                    {planMap[id]?.trackTitle} · {planMap[id]?.name}
                  </span>
                  <b>{naira((planMap[id]?.price ?? 0) * multiplier)}</b>
                </div>
              ))}
              {totals.bundleDiscountAmount > 0 && (
                <div className="sum-row">
                  <span>{bundle?.name} bundle</span>
                  <b style={{ color: "var(--success)" }}>
                    −{naira(totals.bundleDiscountAmount)}
                  </b>
                </div>
              )}
              {totals.multiPlanDiscountAmount > 0 && (
                <div className="sum-row">
                  <span>Multi-plan discount</span>
                  <b style={{ color: "var(--success)" }}>
                    −{naira(totals.multiPlanDiscountAmount)}
                  </b>
                </div>
              )}
              {totals.billingDiscountAmount > 0 && (
                <div className="sum-row">
                  <span>{billingCycle} discount</span>
                  <b style={{ color: "var(--success)" }}>
                    −{naira(totals.billingDiscountAmount)}
                  </b>
                </div>
              )}
              <div className="sum-row total">
                <span>Total</span>
                <span>{naira(finalAmount)}</span>
              </div>
              {paidUntilLabel && (
                <p className="renew-state-sub">
                  {samePlans
                    ? `You keep the days you have left. Your new period starts when the current one ends on ${paidUntilLabel}.`
                    : `Changing plans starts a new period on the day you pay. Unused days on your current plans, paid until ${paidUntilLabel}, are not carried over.`}
                </p>
              )}
              {billingCycle === "monthly" && selectedPlanIds.length === 1 && (
                <p className="renew-state-sub">
                  Automatic renewal applies when this monthly plan supports
                  recurring billing. Check the confirmed status or stop future
                  renewals in Billing.
                </p>
              )}
              {billingCycle === "monthly" && selectedPlanIds.length > 1 && (
                <p className="renew-state-sub">
                  This multi-plan monthly payment is one-time. Renew manually
                  when the period ends.
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            onClick={handleRenew}
            disabled={pending || selectedPlanIds.length === 0}
          >
            {pending ? "Processing..." : `Pay ${naira(finalAmount)} & renew`}
          </button>
          <p
            style={{
              fontSize: 11.5,
              color: "var(--text-3)",
              textAlign: "center",
              marginTop: 10,
            }}
          >
            🔒 Secured by Paystack · invoice emailed on payment
          </p>
          {transfer ? (
            <div style={{ marginTop: 16 }}>
              <BankTransferCard transfer={transfer} />
            </div>
          ) : transferAvailable ? (
            <button
              type="button"
              className="btn btn-ghost btn-block"
              style={{ marginTop: 12 }}
              onClick={() => void handleRequestInvoice()}
              disabled={pending || selectedPlanIds.length === 0}
            >
              Get an invoice to pay by transfer
            </button>
          ) : null}
        </div>
      </div>
    </>
  );
}
