"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Link2,
  Star,
  Tag,
  Zap,
  CreditCard,
  Receipt,
  Calendar,
} from "lucide-react";
import { CUSTOM_EMAIL } from "@/constants";
import type { ApiPlan, ApiTrack } from "./HomeContent";
import { WhatsAppChatModal, type ChatContext } from "./WhatsAppChatModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePaystackPayment } from "react-paystack";
import { env } from "@/lib/env";
import { cn, formatMoneyInput } from "@/lib/utils";
import { NairaIcon } from "@/components/NairaIcon";
import { useAuth } from "@/store/useAuth";
import { postData } from "@/lib/api";
import { Loader } from "@/components/Loader";
import { IconEye, IconEyeClosed } from "@tabler/icons-react";
import { toast } from "sonner";

// ─── Constants ────────────────────────────────────────────────────────────────

type BillingCycle = "monthly" | "quarterly" | "annually";

const BILLING_OPTIONS: {
  value: BillingCycle;
  label: string;
  badge?: string;
}[] = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly", badge: "5% off" },
  { value: "annually", label: "Annually", badge: "10% off" },
];

const BILLING_MULTIPLIERS: Record<BillingCycle, number> = {
  monthly: 1,
  quarterly: 3,
  annually: 12,
};

const BILLING_DISCOUNTS: Record<BillingCycle, number> = {
  monthly: 0,
  quarterly: 0.05,
  annually: 0.1,
};

const generateRef = () =>
  `ZDT_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
const TRACK_ACCENTS = ["text-primary", "text-primary", "text-primary"];

// ─── Types ────────────────────────────────────────────────────────────────────
interface SelectedRow {
  planId: string;
  planName: string;
  trackTitle: string;
  price: number;
}
interface SuccessInfo {
  name: string;
  email: string;
  reference: string;
  planNames: string;
  total: number;
  date: string;
  isAuthenticated: boolean;
}

// ─── TrackBadge ───────────────────────────────────────────────────────────────
const TrackBadge = ({
  label,
  colorClass,
}: {
  label: string;
  colorClass: string;
}) => (
  <span
    className={`inline-flex items-center rounded-full px-4 py-1 text-[11px] font-semibold tracking-widest uppercase ${colorClass}`}
  >
    {label}
  </span>
);

// ─── PlanCard (main pricing display) ─────────────────────────────────────────
const PlanCard = ({
  plan,
  accentColor,
  onGetStarted,
  onChat,
}: {
  plan: ApiPlan;
  accentColor: string;
  onGetStarted: (plan: ApiPlan) => void;
  onChat: (plan: ApiPlan) => void;
}) => (
  <div
    className={`relative flex flex-col rounded-2xl p-8 transition-all duration-300 ${
      plan.isCustom
        ? "border-2 border-primary/20 bg-primary/10"
        : plan.highlight
          ? "border-2 border-primary bg-white shadow-2xl shadow-primary/10 scale-[1.02] z-10"
          : "border border-slate-200 bg-white hover:border-slate-300 hover:shadow-lg"
    }`}
  >
    {plan.highlight && !plan.isCustom && (
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-white shadow-lg">
          <Star className="h-3 w-3 fill-white" /> Most Popular
        </span>
      </div>
    )}
    {plan.isCustom && (
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-white shadow-lg">
          Custom Engagement
        </span>
      </div>
    )}
    <h3 className="text-base font-black tracking-wide text-slate-900 mb-1">
      {plan.name}
    </h3>
    {plan.isCustom ? (
      <div className="mb-1">
        <span className="text-2xl font-extrabold text-primary">
          Custom Pricing
        </span>
        <p className="text-xs text-slate-500 font-medium mt-1">
          Scoped per engagement
        </p>
      </div>
    ) : (
      <div className="mb-1">
        <span className={`text-3xl font-extrabold ${accentColor}`}>
          ₦{plan.price.toLocaleString()}
        </span>
        <span className="text-sm text-slate-500 font-medium"> /month</span>
      </div>
    )}
    {!plan.isCustom && plan.setupFee != null && (
      <p className={`text-xs font-semibold mb-1 ${accentColor}`}>
        Setup fee: ₦{plan.setupFee.toLocaleString()} (one-time)
      </p>
    )}
    <p className="text-xs text-slate-500 mb-5 leading-relaxed">
      {plan.forLabel}
    </p>
    <div className="border-t border-slate-100 mb-4" />
    <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-3">
      What&apos;s included:
    </p>
    <ul className="space-y-2.5 mb-6 grow">
      {plan.features.map((f, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm">
          <Check
            className={`h-4 w-4 shrink-0 mt-0.5 ${
              plan.isCustom
                ? "text-primary"
                : plan.highlight
                  ? accentColor
                  : "text-primary"
            }`}
          />
          <span
            className={
              i === 0 && f.includes("Everything")
                ? `font-semibold ${accentColor}`
                : "text-slate-600"
            }
          >
            {f}
          </span>
        </li>
      ))}
    </ul>
    {plan.responseTime && (
      <p
        className={`text-xs font-medium mb-4 px-3 py-2 rounded-lg ${
          plan.isCustom
            ? "bg-primary/50 text-primary/70"
            : plan.highlight
              ? "bg-rose-50 text-primary"
              : "bg-slate-50 text-slate-500"
        }`}
      >
        {plan.responseTime}
      </p>
    )}
    <div className="grid gap-2">
      {plan.isCustom ? (
        <Button asChild>
          <a href={`mailto:${CUSTOM_EMAIL}`}>Request Custom Proposal</a>
        </Button>
      ) : (
        <Button
          variant={plan.highlight ? "default" : "black"}
          onClick={() => onGetStarted(plan)}
          className="w-full"
        >
          Get Started
          {plan.highlight && (
            <span className="text-[#ff6b6b] ml-1 font-black">↗</span>
          )}
        </Button>
      )}
      <Button
        onClick={() => onChat(plan)}
        variant="outline"
        className="w-full dark:text-black"
      >
        Chat with Us First
      </Button>
    </div>
  </div>
);

// ─── TrackSection ─────────────────────────────────────────────────────────────
const TrackSection = ({
  track,
  accentColor,
  onGetStarted,
  onChat,
}: {
  track: ApiTrack;
  accentColor: string;
  onGetStarted: (track: ApiTrack, plan: ApiPlan) => void;
  onChat: (track: ApiTrack, plan: ApiPlan) => void;
}) => (
  <section className="py-20">
    <div className="container">
      <div className="text-center mb-14">
        <TrackBadge label={track.label} colorClass={track.color} />
        <h2 className="mt-4 text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
          {track.title}
        </h2>
        <p className="mt-3 text-slate-500 max-w-2xl mx-auto text-sm leading-relaxed">
          {track.subtitle}
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
        {track.plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            accentColor={accentColor}
            onGetStarted={(p) => onGetStarted(track, p)}
            onChat={(p) => onChat(track, p)}
          />
        ))}
      </div>
    </div>
  </section>
);

// ─── BundleSection ────────────────────────────────────────────────────────────

interface ApiBundlePlan {
  id: string;
  name: string;
  price: number;
  isCustom: boolean;
  paystackMonthlyId?: string | null;
  highlight: boolean;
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
  groupDesc: string | null;
  layout: string;
  plans: BundlePlanItem[];
  bundlePrice: number;
  highlight: boolean;
  order: number;
}

interface BundleGroup {
  groupLabel: string;
  groupTitle: string;
  groupDesc: string | null;
  layout: string;
  // For table layout: ordered unique track titles derived from the first bundle
  trackTitles: string[];
  bundles: ApiBundle[];
}

// ── Table layout ────────────────────────────────────────────────────────────
const BundleTableGroup = ({
  group,
  onSelect,
}: {
  group: BundleGroup;
  onSelect: (bundle: ApiBundle) => void;
}) => (
  <div className="rounded-2xl overflow-x-auto border border-slate-200 shadow-sm">
    <table className="w-full text-sm min-w-[640px]">
      <thead>
        <tr className="bg-slate-50 border-b border-slate-200">
          <th className="py-3 px-5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Bundle
          </th>
          {group.trackTitles.map((t) => (
            <th
              key={t}
              className="py-3 px-5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide"
            >
              {t}
            </th>
          ))}
          <th className="py-3 px-5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Regular Total
          </th>
          <th className="py-3 px-5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Bundle Price
          </th>
          <th className="py-3 px-5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Annual Saving
          </th>
          <th className="py-3 px-4 w-36" />
        </tr>
      </thead>
      <tbody>
        {group.bundles.map((b) => {
          const regularTotal = b.plans.reduce((s, bp) => s + bp.plan.price, 0);
          const annualSaving = Math.round((regularTotal - b.bundlePrice) * 12);
          // Map plans by track title for column alignment
          const byTrack = new Map(
            b.plans.map((bp) => [bp.plan.track.title, bp.plan]),
          );
          return (
            <tr
              key={b.id}
              className={cn(
                "border-t border-slate-100 transition-colors",
                b.highlight ? "bg-rose-50" : "bg-white hover:bg-slate-50",
              )}
            >
              <td className="py-5 px-5">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  {b.name}
                  {b.highlight && (
                    <span className="rounded-full bg-primary text-white text-[10px] font-bold px-2.5 py-0.5 shrink-0">
                      Most Popular
                    </span>
                  )}
                </div>
                {b.description && (
                  <p className="text-xs text-slate-400 mt-0.5">{b.description}</p>
                )}
              </td>
              {group.trackTitles.map((title) => {
                const p = byTrack.get(title);
                return (
                  <td key={title} className="py-5 px-5 text-slate-500">
                    {p ? (
                      <>
                        {p.name}{" "}
                        <span className="text-primary font-medium">
                          ₦{(p.price / 1000).toFixed(0)}k
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                );
              })}
              <td className="py-5 px-5 text-slate-400 line-through">
                ₦{regularTotal.toLocaleString()}/mo
              </td>
              <td className="py-5 px-5 font-black text-slate-900 text-base">
                ₦{b.bundlePrice.toLocaleString()}/mo
              </td>
              <td className="py-5 px-5">
                <span className="inline-block rounded-full bg-green-50 border border-green-200 text-green-700 text-xs font-bold px-3 py-1">
                  Save ₦{annualSaving.toLocaleString()}/yr
                </span>
              </td>
              <td className="py-5 px-4">
                <button
                  onClick={() => onSelect(b)}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-[#6b0000] transition-colors whitespace-nowrap"
                >
                  <Check className="h-3 w-3" /> Get Bundle
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

// ── Card layout ─────────────────────────────────────────────────────────────
const BundleCardGroup = ({
  group,
  onSelect,
}: {
  group: BundleGroup;
  onSelect: (bundle: ApiBundle) => void;
}) => (
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
    {group.bundles.map((b) => {
      const regularTotal = b.plans.reduce((s, bp) => s + bp.plan.price, 0);
      const annualSaving = Math.round((regularTotal - b.bundlePrice) * 12);
      return (
        <div
          key={b.id}
          className={cn(
            "relative flex flex-col rounded-2xl border p-6 transition-all",
            b.highlight
              ? "border-primary shadow-lg shadow-primary/10 bg-white ring-2 ring-primary/20"
              : "border-slate-200 bg-white hover:border-primary/40 hover:shadow-md",
          )}
        >
          {b.highlight && (
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-[11px] font-black text-white uppercase tracking-wider whitespace-nowrap">
              Most Popular
            </span>
          )}

          <div className="mb-4">
            <p className="font-black text-lg text-slate-900">{b.name}</p>
            {b.description && (
              <p className="text-sm text-slate-400 mt-0.5">{b.description}</p>
            )}
          </div>

          {/* Plan chips */}
          <div className="flex flex-wrap gap-1.5 mb-5">
            {b.plans.map((bp) => (
              <span
                key={bp.plan.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary/60 shrink-0" />
                {bp.plan.name}
                <span className="text-primary font-bold">
                  ₦{(bp.plan.price / 1000).toFixed(0)}k
                </span>
              </span>
            ))}
          </div>

          <div className="mt-auto space-y-2 border-t border-slate-100 pt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-400 line-through">
                ₦{regularTotal.toLocaleString()}/mo
              </span>
              <span className="rounded-full bg-green-50 border border-green-200 text-green-700 text-[11px] font-bold px-2.5 py-0.5">
                Save ₦{annualSaving.toLocaleString()}/yr
              </span>
            </div>
            <p className="text-3xl font-black text-slate-900">
              ₦{b.bundlePrice.toLocaleString()}
              <span className="text-base font-normal text-slate-400">/mo</span>
            </p>
            <button
              onClick={() => onSelect(b)}
              className={cn(
                "w-full mt-2 rounded-xl py-3 text-sm font-bold transition-all",
                b.highlight
                  ? "bg-primary text-white hover:bg-[#6b0000] shadow-lg shadow-primary/20"
                  : "border-2 border-primary text-primary hover:bg-primary hover:text-white",
              )}
            >
              Get this Bundle →
            </button>
          </div>
        </div>
      );
    })}
  </div>
);

// ── BundleSection (main) ────────────────────────────────────────────────────
const BundleSection = ({
  onChat,
  onSelectBundle,
}: {
  onChat: () => void;
  onSelectBundle: (bundle: ApiBundle) => void;
}) => {
  const [groups, setGroups] = useState<BundleGroup[]>([]);

  useEffect(() => {
    import("@/lib/api").then(({ default: api }) => {
      api
        .get("/bundles")
        .then((res) => {
          const bundles: ApiBundle[] = res.data;
          const map = new Map<string, BundleGroup>();
          for (const b of bundles) {
            if (!map.has(b.groupTitle)) {
              // Derive ordered track titles from the first bundle's plans
              const trackTitles = b.plans.map((bp) => bp.plan.track.title);
              map.set(b.groupTitle, {
                groupLabel: b.groupLabel,
                groupTitle: b.groupTitle,
                groupDesc: b.groupDesc,
                layout: b.layout ?? "table",
                trackTitles,
                bundles: [],
              });
            }
            map.get(b.groupTitle)!.bundles.push(b);
          }
          setGroups(Array.from(map.values()));
        })
        .catch(() => {});
    });
  }, []);

  if (!groups.length) return null;

  return (
    <>
      {groups.map((group) => (
        <section key={group.groupTitle} className="py-20 bg-white">
          <div className="container">
            {/* Section header */}
            <div className="mb-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 border border-rose-200 text-rose-700 px-4 py-1 text-[11px] font-bold tracking-widest uppercase">
                <Link2 className="h-3 w-3" /> {group.groupLabel}
              </span>
              <h2 className="mt-4 text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                {group.groupTitle}
              </h2>
              {group.groupDesc && (
                <p className="mt-2 text-slate-500 max-w-2xl text-sm leading-relaxed">
                  {group.groupDesc}
                </p>
              )}
            </div>

            {group.layout === "card" ? (
              <BundleCardGroup group={group} onSelect={onSelectBundle} />
            ) : (
              <BundleTableGroup group={group} onSelect={onSelectBundle} />
            )}
          </div>
        </section>
      ))}
      <div className="bg-white pb-16">
        <div className="container flex flex-col items-center gap-6">
          <div className="flex items-start gap-3 border-l-4 border-primary pl-4 py-1 max-w-2xl">
            <p className="text-sm text-slate-600">
              <span className="font-bold text-slate-900">
                Existing ZDT clients
              </span>{" "}
              who bundle within 30 days of receiving a proposal get one month
              free.
            </p>
          </div>
          <button
            onClick={onChat}
            className="inline-flex items-center gap-2 bg-primary text-white font-bold px-8 py-4 rounded-full shadow-xl shadow-primary/20 hover:bg-[#6b0000] transition-all duration-200 text-sm"
          >
            <Link2 className="h-4 w-4" />
            Request a Bundle Proposal
          </button>
        </div>
      </div>
    </>
  );
};

// ─── Mini Plan Card (inside the builder sheet) ────────────────────────────────
const MiniPlanCard = ({
  plan,
  isSelected,
  onToggle,
}: {
  plan: ApiPlan;
  isSelected: boolean;
  onToggle: () => void;
}) => {
  if (plan.isCustom) {
    return (
      <a
        href={`mailto:${CUSTOM_EMAIL}`}
        className="relative flex flex-col rounded-xl border border-primary/20 bg-primary/10 p-3 text-left transition-all duration-200 w-full hover:bg-primary/20"
      >
        <span className="text-[8px] font-bold text-primary mb-0.5 uppercase tracking-wide">
          Custom
        </span>
        <span className="font-bold text-sm leading-tight text-slate-900">
          {plan.name}
        </span>
        <span className="text-primary font-bold text-xs mt-1">
          Request Proposal
        </span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "relative flex flex-col rounded-xl border p-3 text-left dark:text-black transition-all duration-200 w-full",
        isSelected
          ? "border-primary bg-primary/5 dark:text-white shadow-sm"
          : "border-slate-200 hover:border-primary/40 hover:bg-slate-50/80 bg-white dark:bg-gray-200",
      )}
    >
      {plan.highlight && (
        <span className="text-[8px] font-bold text-primary mb-0.5 uppercase tracking-wide">
          ★ Popular
        </span>
      )}
      <span className="font-bold text-sm leading-tight pr-5">{plan.name}</span>
      <span className="text-primary font-bold text-sm mt-1">
        <NairaIcon />
        {plan.price.toLocaleString()}
        <span className="text-slate-400 font-normal text-xs">/mo</span>
      </span>
      {isSelected && (
        <div className="absolute top-2 right-2 bg-primary rounded-full p-0.5">
          <Check className="size-3 text-white" />
        </div>
      )}
    </button>
  );
};

// ─── Plan Builder Sheet ───────────────────────────────────────────────────────
const PlanBuilderSheet = ({
  open,
  onClose,
  tracks,
  selectedPlansByTrack,
  onTogglePlan,
  selectedRows,
  activeBundle,
  bundleDiscountAmount,
  billingDiscountAmount,
  finalAmount,
  billingCycle,
  onBillingCycleChange,
  onCheckout,
}: {
  open: boolean;
  onClose: () => void;
  tracks: ApiTrack[];
  selectedPlansByTrack: Record<string, ApiPlan>;
  onTogglePlan: (trackId: string, plan: ApiPlan) => void;
  selectedRows: SelectedRow[];
  activeBundle: ApiBundle | null;
  bundleDiscountAmount: number;
  billingDiscountAmount: number;
  subtotal: number;
  finalAmount: number;
  billingCycle: BillingCycle;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  onCheckout: () => void;
}) => (
  <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
    <SheetContent side="right" className="flex flex-col sm:max-w-130 p-0 gap-0">
      {/* Header */}
      <SheetHeader className="flex-none px-6 pt-6 pb-4 border-b">
        <SheetTitle className="text-xl font-bold">
          Build Your Package
        </SheetTitle>
        <p className="text-sm text-muted-foreground">
          Pick one plan per track and choose your billing cycle.
        </p>
        {/* Billing cycle selector */}
        <div className="flex mt-2">
          <div className="inline-flex bg-slate-100 rounded-xl p-1 gap-1">
            {BILLING_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onBillingCycleChange(opt.value)}
                className={cn(
                  "relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  billingCycle === opt.value
                    ? "bg-white shadow-sm text-primary"
                    : "text-slate-500 hover:text-slate-800",
                )}
              >
                {opt.label}
                {opt.badge && (
                  <span
                    className={cn(
                      "ml-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full",
                      billingCycle === opt.value
                        ? "bg-amber-100 text-amber-700"
                        : "bg-slate-200 text-slate-500",
                    )}
                  >
                    {opt.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </SheetHeader>

      {/* Scrollable track list */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-8">
        {tracks.map((track) => {
          const selected = selectedPlansByTrack[track.id];
          return (
            <div key={track.id}>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Badge
                  className={cn(
                    track.color,
                    "text-[10px] shrink-0 border-none",
                  )}
                >
                  {track.label}
                </Badge>
                {selected && (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="size-3.5" />
                    {selected.name} selected
                  </span>
                )}
              </div>
              <p className="font-semibold text-sm mb-3">{track.title}</p>
              <div className="grid grid-cols-3 gap-1">
                {track.plans.map((plan) => (
                  <MiniPlanCard
                    key={plan.id}
                    plan={plan}
                    isSelected={selected?.id === plan.id}
                    onToggle={() => onTogglePlan(track.id, plan)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sticky pricing footer */}
      <div className="flex-none border-t bg-white dark:bg-gray-900 px-6 pt-4 pb-6 space-y-3">
        {selectedRows.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-1">
            Select a plan above to get started
          </p>
        ) : (
          <div className="space-y-1.5">
            {/* Active bundle badge */}
            {activeBundle && (
              <div className="flex items-center gap-1.5 text-primary text-xs font-bold uppercase tracking-wide mb-2">
                <Zap className="size-3 fill-primary" />
                {activeBundle.name} active
              </div>
            )}
            {/* Per-plan rows */}
            {selectedRows.map((row) => (
              <div
                key={row.planId}
                className="flex items-baseline justify-between text-sm"
              >
                <div>
                  <span className="font-medium">{row.planName}</span>
                  <span className="text-muted-foreground text-xs ml-1.5">
                    {row.trackTitle}
                  </span>
                </div>
                <span
                  className={
                    activeBundle ? "text-slate-400 line-through text-xs" : "font-medium"
                  }
                >
                  ₦{row.price.toLocaleString()}/mo
                </span>
              </div>
            ))}
            {/* Bundle discount line */}
            {bundleDiscountAmount > 0 && (
              <div className="flex justify-between text-sm text-primary font-semibold">
                <span className="flex items-center gap-1">
                  <Tag className="size-3.5" /> Bundle discount
                </span>
                <span>−₦{bundleDiscountAmount.toLocaleString()}</span>
              </div>
            )}
            {/* Billing cycle discount line */}
            {billingDiscountAmount > 0 && (
              <div className="flex justify-between text-sm text-emerald-600 font-semibold">
                <span className="flex items-center gap-1">
                  <Tag className="size-3.5" />{" "}
                  {BILLING_OPTIONS.find((o) => o.value === billingCycle)?.label}{" "}
                  discount
                </span>
                <span>−₦{billingDiscountAmount.toLocaleString()}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between font-bold text-base">
              <span className="text-sm">
                {billingCycle === "monthly"
                  ? "Monthly Total"
                  : billingCycle === "quarterly"
                    ? "Quarterly Total"
                    : "Annual Total"}
              </span>
              <span>₦{finalAmount.toLocaleString()}</span>
            </div>
            {(bundleDiscountAmount > 0 || billingDiscountAmount > 0) && (
              <p className="text-xs text-emerald-600 font-medium">
                You save ₦{(bundleDiscountAmount + billingDiscountAmount).toLocaleString()}
                {billingCycle !== "monthly"
                  ? ` per ${billingCycle === "quarterly" ? "quarter" : "year"}`
                  : "/mo vs. regular pricing"}
              </p>
            )}
          </div>
        )}

        <Button
          className="w-full"
          disabled={selectedRows.length === 0}
          onClick={onCheckout}
        >
          {selectedRows.length === 0
            ? "Select a plan to continue"
            : `Proceed to Checkout — ₦${finalAmount.toLocaleString()} →`}
        </Button>

        {billingCycle === "monthly" && selectedRows.length > 0 && (
          <p className="text-xs text-center text-slate-400">
            Recurring monthly subscription · Cancel anytime
          </p>
        )}
        {billingCycle !== "monthly" && selectedRows.length > 0 && (
          <p className="text-xs text-center text-muted-foreground">
            One-time {billingCycle === "quarterly" ? "3-month" : "annual"}{" "}
            payment · No auto-renewal
          </p>
        )}
      </div>
    </SheetContent>
  </Sheet>
);

// ─── Checkout Dialog ──────────────────────────────────────────────────────────
const CheckoutDialog = ({
  open,
  onClose,
  selectedRows,
  discountAmount,
  finalAmount,
  billingCycle,
  singlePlanPaystackId,
  onPaymentSuccess,
  onSaveAndRegister,
}: {
  open: boolean;
  onClose: () => void;
  selectedRows: SelectedRow[];
  subtotal: number;
  discountAmount: number;
  finalAmount: number;
  billingCycle: BillingCycle;
  singlePlanPaystackId?: string | null;
  onPaymentSuccess: (data: SuccessInfo) => void;
  onSaveAndRegister?: () => void;
}) => {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [paystackRef, setPaystackRef] = useState(generateRef);
  // When true the Dialog (and its overlay) is mounted; set to false just before
  // opening Paystack so the overlay doesn't block the payment iframe.
  const [dialogVisible, setDialogVisible] = useState(true);

  // Re-show dialog whenever checkout is (re-)opened
  useEffect(() => {
    if (open) setDialogVisible(true);
  }, [open]);

  // Inline login state (shown when not authenticated)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const isLoggedIn = !!user;
  const needsOnboarding = isLoggedIn && user?.onboardingCompleted === false;

  const handleCompleteSetup = () => {
    onSaveAndRegister?.();
    toast.info("Your plan selection has been saved. Complete your setup to proceed to payment.", {
      duration: 5000,
    });
    onClose();
    router.push("/onboarding");
  };

  // Pre-fill name & email whenever the user changes (login or initial load)
  useEffect(() => {
    if (user) {
      setName(`${user.firstName} ${user.lastName}`.trim());
      setEmail(user.email);
    }
  }, [user]);

  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = await postData<{ user: any }>("/auth/login", {
        email: loginEmail,
        password: loginPassword,
      });
      setUser(data.user);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ??
        "Invalid credentials. Please try again.";
      setLoginError(Array.isArray(message) ? message[0] : message);
    } finally {
      setLoginLoading(false);
    }
  };

  const config = {
    reference: paystackRef,
    email,
    amount: finalAmount * 100,
    publicKey: env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    currency: "NGN",
    ...(singlePlanPaystackId && billingCycle === "monthly"
      ? { plan: singlePlanPaystackId }
      : {}),
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initializePayment = usePaystackPayment(config as any);

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    setLoading(true);
    // Hide the Dialog overlay so the Paystack iframe is fully interactive
    setDialogVisible(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (initializePayment as any)({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onSuccess: async (response: any) => {
        const reference = response?.reference ?? paystackRef;
        // Verify with our backend — saves the transaction and activates subscription
        try {
          await postData("/payment/verify", {
            reference,
            selectedPlans: selectedRows.map((r) => r.planId),
            amount: finalAmount,
            discountAmount,
            billingCycle,
          });
        } catch (err: any) {
          const msg =
            err?.response?.data?.message ??
            "Payment went through but verification failed. Please contact support.";
          toast.error(Array.isArray(msg) ? msg[0] : msg);
        }
        setLoading(false);
        onPaymentSuccess({
          name,
          email,
          reference,
          planNames: selectedRows.map((r) => r.planName).join(" + "),
          total: finalAmount,
          isAuthenticated: isLoggedIn,
          date: new Date().toLocaleDateString("en-NG", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }),
        });
      },
      onClose: () => {
        // User cancelled — bring the checkout dialog back
        setLoading(false);
        setDialogVisible(true);
        setPaystackRef(generateRef());
      },
    });
  };

  return (
    <Dialog
      open={open && dialogVisible}
      onOpenChange={(o) => {
        if (!o && !loading) onClose();
      }}
    >
      <DialogContent className="max-w-lg max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Complete Your Order</DialogTitle>
          <DialogDescription>
            {needsOnboarding
              ? "One last step before payment."
              : isLoggedIn
                ? "Review your selection and proceed to payment."
                : "Sign in to your Staxis account to continue."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {/* Order summary */}
        <div className="rounded-xl border border-slate-100 bg-slate-50 dark:bg-gray-900 px-4 py-3 space-y-1.5 text-sm">
          {selectedRows.map((row) => (
            <div
              key={row.planId}
              className="flex justify-between text-muted-foreground"
            >
              <span>
                {row.planName}{" "}
                <span className="text-slate-400 text-xs">
                  ({row.trackTitle})
                </span>
              </span>
              <span className="font-medium text-black dark:text-white">
                ₦{formatMoneyInput(row.price)}
              </span>
            </div>
          ))}
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span className="flex items-center gap-1">
                <Tag className="size-3" />{" "}
                {billingCycle === "quarterly" ? "Quarterly" : "Annual"} discount
                ({billingCycle === "quarterly" ? "5%" : "10%"})
              </span>
              <span>−₦{discountAmount.toLocaleString()}</span>
            </div>
          )}
          <Separator className="my-1" />
          <div className="flex justify-between font-bold text-base">
            <span>
              {billingCycle === "monthly"
                ? "Monthly Total"
                : billingCycle === "quarterly"
                  ? "Quarterly Total"
                  : "Annual Total"}
            </span>
            <span>₦{finalAmount.toLocaleString()}</span>
          </div>
        </div>

        {/* ── Auth gate: not logged in ─────────────────────────────────────── */}
        {!isLoggedIn ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-100 dark:bg-gray-800" />
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                Sign in to continue
              </span>
              <div className="h-px flex-1 bg-slate-100" />
            </div>

            <form onSubmit={handleInlineLogin} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="il-email">Email</Label>
                <Input
                  id="il-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="il-password">Password</Label>
                <div className="relative">
                  <Input
                    id="il-password"
                    type={showPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="pe-9"
                    autoComplete="current-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute top-1/2 -translate-y-1/2 end-1 text-muted-foreground/80"
                    onClick={() => setShowPassword((p) => !p)}
                  >
                    {showPassword ? (
                      <IconEyeClosed className="size-4" />
                    ) : (
                      <IconEye className="size-4" />
                    )}
                  </Button>
                </div>
              </div>
              {loginError && (
                <p className="text-xs text-rose-600 font-medium">
                  {loginError}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={loginLoading}>
                {loginLoading ? <Loader text="Signing in…" /> : "Sign in"}
              </Button>
            </form>

            <p className="text-xs text-center text-slate-500">
              No account yet?{" "}
              <a
                href="/auth?tab=register"
                className="text-primary font-semibold hover:underline"
                onClick={onSaveAndRegister}
              >
                Create one
              </a>{" "}
              · it&apos;s free to register.
            </p>
          </div>
        ) : needsOnboarding ? (
          /* ── Onboarding gate ─────────────────────────────────────────────── */
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 px-4 py-4 space-y-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900">
                  <Zap className="size-4 text-amber-600 dark:text-amber-400" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                    Complete your account setup first
                  </p>
                  <p className="mt-1 text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                    We need a few details about you and your business before you
                    can proceed to payment. It only takes about 2 minutes — your
                    selected plan{selectedRows.length > 1 ? "s" : ""} will be
                    waiting for you when you&apos;re done.
                  </p>
                </div>
              </div>
              <div className="pl-11 space-y-1">
                {selectedRows.map((row) => (
                  <div key={row.planId} className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-300 font-medium">
                    <CheckCircle2 className="size-3 shrink-0 text-amber-500" />
                    {row.planName}
                    <span className="text-amber-500 font-normal">· {row.trackTitle}</span>
                  </div>
                ))}
              </div>
            </div>
            <Button
              className="w-full"
              size="lg"
              onClick={handleCompleteSetup}
            >
              Complete Setup &amp; Return to Checkout
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Your selection will be saved and pre-filled when you reach the
              plan step.
            </p>
          </div>
        ) : (
          /* ── Logged-in checkout ───────────────────────────────────────────── */
          <form onSubmit={handlePay} className="space-y-4">
            {/* "Signed in as" badge */}
            <div className="flex items-center gap-2.5 rounded-lg bg-emerald-50 border border-emerald-100 px-3 py-2.5">
              <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
              <p className="text-xs text-emerald-800 leading-snug">
                Signed in as{" "}
                <strong>
                  {user.firstName} {user.lastName}
                </strong>{" "}
                <span className="text-emerald-600">({user.email})</span>
              </p>
            </div>

            <p className="text-xs text-slate-500 dark:text-muted-foreground bg-slate-50 dark:bg-gray-800 rounded-lg px-3 py-2.5 leading-relaxed">
              {billingCycle === "monthly"
                ? "Recurring monthly subscription via Paystack. You may cancel anytime from your dashboard."
                : billingCycle === "quarterly"
                  ? "One-time 3-month payment. Renew manually when your period ends."
                  : "One-time annual payment. Renew manually when your period ends."}
            </p>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={loading || !email}
            >
              {loading
                ? "Opening payment…"
                : `Pay ₦${finalAmount.toLocaleString()} with Paystack`}
            </Button>
          </form>
        )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ─── Success Dialog ───────────────────────────────────────────────────────────
const SuccessDialog = ({
  open,
  onClose,
  data,
}: {
  open: boolean;
  onClose: () => void;
  data: SuccessInfo | null;
}) => {
  if (!data) return null;

  const rows = [
    {
      icon: <CreditCard className="size-4 text-slate-400 shrink-0" />,
      label: "Plan(s)",
      value: data.planNames,
      mono: false,
    },
    {
      icon: <Receipt className="size-4 text-slate-400 shrink-0" />,
      label: "Reference",
      value: data.reference,
      mono: true,
    },
    {
      icon: <Calendar className="size-4 text-slate-400 shrink-0" />,
      label: "Date",
      value: data.date,
      mono: false,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      {/* Success icon */}
      <DialogContent className="max-w-lg max-h-[90vh] flex flex-col">
        <DialogHeader className="flex flex-col items-center text-center pt-4 pb-2">
          <div className="size-20 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
            <CheckCircle2
              className="size-10 text-emerald-500"
              strokeWidth={1.5}
            />
          </div>
          <DialogTitle>Payment Successful!</DialogTitle>
          <DialogDescription>
            Welcome, {data.name.split(" ")[0]}! Your Staxis journey starts now.
          </DialogDescription>
        </DialogHeader>

        <Separator />

        {/* Details */}
        <div className="py-2 overflow-y-auto flex-1 space-y-2">
          <div className="rounded-md border border-slate-100 dark:border-slate-900 bg-slate-50 dark:bg-gray-800 p-4 space-y-3 text-xs">
            {rows.map(({ icon, label, value, mono }) => (
              <div
                key={label}
                className="flex items-start justify-between gap-4"
              >
                <div className="flex items-center gap-2 text-muted-foreground">
                  {icon}
                  {label}
                </div>
                <span
                  className={cn(
                    "text-slate-800 dark:text-white font-medium text-right",
                    mono && "text-xs break-all",
                  )}
                >
                  {value}
                </span>
              </div>
            ))}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2 text-slate-500">
                <CreditCard className="size-4 text-slate-400 shrink-0" />
                Total Paid
              </div>
              <span className="text-slate-900 dark:text-white font-black text-right">
                ₦{data.total.toLocaleString()}
                <span className="font-normal text-slate-400">/mo</span>
              </span>
            </div>
          </div>
          <div className="rounded-md bg-primary/5 dark:bg-primary/20 border border-primary/10 px-4 py-3 text-sm text-muted-foreground dark:text-white leading-relaxed">
            Next step:{" "}
            {data.isAuthenticated
              ? "Head to your dashboard to view your active subscription and services."
              : "Create your Staxis account to access your dashboard and activate your subscription."}
          </div>

          <div className="grid gap-2">
            <Button className="w-full" asChild>
              {data.isAuthenticated ? (
                <a href="/dashboard">Go to Dashboard →</a>
              ) : (
                <a href="/register">Create Your Account →</a>
              )}
            </Button>
            <Button variant="secondary" onClick={onClose} className="w-full">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ─── Main Export ──────────────────────────────────────────────────────────────
export const MultiTrackPricing = ({ tracks }: { tracks: ApiTrack[] }) => {
  const { user } = useAuth();
  const [builderOpen, setBuilderOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlansByTrack, setSelectedPlansByTrack] = useState<
    Record<string, ApiPlan>
  >({});
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [successData, setSuccessData] = useState<SuccessInfo | null>(null);
  const [chatContext, setChatContext] = useState<ChatContext | null>(null);
  // Tracks whether a bundle is active — its bundlePrice overrides the sum-of-plans subtotal
  const [activeBundle, setActiveBundle] = useState<ApiBundle | null>(null);

  // Restore pending checkout state after returning from registration
  useEffect(() => {
    const saved = localStorage.getItem("care_pending_checkout");
    if (!saved) return;
    try {
      const { selectedPlansByTrack: savedPlans, billingCycle: savedCycle } =
        JSON.parse(saved) as {
          selectedPlansByTrack: Record<string, ApiPlan>;
          billingCycle: BillingCycle;
        };
      setSelectedPlansByTrack(savedPlans);
      setBillingCycle(savedCycle);
      setCheckoutOpen(true);
    } catch {
      // malformed — ignore
    } finally {
      localStorage.removeItem("care_pending_checkout");
    }
  }, []);

  const handleChat = (track: ApiTrack, plan: ApiPlan) => {
    setChatContext({
      planName: plan.name,
      trackName: track.title,
      trackColor: track.color,
      isBundle: false,
    });
  };

  const handleBundleChat = () => {
    setChatContext({
      planName: null,
      trackName: null,
      trackColor: null,
      isBundle: true,
    });
  };

  // Pre-select all plans from a bundle — also locks in the bundle price
  const handleSelectBundle = (bundle: ApiBundle) => {
    const selections: Record<string, ApiPlan> = {};
    for (const { plan: bundlePlan } of bundle.plans) {
      const track = tracks.find((t) => t.id === bundlePlan.track.id);
      const fullPlan = track?.plans.find((p) => p.id === bundlePlan.id);
      if (track && fullPlan) {
        selections[track.id] = fullPlan;
      }
    }
    setSelectedPlansByTrack(selections);
    setActiveBundle(bundle);
    setBuilderOpen(true);
  };

  const togglePlan = (trackId: string, plan: ApiPlan) => {
    if (plan.isCustom) return;
    // Any manual change exits bundle pricing mode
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

  const handleGetStarted = (track: ApiTrack, plan: ApiPlan) => {
    if (plan.isCustom) {
      window.location.href = `mailto:${CUSTOM_EMAIL}`;
      return;
    }
    setActiveBundle(null);
    setSelectedPlansByTrack({ [track.id]: plan });
    setBuilderOpen(true);
  };

  // Derived pricing
  const selectedRows: SelectedRow[] = Object.entries(selectedPlansByTrack).map(
    ([trackId, plan]) => ({
      planId: plan.id,
      planName: plan.name,
      trackTitle: tracks.find((t) => t.id === trackId)?.title ?? "",
      price: plan.price,
    }),
  );

  const subtotal = selectedRows.reduce((s, r) => s + r.price, 0);
  const multiplier = BILLING_MULTIPLIERS[billingCycle];
  const discountRate = BILLING_DISCOUNTS[billingCycle];

  // When a bundle is active, the admin-set bundlePrice replaces the sum of plan prices
  const bundleDiscountAmount = activeBundle
    ? Math.max(0, subtotal - activeBundle.bundlePrice)
    : 0;
  const baseMonthlyPrice = activeBundle ? activeBundle.bundlePrice : subtotal;

  const periodTotal = baseMonthlyPrice * multiplier;
  const billingDiscountAmount = Math.round(periodTotal * discountRate);
  // Total discount shown = bundle savings (monthly) + billing cycle savings
  const discountAmount = bundleDiscountAmount + billingDiscountAmount;
  const finalAmount = periodTotal - billingDiscountAmount;

  // Paystack recurring only for single monthly plan (not bundles)
  const singlePlanPaystackId =
    !activeBundle && billingCycle === "monthly" && selectedRows.length === 1
      ? Object.values(selectedPlansByTrack)[0]?.paystackMonthlyId
      : undefined;

  if (tracks.length === 0) {
    return (
      <div
        id="pricing"
        className="py-20 flex items-center justify-center text-slate-400 text-sm"
      >
        Loading plans…
      </div>
    );
  }

  return (
    <>
      {/* ── Audit callout ──────────────────────────────────────────────────── */}
      <div id="pricing" className="bg-white border-t border-slate-100">
        <div className="container py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-primary/20 bg-primary/5 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
              </span>
              <div>
                <p className="font-semibold text-sm text-slate-900">
                  Not sure which plan fits your business?
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Take our free 5-minute audit and get a personalized
                  recommendation.
                </p>
              </div>
            </div>
            <Link
              href="/audit"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors whitespace-nowrap"
            >
              Take the Free Audit
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main pricing display ───────────────────────────────────────────── */}
      <div className="bg-white">
        {tracks.map((track, i) => (
          <React.Fragment key={track.id}>
            {i > 0 && <div className="border-t border-slate-100" />}
            <TrackSection
              track={track}
              accentColor={TRACK_ACCENTS[i] ?? "text-primary"}
              onGetStarted={handleGetStarted}
              onChat={handleChat}
            />
          </React.Fragment>
        ))}
        <div className="border-t border-slate-100" />
        <BundleSection onChat={handleBundleChat} onSelectBundle={handleSelectBundle} />
      </div>

      {/* ── Plan Builder Sheet ─────────────────────────────────────────────── */}
      <PlanBuilderSheet
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        tracks={tracks}
        selectedPlansByTrack={selectedPlansByTrack}
        onTogglePlan={togglePlan}
        selectedRows={selectedRows}
        activeBundle={activeBundle}
        bundleDiscountAmount={bundleDiscountAmount}
        billingDiscountAmount={billingDiscountAmount}
        subtotal={subtotal}
        finalAmount={finalAmount}
        billingCycle={billingCycle}
        onBillingCycleChange={setBillingCycle}
        onCheckout={() => {
          setBuilderOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* ── Checkout Dialog ────────────────────────────────────────────────── */}
      <CheckoutDialog
        open={checkoutOpen}
        onClose={() => {
          setCheckoutOpen(false);
          setBuilderOpen(true); // go back to builder on close/cancel
        }}
        selectedRows={selectedRows}
        subtotal={subtotal}
        discountAmount={discountAmount}
        finalAmount={finalAmount}
        billingCycle={billingCycle}
        singlePlanPaystackId={singlePlanPaystackId}
        onPaymentSuccess={(data) => {
          setCheckoutOpen(false);
          setBuilderOpen(false);
          setSuccessData(data);
        }}
        onSaveAndRegister={() => {
          localStorage.setItem(
            "care_pending_checkout",
            JSON.stringify({ selectedPlansByTrack, billingCycle }),
          );
        }}
      />

      {/* ── Success Dialog ─────────────────────────────────────────────────── */}
      <SuccessDialog
        open={successData !== null}
        onClose={() => {
          setSuccessData(null);
          setSelectedPlansByTrack({});
        }}
        data={successData}
      />

      {/* ── WhatsApp Chat Modal ────────────────────────────────────────────── */}
      <WhatsAppChatModal
        open={chatContext !== null}
        onClose={() => setChatContext(null)}
        context={chatContext}
        userName={
          user ? `${user.firstName} ${user.lastName}`.trim() : undefined
        }
      />
    </>
  );
};
