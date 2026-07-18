"use client";

import { useState } from "react";
import Link from "next/link";

type Service = {
  code: string;
  cat: string;
  title: string;
  desc: string;
  meta: [string, string];
  price: string;
};

const SERVICES: Service[] = [
  { code: "OD-01", cat: "setup", title: "Microsoft 365 tenant setup and hardening", desc: "New tenant configured to security baseline. Users provisioned, MFA enforced, email security (SPF/DKIM/DMARC), backup enabled, admin roles right-sized.", meta: ["2 to 3 weeks", "18 deliverables"], price: "₦150k" },
  { code: "OD-02", cat: "migration", title: "Email migration with SPF/DKIM/DMARC baseline", desc: "Move email between platforms (Google, Microsoft, cPanel, Zoho) without downtime. Historical mail preserved. Deliverability configured properly.", meta: ["2 to 4 weeks", "Zero downtime"], price: "₦180k" },
  { code: "OD-03", cat: "migration", title: "Domain and DNS migration", desc: "Registrar transfer, DNS setup with proper records, SSL provisioning, sub-domain planning. Zero visible downtime for users.", meta: ["1 to 2 weeks", "Monitored cutover"], price: "₦75k" },
  { code: "OD-04", cat: "assurance", title: "Cybersecurity health check", desc: "Full posture assessment: endpoints, email, cloud, users. Threat exposure report with prioritised remediation roadmap and effort estimates.", meta: ["2 weeks", "Written report"], price: "₦180k" },
  { code: "OD-05", cat: "compliance", title: "NDPR compliance audit and gap analysis", desc: "Assessment against Nigeria Data Protection Act 2023. Gap register, prioritised remediation plan, template policies. Ready for NDPB inquiry.", meta: ["3 to 4 weeks", "Regulator-ready"], price: "₦250k" },
  { code: "OD-06", cat: "compliance", title: "Vendor security questionnaire response", desc: "Enterprise client asking you to answer a 150-question security questionnaire. We answer it properly, with policy references, so you close the deal.", meta: ["1 to 2 weeks", "Close the deal"], price: "₦150k" },
  { code: "OD-07", cat: "strategy", title: "Business systems audit and 12-month IT roadmap", desc: "End-to-end review of tools, spend, security, data flow. You get a clear map of what to keep, drop, add, and consolidate, sequenced across a year.", meta: ["3 to 4 weeks", "Board-ready"], price: "₦300k" },
  { code: "OD-08", cat: "setup", title: "SharePoint, Teams, and SSO setup", desc: "Site architecture, permissions model, external sharing rules, SSO with your identity provider. Turnkey collaboration for teams under 100.", meta: ["2 to 3 weeks", "Turnkey"], price: "₦200k" },
  { code: "OD-09", cat: "analytics", title: "Analytics dashboard build", desc: "Executive dashboard from your existing data sources: sales, marketing, finance, ops. Up to 5 report pages. Tool chosen to fit your stack.", meta: ["3 to 4 weeks", "Tool-agnostic"], price: "₦250k" },
  { code: "OD-10", cat: "advisory", title: "vCIO strategy sprint (5 days)", desc: "A senior technology advisor embedded with your leadership for a week. Board-ready output: strategy, budget, roadmap, org design.", meta: ["5 days on-site", "2 weeks follow-up"], price: "₦450k" },
  { code: "OD-11", cat: "enablement", title: "AI-for-SMEs workshop (half day)", desc: "On-site or remote workshop for your team. Live tools, real prompts, department-specific playbooks. They leave using AI on Monday morning.", meta: ["Half-day", "Team of up to 20"], price: "₦300k" },
  { code: "OD-12", cat: "performance", title: "Website performance audit and tuning", desc: "Core Web Vitals, speed, security, SEO fundamentals. Written report plus 20 hours of tuning to implement the priority fixes.", meta: ["1 to 2 weeks", "Report + implementation"], price: "₦120k" },
];

const CATS = [
  { id: "all", label: "All services" },
  { id: "setup", label: "Setup" },
  { id: "migration", label: "Migration" },
  { id: "assurance", label: "Assurance" },
  { id: "compliance", label: "Compliance" },
  { id: "strategy", label: "Strategy" },
  { id: "analytics", label: "Analytics" },
  { id: "advisory", label: "Advisory" },
  { id: "enablement", label: "Enablement" },
  { id: "performance", label: "Performance" },
];

const catLabel = (id: string) =>
  CATS.find((c) => c.id === id)?.label ?? id;

export function OnDemandCatalog() {
  const [active, setActive] = useState("all");
  const shown =
    active === "all" ? SERVICES : SERVICES.filter((s) => s.cat === active);

  return (
    <>
      <section className="categories" id="services">
        <div className="mk-container">
          <div className="cat-tabs" role="tablist">
            {CATS.map((c) => {
              const count =
                c.id === "all"
                  ? SERVICES.length
                  : SERVICES.filter((s) => s.cat === c.id).length;
              return (
                <button
                  key={c.id}
                  className={`cat-tab${c.id === active ? " active" : ""}`}
                  role="tab"
                  aria-selected={c.id === active}
                  onClick={() => setActive(c.id)}
                >
                  {c.label} <span className="count">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="services">
        <div className="mk-container">
          <div className="svc-grid">
            {shown.map((s) => (
              // Per-service detail pages aren't built; each card routes to the
              // scoping call, which is the real next action.
              <Link
                key={s.code}
                href="/audit"
                className="svc-card"
                prefetch={false}
              >
                <div className="svc-header">
                  <span className="svc-code">{s.code}</span>
                  <span className="svc-cat">{catLabel(s.cat)}</span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
                <div className="svc-meta">
                  <span>{s.meta[0]}</span>
                  <span>{s.meta[1]}</span>
                </div>
                <div className="svc-foot">
                  <div className="svc-price">
                    <span className="from">From</span>
                    {s.price}
                  </div>
                  <span className="svc-link">See scope</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
