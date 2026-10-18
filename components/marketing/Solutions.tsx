"use client";

import { useState } from "react";
import Link from "next/link";

type Feature = { name: string; price: string };
type Cell = { k: string; v: string; u?: string };
type Track = {
  id: number;
  tab: string;
  heading: string;
  body: string;
  features: Feature[];
  href: string;
  priceHint: React.ReactNode;
  visualTitle: string;
  badge: string;
  cells: Cell[];
  bars: number[];
};

const TRACKS: Track[] = [
  {
    id: 1,
    tab: "Business IT Management",
    heading: "Your digital office, professionally run.",
    body: "Microsoft 365, Google Workspace, Zoho, webmail, whatever you already use. We manage suite health, user lifecycle, email security, licensing, and helpdesk. This is what a qualified IT department does without the payroll.",
    features: [
      { name: "Suite health monitoring", price: "All plans" },
      { name: "Email security (SPF, DKIM, DMARC)", price: "All plans" },
      { name: "User onboarding and offboarding", price: "All plans" },
      { name: "Managed helpdesk with SLA", price: "3 to unlimited incidents" },
      { name: "Compliance reporting (NDPR)", price: "Executive+" },
    ],
    href: "/solutions/business-it",
    priceHint: (
      <>
        4 tiers from <b>₦75,000/mo</b> to Enterprise custom
      </>
    ),
    visualTitle: "Business IT health · This month",
    badge: "● Healthy",
    cells: [
      { k: "Active users", v: "47" },
      { k: "MFA enforced", v: "100", u: "%" },
      { k: "Threats blocked", v: "312" },
      { k: "Tickets resolved", v: "18" },
    ],
    bars: [45, 62, 38, 70, 55, 80, 68, 92],
  },
  {
    id: 2,
    tab: "Digital Systems Management",
    heading: "Your systems, guarded and governed.",
    body: "Security patching, vulnerability scanning, WAF, CDN, backup verification, uptime monitoring, SSL renewal, DNS health. This is infrastructure management at the systems level, not just content maintenance.",
    features: [
      { name: "Automated vulnerability scanning", price: "All plans" },
      { name: "Encrypted off-site backup with verification", price: "All plans" },
      { name: "24/7 uptime and availability monitoring", price: "All plans" },
      { name: "Web Application Firewall (WAF)", price: "Advanced+" },
      { name: "Disaster recovery drills", price: "Elite+" },
    ],
    href: "/solutions/digital-systems",
    priceHint: (
      <>
        4 tiers from <b>₦60,000/mo</b> to Enterprise custom
      </>
    ),
    visualTitle: "Systems posture · Live",
    badge: "● Nominal",
    cells: [
      { k: "Uptime 30d", v: "99.97", u: "%" },
      { k: "Vulns patched", v: "42" },
      { k: "Backups verified", v: "30/30" },
      { k: "SSL health", v: "A+" },
    ],
    bars: [90, 95, 88, 92, 97, 94, 96, 99],
  },
  {
    id: 3,
    tab: "Data and Analytics",
    heading: "Intelligence, not reports.",
    body: "Managed analytics that tells you not just what happened, but what it means and what to do about it. Analytics dashboards, data pipeline architecture, monthly action priorities. Delivered by us, not bought as software you can't use.",
    features: [
      { name: "Analytics dashboards (up to 3 report pages)", price: "All plans" },
      { name: "Monthly performance intelligence report", price: "All plans" },
      { name: "Conversion funnel and cohort analysis", price: "Strategist+" },
      { name: "Multi-source data consolidation", price: "Director+" },
      { name: "Data literacy sessions for leadership", price: "Director+" },
    ],
    href: "/solutions/data-analytics",
    priceHint: (
      <>
        4 tiers from <b>₦90,000/mo</b> to Enterprise custom
      </>
    ),
    visualTitle: "Revenue signals · Q3",
    badge: "● Live",
    cells: [
      { k: "Conversion rate", v: "4.2", u: "%" },
      { k: "Avg order value", v: "₦38k" },
      { k: "Ad spend ROAS", v: "3.8", u: "x" },
      { k: "Cohort retention", v: "62", u: "%" },
    ],
    bars: [30, 45, 42, 58, 62, 75, 82, 88],
  },
  {
    id: 4,
    tab: "AI Operations",
    heading: "AI in production. Not demos.",
    body: "Deployed, integrated, and managed by ZDT under SLA. Chatbots, SEO content intelligence, CRM lead scoring, workflow automation. Real operational AI with governance, performance management, and ongoing optimisation.",
    features: [
      { name: "Customer chatbot with knowledge base", price: "All plans" },
      { name: "SEO and content intelligence AI", price: "All plans" },
      { name: "CRM integration and lead intelligence", price: "Growth+" },
      { name: "Managed workflow automations", price: "5 to 15 workflows" },
      { name: "AI ethics and bias auditing", price: "Scale+" },
    ],
    href: "/solutions/ai-operations",
    priceHint: (
      <>
        4 tiers from <b>₦65,000/mo</b> + setup, to Enterprise custom
      </>
    ),
    visualTitle: "AI operations · Last 30 days",
    badge: "● Operational",
    cells: [
      { k: "Bot conversations", v: "2,847" },
      { k: "Auto-resolved", v: "78", u: "%" },
      { k: "Workflows run", v: "1,204" },
      { k: "Hours saved", v: "312" },
    ],
    bars: [40, 52, 48, 65, 72, 68, 82, 90],
  },
];

export function Solutions() {
  const [active, setActive] = useState(1);
  const track = TRACKS.find((t) => t.id === active)!;

  return (
    <section className="solutions" id="pricing">
      <div className="mk-container">
        <div className="solutions-header" data-reveal>
          <div>
            <span className="eyebrow on-dark">Four managed tracks</span>
            <h2 className="display-lg">
              One platform.{" "}
              <span className="italic-hl" style={{ color: "var(--signal-on-dark)" }}>
                Four disciplines.
              </span>
            </h2>
          </div>
          <p className="body-lg on-dark">
            Two layers: Infrastructure keeps your systems operational, secured,
            and governed. Intelligence turns your operational data into business
            decisions.
          </p>
        </div>

        <div className="tabs" role="tablist" data-reveal>
          {TRACKS.map((t) => (
            <button
              key={t.id}
              className={`tab${t.id === active ? " active" : ""}`}
              role="tab"
              aria-selected={t.id === active}
              onClick={() => setActive(t.id)}
            >
              <span className="tab-num">
                {String(t.id).padStart(2, "0")}
              </span>{" "}
              {t.tab}
            </button>
          ))}
        </div>

        <div className="tab-panels">
          {/* Keyed by id so switching remounts the panel and replays the
              fade-up animation, matching the reference's tab behaviour. */}
          <div className="tab-panel active" key={track.id}>
            <div className="panel-content">
              <h3 className="display-md">{track.heading}</h3>
              <p>{track.body}</p>
              <ul className="panel-features">
                {track.features.map((f) => (
                  <li key={f.name}>
                    {f.name}
                    <span className="price">{f.price}</span>
                  </li>
                ))}
              </ul>
              <div className="panel-cta">
                {/* prefetch off: /solutions/* pages are a later build step */}
                <Link
                  href={track.href}
                  className="btn btn-primary"
                  prefetch={false}
                >
                  See plans
                </Link>
                <span className="price-hint">{track.priceHint}</span>
              </div>
            </div>
            <div className="panel-visual">
              <div className="pv-header">
                <h3>{track.visualTitle}</h3>
                <span className="badge">{track.badge}</span>
              </div>
              <div className="pv-grid">
                {track.cells.map((c) => (
                  <div className="pv-cell" key={c.k}>
                    <div className="k">{c.k}</div>
                    <div className="v">
                      {c.v}
                      {c.u && <span className="u">{c.u}</span>}
                    </div>
                  </div>
                ))}
              </div>
              <div className="pv-chart">
                {track.bars.map((h, i) => (
                  <div
                    className="pv-bar"
                    key={i}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
