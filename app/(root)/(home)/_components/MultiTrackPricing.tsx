"use client";
import React, { useState } from "react";
import { Check, Link2, Star } from "lucide-react";
import { WHATSAPP_LINK } from "@/constants";
import { bundles, Plan, Track, tracks } from "@/constants/plans";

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

const PlanCard = ({
  plan,
  accentColor,
  onGetStarted,
  onChat,
}: {
  plan: Plan;
  accentColor: string;
  onGetStarted: (plan: Plan) => void;
  onChat: () => void;
}) => {
  const isData = plan.setupFee !== undefined;

  return (
    <div
      className={`relative flex flex-col rounded-2xl p-8 transition-all duration-300 ${
        plan.highlight
          ? "border-2 border-[#8b0000] bg-white shadow-2xl shadow-[#8b0000]/10 scale-[1.02] z-10"
          : "border border-slate-200 bg-white hover:border-slate-300 hover:shadow-lg"
      }`}
    >
      {/* Most Popular badge */}
      {plan.highlight && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8b0000] px-4 py-1.5 text-xs font-bold text-white shadow-lg">
            <Star className="h-3 w-3 fill-white" /> Most Popular
          </span>
        </div>
      )}

      {/* Plan name */}
      <h3 className="text-base font-black tracking-wide text-slate-900 mb-1">
        {plan.name}
      </h3>

      {/* Price */}
      <div className="mb-1">
        <span className={`text-3xl font-extrabold ${accentColor}`}>
          ₦{plan.price.toLocaleString()}
        </span>
        <span className="text-sm text-slate-500 font-medium"> /month</span>
      </div>

      {/* Setup fee */}
      {isData && plan.setupFee && (
        <p className={`text-xs font-semibold mb-1 ${accentColor}`}>
          Setup fee: ₦{plan.setupFee.toLocaleString()} (one-time)
        </p>
      )}

      {/* For label */}
      <p className="text-xs text-slate-500 mb-5 leading-relaxed">
        {plan.forLabel}
      </p>

      {/* Divider */}
      <div className="border-t border-slate-100 mb-4" />

      {/* What's included */}
      <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-3">
        What's included:
      </p>

      {/* Features */}
      <ul className="space-y-2.5 mb-6 flex-grow">
        {plan.features.map((f, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm">
            <Check
              className={`h-4 w-4 shrink-0 mt-0.5 ${
                plan.highlight ? accentColor : "text-[#8b0000]"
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

      {/* Response time */}
      {plan.responseTime && (
        <p
          className={`text-xs font-medium mb-4 px-3 py-2 rounded-lg ${
            plan.highlight
              ? "bg-rose-50 text-[#8b0000]"
              : "bg-slate-50 text-slate-500"
          }`}
        >
          {plan.responseTime}
        </p>
      )}

      {/* CTA buttons */}
      <button
        onClick={() => onGetStarted(plan)}
        className={`w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 mb-2 ${
          plan.highlight
            ? "bg-[#8b0000] text-white hover:bg-[#6b0000] shadow-lg shadow-[#8b0000]/20"
            : "bg-slate-900 text-white hover:bg-slate-700"
        }`}
      >
        Get Started
        {plan.highlight && (
          <span className="text-[#ff6b6b] ml-1 font-black">↗</span>
        )}
      </button>

      <button
        onClick={onChat}
        className="w-full py-3 rounded-xl font-semibold text-sm border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition-all duration-200"
      >
        Chat with Us First
      </button>
    </div>
  );
};

const TrackSection = ({
  track,
  accentColor,
  onGetStarted,
  onChat,
}: {
  track: Track;
  accentColor: string;
  onGetStarted: (plan: Plan) => void;
  onChat: () => void;
}) => (
  <section className="py-20">
    <div className="max-w-6xl mx-auto px-6">
      {/* Header */}
      <div className="text-center mb-14">
        <TrackBadge label={track.trackLabel} colorClass={track.trackColor} />
        <h2 className="mt-4 text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
          {track.title}
        </h2>
        <p className="mt-3 text-slate-500 max-w-2xl mx-auto text-sm leading-relaxed">
          {track.subtitle}
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {track.plans.map((plan, i) => (
          <PlanCard
            key={i}
            plan={plan}
            accentColor={accentColor}
            onGetStarted={onGetStarted}
            onChat={onChat}
          />
        ))}
      </div>
    </div>
  </section>
);

const BundleSection = ({ onChat }: { onChat: () => void }) => (
  <section className="py-20 bg-white">
    <div className="max-w-5xl mx-auto px-6">
      {/* Header */}
      <div className="text-center mb-12">
        <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 border border-rose-200 text-rose-700 px-4 py-1 text-[11px] font-bold tracking-widest uppercase">
          <Link2 className="h-3 w-3" /> BUNDLE — GET BOTH TRACKS & SAVE
        </span>
        <h2 className="mt-4 text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
          Complete Coverage, Better Value
        </h2>
        <p className="mt-3 text-slate-500 max-w-2xl mx-auto text-sm leading-relaxed">
          When one partner manages your website and your internal IT, the value
          compounds. Fewer vendors, faster response, deeper context — and a
          meaningful saving on your combined subscription.
        </p>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="py-4 px-6 text-left font-bold">Bundle</th>
              <th className="py-4 px-6 text-left font-bold text-[#ff9999]">
                Web & Digital Plan
              </th>
              <th className="py-4 px-6 text-left font-bold text-[#ff9999]">
                Business Systems Plan
              </th>
              <th className="py-4 px-6 text-left font-bold text-[#ff9999]">
                Saving
              </th>
              <th className="py-4 px-6 text-left font-bold">Bundle Price</th>
            </tr>
          </thead>
          <tbody>
            {bundles.map((b, i) => (
              <tr
                key={i}
                className={`border-t border-slate-100 transition-colors ${
                  b.highlight ? "bg-rose-50" : "bg-white hover:bg-slate-50"
                }`}
              >
                <td className="py-5 px-6 font-bold text-slate-900">
                  <div className="flex items-center gap-2">
                    {b.name}
                    {b.highlight && (
                      <span className="rounded-full bg-[#8b0000] text-white text-[10px] font-bold px-2.5 py-0.5">
                        Most Popular
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-5 px-6 text-slate-500">
                  {b.webPlan}{" "}
                  <span className="text-[#8b0000] font-medium">
                    ({b.webPrice})
                  </span>
                </td>
                <td className="py-5 px-6 text-slate-500">
                  {b.itPlan}{" "}
                  <span className="text-[#8b0000] font-medium">
                    ({b.itPrice})
                  </span>
                </td>
                <td className="py-5 px-6 font-bold text-[#8b0000]">
                  Save {b.saving}
                </td>
                <td className="py-5 px-6 font-black text-slate-900 text-base">
                  {b.bundlePrice}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Note */}
      <div className="mt-8 flex items-start gap-3 border-l-4 border-[#8b0000] pl-4 py-1">
        <p className="text-sm text-slate-600">
          <span className="font-bold text-slate-900">Existing ZDT clients</span>{" "}
          who bundle within 30 days of receiving a proposal get one month free.
        </p>
      </div>

      {/* CTA */}
      <div className="mt-10 flex justify-center">
        <button
          onClick={onChat}
          className="inline-flex items-center gap-2 bg-[#8b0000] text-white font-bold px-8 py-4 rounded-full shadow-xl shadow-[#8b0000]/20 hover:bg-[#6b0000] transition-all duration-200 text-sm"
        >
          <Link2 className="h-4 w-4" />
          Request a Bundle Proposal
        </button>
      </div>
    </div>
  </section>
);

// ─── Checkout Modal ───────────────────────────────────────────────────────────

const CheckoutModal = ({
  plan,
  onClose,
  onSubmit,
}: {
  plan: Plan | null;
  onClose: () => void;
  onSubmit: (name: string, email: string) => void;
}) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  if (!plan) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-black text-slate-900 mb-1">
          Subscribe to {plan.name}
        </h3>
        <p className="text-sm text-slate-500 mb-6">
          Enter your details to proceed to payment.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name && email) onSubmit(name, email);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#8b0000]/20 focus:border-[#8b0000]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#8b0000]/20 focus:border-[#8b0000]"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#8b0000] text-white font-bold py-3.5 rounded-xl hover:bg-[#6b0000] transition-colors"
          >
            Continue to Payment
          </button>
        </form>
      </div>
    </div>
  );
};

// ─── Main Export ──────────────────────────────────────────────────────────────

export const MultiTrackPricing = () => {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  const goToWhatsApp = () => {
    window.open(WHATSAPP_LINK, "_blank");
  };

  const handleGetStarted = (plan: Plan) => {
    if (!plan.paystackIds) {
      goToWhatsApp();
      return;
    }
    setSelectedPlan(plan);
  };

  const handleFormSubmit = (name: string, email: string) => {
    // TODO: wire up your existing PaymentProcessor / Paystack logic here
    // For now, just log and close
    console.log("Checkout:", { name, email, plan: selectedPlan });
    setSelectedPlan(null);
  };

  // Track accent colors
  const trackAccents = [
    "text-[#8b0000]", // Web & Digital — dark red
    "text-[#8b0000]", // IT — same
    "text-violet-600", // Data Intelligence — purple
  ];

  return (
    <>
      <div className="bg-white">
        {/* Divider between sections */}
        {tracks.map((track, i) => (
          <React.Fragment key={i}>
            {i > 0 && <div className="border-t border-slate-100" />}
            <TrackSection
              track={track}
              accentColor={trackAccents[i]}
              onGetStarted={handleGetStarted}
              onChat={goToWhatsApp}
            />
          </React.Fragment>
        ))}

        <div className="border-t border-slate-100" />
        <BundleSection onChat={goToWhatsApp} />
      </div>

      <CheckoutModal
        plan={selectedPlan}
        onClose={() => setSelectedPlan(null)}
        onSubmit={handleFormSubmit}
      />
    </>
  );
};
