"use client";
import React, { useState } from "react";
import { Check, Link2, Star } from "lucide-react";
import { WHATSAPP_LINK } from "@/constants";

// ─── Types ───────────────────────────────────────────────────────────────────

type Plan = {
  name: string;
  price: number;
  setupFee?: number;
  forLabel: string;
  features: string[];
  highlight?: boolean;
  responseTime: string;
  paystackIds?: {
    monthly?: string;
    quarterly?: string;
    annually?: string;
  };
};

type Track = {
  trackLabel: string;
  trackColor: string; // tailwind bg class for badge
  title: string;
  subtitle: string;
  plans: Plan[];
};

// ─── Data ────────────────────────────────────────────────────────────────────

const tracks: Track[] = [
  {
    trackLabel: "TRACK 1 — WEB & DIGITAL CARE PLANS",
    trackColor: "bg-rose-100 text-rose-700 border border-rose-200",
    title: "Website Management & Security",
    subtitle:
      "Three tiers for every stage of business. No lock-in. Cancel or upgrade anytime. All plans include onboarding within 48 hours.",
    plans: [
      {
        name: "STARTER",
        price: 55000,
        forLabel: "For: Micro-businesses and startups (1–10 staff)",
        responseTime: "Critical issue response: < 8 hours",
        features: [
          "Monthly WordPress core, plugin & theme updates",
          "Weekly malware scanning",
          "Basic firewall management",
          "SSL certificate management",
          "Weekly off-site cloud backups (4-week retention)",
          "48-hour site restoration SLA",
          "24/7 uptime monitoring",
          "Quarterly speed audit & optimization",
          "1 content update per month",
          "Monthly performance report",
          "WhatsApp support (business hours)",
        ],
        paystackIds: { monthly: "PLN_mrokmpcm14lyzoq" },
      },
      {
        name: "GROWTH",
        price: 95000,
        forLabel: "For: SMEs (10–50 staff)",
        responseTime: "Critical issue response: < 4 hours",
        highlight: true,
        features: [
          "Everything in Starter, plus:",
          "Weekly plugin & theme updates",
          "Daily malware scanning",
          "Advanced firewall management",
          "Daily off-site backups (8-week retention)",
          "12-hour site restoration SLA",
          "Monthly speed audit & optimization",
          "CDN setup and management",
          "Image compression & performance tuning",
          "3 content updates per month",
          "AI SEO Intelligence available as add-on",
        ],
        paystackIds: { monthly: "PLN_zuinw3nsqv21x6s" },
      },
      {
        name: "BUSINESS",
        price: 175000,
        forLabel: "For: Growth-stage SMEs (50–100 staff)",
        responseTime: "Critical issue response: < 2 hours",
        features: [
          "Everything in Growth, plus:",
          "On-release plugin updates (priority patching)",
          "Priority 24-hour vulnerability patching",
          "Daily backups with 12-week retention",
          "4-hour site restoration SLA",
          "5 content updates per month",
          "Dedicated account manager",
          "Quarterly strategy call with ZDT team",
          "Priority WhatsApp support (extended hours)",
          "AI SEO Intelligence included",
        ],
        paystackIds: { monthly: "PLN_x8rrwpb5n5amq8g" },
      },
    ],
  },
  {
    trackLabel: "TRACK 2 — BUSINESS SYSTEMS CARE PLANS",
    trackColor: "bg-rose-100 text-rose-700 border border-rose-200",
    title: "IT Infrastructure & Support",
    subtitle:
      "For organisations managing Microsoft 365, Teams, email infrastructure, and internal IT. Scoped by user count. Additional users beyond the tier limit are billed at ₦3,500/user/month.",
    plans: [
      {
        name: "ESSENTIALS",
        price: 70000,
        forLabel: "For: Micro-businesses up to 5 Microsoft 365 users",
        responseTime: "Critical issue response: < 8 hours",
        features: [
          "User account management (add, remove, reset)",
          "Basic Microsoft Teams setup & configuration",
          "Basic email routing & configuration",
          "3 remote helpdesk support incidents per month",
          "WhatsApp & phone support (business hours)",
          "Annual security & access audit",
        ],
        paystackIds: { monthly: "PLN_essentials_monthly" },
      },
      {
        name: "PROFESSIONAL",
        price: 120000,
        forLabel: "For: SMEs up to 20 Microsoft 365 users",
        responseTime: "Critical issue response: < 4 hours",
        highlight: true,
        features: [
          "Everything in Essentials, plus:",
          "Full Microsoft 365 licence management",
          "Full email routing & management",
          "Email security setup (SPF, DKIM, DMARC)",
          "Spam filter & policy management",
          "Advanced Teams configuration",
          "Basic SharePoint & OneDrive admin",
          "8 remote helpdesk incidents per month",
          "Monthly IT health report",
          "Bi-annual security & access audit",
          "1 onsite support visit per quarter (Lagos)",
        ],
        paystackIds: { monthly: "PLN_professional_monthly" },
      },
      {
        name: "ENTERPRISE",
        price: 230000,
        forLabel: "For: Growth-stage SMEs up to 50 Microsoft 365 users",
        responseTime: "Critical issue response: < 2 hours",
        features: [
          "Everything in Professional, plus:",
          "Unlimited remote helpdesk incidents",
          "Full SharePoint & OneDrive management",
          "Advanced Teams custom configuration",
          "Full cloud environment monitoring",
          "Active backup & disaster recovery management",
          "Quarterly DevOps pipeline health check",
          "Quarterly security & access audit",
          "Quarterly IT strategy review",
          "Vendor management support",
          "Dedicated account manager",
          "1 onsite support visit per month (Lagos)",
          "Extended hours support",
        ],
      },
    ],
  },
  {
    trackLabel: "TRACK 3 — DATA INTELLIGENCE PLANS",
    trackColor: "bg-violet-100 text-violet-700 border border-violet-200",
    title: "Data Intelligence",
    subtitle:
      "For businesses ready to stop guessing and start deciding with data. Each plan includes a one-time setup fee covering your initial data audit, source connections, tracking review, and dashboard build. Monthly retainer begins once setup is complete (typically 5–10 business days).",
    plans: [
      {
        name: "Insight Starter",
        price: 80000,
        setupFee: 40000,
        forLabel:
          "For: Micro businesses and SMEs (1–30 staff) who want to understand their website performance",
        responseTime: "",
        features: [
          "Monthly GA4 traffic analysis report",
          "Basic user behaviour analysis (page views, bounce rate, top pages)",
          "Quarterly heatmap and session recording summary",
          "Quarterly data driven website audit with recommendations",
          "Quarterly SEO and technical audit report",
          "Looker Studio dashboard (up to 3 pages, GA4 connected)",
          "Monthly dashboard refresh",
          "Monthly insights report",
          "WhatsApp support (business hours)",
        ],
        paystackIds: { monthly: "PLN_insight_starter" },
      },
      {
        name: "Insight Professional",
        price: 150000,
        setupFee: 80000,
        forLabel:
          "For: SMEs (30–100 staff) making marketing and growth decisions",
        responseTime: "",
        highlight: true,
        features: [
          "Monthly full funnel user behaviour analysis",
          "Monthly heatmap and session recording analysis",
          "Bi monthly data driven website audit",
          "Monthly SEO and technical audit report",
          "Quarterly competitor benchmarking report",
          "Social media analytics (up to 2 platforms)",
          "Custom Power BI or Tableau dashboard (up to 8 pages)",
          "Up to 4 connected data sources",
          "Weekly dashboard data refresh",
          "Monthly dashboard maintenance and updates",
          "Custom KPI tracking",
          "Bi annual GA4 and tracking tag health check",
          "One time CRM/database duplicate cleanup per year",
          "Monthly insights report",
          "Quarterly executive presentation (slide deck)",
        ],
        paystackIds: { monthly: "PLN_insight_professional" },
      },
      {
        name: "Insight Enterprise",
        price: 280000,
        setupFee: 150000,
        forLabel:
          "For: Growth stage SMEs (100+ staff) who need data embedded into their operations",
        responseTime: "",
        features: [
          "Weekly conversion rate and performance monitoring",
          "Social media analytics (up to 5 platforms)",
          "Multi-source data integration (unlimited sources)",
          "Custom Power BI or Tableau dashboard (unlimited pages)",
          "Daily / real time dashboard refresh",
          "Ongoing dashboard maintenance and feature additions",
          "Custom KPI tracking with executive summary layer",
          "Embedded dashboard (website or intranet)",
          "Quarterly GA4 and tracking tag health check",
          "Quarterly CRM/database duplicate and data quality cleanup",
          "Monthly data pipeline health check",
          "Quarterly data governance advisory",
          "Quarterly data strategy review",
          "Dedicated named data analyst",
          "Monthly executive presentation (slide deck)",
        ],
      },
    ],
  },
];

const bundles = [
  {
    name: "Starter Bundle",
    webPlan: "Starter",
    webPrice: "₦55k",
    itPlan: "Essentials",
    itPrice: "₦70k",
    saving: "₦15,000",
    bundlePrice: "₦110,000/mo",
    highlight: false,
  },
  {
    name: "Growth Bundle",
    webPlan: "Growth",
    webPrice: "₦95k",
    itPlan: "Professional",
    itPrice: "₦120k",
    saving: "₦25,000",
    bundlePrice: "₦190,000/mo",
    highlight: true,
  },
  {
    name: "Business Bundle",
    webPlan: "Business",
    webPrice: "₦175k",
    itPlan: "Enterprise",
    itPrice: "₦230k",
    saving: "₦50,000",
    bundlePrice: "₦355,000/mo",
    highlight: false,
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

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
