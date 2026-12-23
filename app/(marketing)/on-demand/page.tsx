import type { Metadata } from "next";
import Link from "next/link";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { publicFetch } from "@/lib/api";
import { ServiceCategory, formatNaira } from "@/lib/ondemand";
import { ArrowIcon } from "@/components/marketing/ArrowIcon";
import { OnDemandCatalog } from "@/components/marketing/OnDemandCatalog";
import { SolutionFaq } from "@/components/marketing/solution/SolutionFaq";

const FALLBACK: Metadata = {
  title: "On-demand catalog | Staxis by ZDT",
  description:
    // No price here on purpose — metadata is static, the catalogue isn't, and a
    // stale figure in search results is worse than none.
    "One-off IT projects, fixed scope and fixed price: M365 setup, email migration, security audits, NDPR compliance, analytics builds, and more.",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("on-demand");
  return buildMetadata(seo, FALLBACK);
}

const DELIVERABLES = [
  { type: "PDF · Executive Summary", name: "M365 Tenant Hardening Report", meta: "18 pages", tag: "Signed off · Handed over" },
  { type: "DOCX · Runbook", name: "Admin Operations Runbook", meta: "32 pages", tag: "Editable · Yours to keep" },
  { type: "XLSX · Register", name: "Users, licences, and configuration inventory", meta: "147 rows", tag: "Live workbook" },
];

const HOW = [
  { num: "01", title: "Scoping call", body: "30-minute free call. We confirm the project fits, agree the deliverables, and commit to a fixed price and timeline. If it doesn't fit, we say so and refer you." },
  { num: "02", title: "Fixed-price delivery", body: "Signed statement of work. Milestone check-ins. Same senior engineers who serve our managed clients. Zero scope creep, zero surprise invoices." },
  { num: "03", title: "Documented handover", body: "Every project ends with a written report, an editable runbook, and 30 days of email support for questions. Optional roll-forward into managed service." },
];

const VS = [
  {
    tag: "Path A · On-demand fits when",
    h: "You know what you need, one time.",
    items: [
      "The scope is bounded (a migration, an audit, a build)",
      "You have an internal team who can maintain it after",
      "You're testing us before committing to a subscription",
      "You need a specific artifact (report, roadmap, dashboard)",
      "You want a fixed cost you can approve once",
    ],
    ctaLabel: "Browse on-demand catalog",
    ctaHref: "#services",
  },
  {
    tag: "Path B · Managed fits when",
    h: "You need it running, not built once.",
    items: [
      "You need ongoing infrastructure, not a one-time change",
      "You don't have internal capacity to maintain what we build",
      "You want SLA-backed uptime and response times",
      "You want continuous monitoring and monthly reporting",
      "You value predictable monthly cost over one-time spend",
    ],
    ctaLabel: "See managed plans",
    ctaHref: "/#pricing",
  },
];

const FAQ = {
  side: {
    eyebrow: "Common questions",
    h2: "About the on-demand model.",
    p: "If your question isn't here, ask on the free scoping call. We answer straight.",
  },
  items: [
    { q: "What if my project doesn't fit anything in the catalog?", a: "Talk to us. The catalog covers the requests we get most often, but plenty of engagements start as \"we need something like this but with X changed.\" On the scoping call we either match you to an existing service, define a custom fixed-price project, or refer you elsewhere if we're not the right fit. About 15% of enquiries end up as custom scopes." },
    { q: "What's actually included in \"fixed price\"?", a: "Everything in the signed statement of work. Scope, deliverables, milestones, timeline, and price are all set before we start. If mid-project you want to add work, we scope and price the addition separately. What we don't do: bill hourly for what was in the original scope, charge for revisions to already-signed deliverables, or add \"unforeseen\" charges. If we underestimated, we absorb it. That's the deal." },
    { q: "Can we start with on-demand and move to managed later?", a: "Yes, and it's common. About 40% of our managed clients started with an on-demand engagement. The Founding Client Offer specifically rewards this: subscribe within 30 days of any completed on-demand project, get your first month of managed free. The engineering team continues, so there's zero re-onboarding cost." },
    { q: "Do we own everything you build for us?", a: "Yes. Every artifact (dashboards, runbooks, policies, configurations, integrations) is yours on delivery. We hand over documentation, source files, and credentials. What we retain is our own internal templates and methodology, not your specific implementation." },
    { q: "What if something breaks after handover?", a: "Every on-demand project includes 30 days of email support for questions or issues related to what we built. After that, you can either self-maintain, hire us for follow-up work at project rates, or roll into a managed subscription for ongoing coverage." },
    { q: "How do you compare to freelancers on Upwork or PeoplePerHour?", a: "Freelance marketplaces work if you can specify the entire scope yourself, manage the freelancer, and QA the output. We work with businesses who want the specification, delivery, QA, and handover done for them, backed by a real Nigerian company with governance and accountability. We're more expensive per hour. We're usually cheaper per project, and always cheaper if you count internal management time." },
  ],
};

export default async function OnDemandPage() {
  // One catalogue, one price list — the same rows the dashboard storefront and
  // the admin manager read. Never hardcode services here again.
  const catalogue = await publicFetch<ServiceCategory[]>(
    "/services/catalogue",
    { tags: ["plans", "services"], revalidate: 600 },
  ).catch(() => [] as ServiceCategory[]);

  const fixed = catalogue.flatMap((c) =>
    c.tasks.filter((t) => t.pricingType === "FIXED" && (t.fixedPrice ?? 0) > 0),
  );
  const serviceCount = catalogue.reduce((n, c) => n + c.tasks.length, 0);
  const cheapest = fixed.length
    ? Math.min(...fixed.map((t) => t.fixedPrice ?? 0))
    : null;

  return (
    <div className="ondemand-page">
      <div className="crumb">
        <div className="mk-container">
          <Link href="/">STAXIS</Link>
          <span className="sep">/</span>
          <span className="current">On-demand catalog</span>
        </div>
      </div>

      {/* Hero */}
      {/* data-hero-* drives the shared entrance timeline — see
          components/marketing/motion/useHeroIntro.ts */}
      <section className="hero" data-hero-root>
        <div className="mk-container hero-grid">
          <div>
            <div className="hero-eyebrow" data-hero="eyebrow">
              <span className="badge">{serviceCount || "—"}</span>
              On-demand services · Fixed scope · Fixed price
            </div>
            <h1 className="display-xl" data-hero-title>
              One-off projects.
              <br />
              <span className="italic-hl accent">Delivered. Handed over.</span>
            </h1>
            <p className="hero-sub" data-hero="sub">
              You know what you need. We scope it, deliver it, document it, and
              hand it over. Same senior engineers as our managed clients. No
              retainer required. Optional handover to ongoing support.
            </p>
            <div className="hero-pills" data-hero="pills">
              {cheapest !== null && (
                <span className="pill">
                  From <b>{formatNaira(cheapest)}</b>/project
                </span>
              )}
              <span className="pill">
                <b>1 to 6 week</b> engagements
              </span>
              <span className="pill">
                <b>100%</b> fixed price
              </span>
            </div>
            <div className="hero-ctas" data-hero="ctas">
              <a href="#services" className="btn btn-primary">
                Browse catalog
                <ArrowIcon />
              </a>
              <Link href="/audit" className="btn btn-ghost on-dark">
                Book free scoping call
              </Link>
            </div>
          </div>

          <div className="deliv-panel" data-hero="panel">
            <div className="deliv-header">
              <div className="deliv-title">What you get on delivery day</div>
              <div className="deliv-status">Complete</div>
            </div>
            {DELIVERABLES.map((d) => (
              <div className="deliv-doc" key={d.name}>
                <div className="doc-type">{d.type}</div>
                <div className="doc-name">{d.name}</div>
                <div className="doc-meta">
                  <span>{d.meta}</span>
                  <span className="pages">{d.tag}</span>
                </div>
              </div>
            ))}
            <div className="deliv-count">
              Every project includes: written report + runbook + 30-day handover
              support
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="how">
        <div className="mk-container">
          <div className="how-header" data-reveal>
            <span className="eyebrow">How on-demand works</span>
            <h2 className="display-lg">
              Three steps. <span className="italic-hl">No subscription trap.</span>
            </h2>
          </div>
          <div className="how-grid">
            {HOW.map((s) => (
              <div className="how-card" key={s.num} data-reveal>
                <div className="how-num">{s.num}</div>
                <h4>{s.title}</h4>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category tabs + service grid (client) */}
      <OnDemandCatalog catalogue={catalogue} />

      {/* On-demand vs managed */}
      <section className="vs-band">
        <div className="mk-container">
          <div style={{ maxWidth: "780px", marginBottom: "56px" }}>
            <span className="eyebrow on-dark">Choose your engagement</span>
            <h2
              className="display-lg"
              style={{
                color: "var(--bone)",
                marginTop: "16px",
                marginBottom: "20px",
              }}
            >
              On-demand or managed.{" "}
              <span className="italic-hl" style={{ color: "var(--signal)" }}>
                Both routes get senior engineers.
              </span>
            </h2>
            <p className="body-lg on-dark">
              The difference is scope and duration, not quality.
            </p>
          </div>
          <div className="vs-inner">
            {VS.map((card) => (
              <div className="vs-card" key={card.tag} data-reveal>
                <div className="vs-tag">{card.tag}</div>
                <h3>{card.h}</h3>
                <ul>
                  {card.items.map((li) => (
                    <li key={li}>{li}</li>
                  ))}
                </ul>
                {card.ctaHref.startsWith("#") ? (
                  <a href={card.ctaHref} className="btn btn-ghost on-dark">
                    {card.ctaLabel}
                  </a>
                ) : (
                  <Link href={card.ctaHref} className="btn btn-ghost on-dark">
                    {card.ctaLabel}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founding client offer */}
      <section className="offer">
        <div className="mk-container">
          <div className="offer-inner" data-reveal>
            <div>
              <div className="offer-tag">Founding client offer</div>
              <h3>
                Subscribe within 30 days of any on-demand project, get your first
                month of managed service free.
              </h3>
              <p>
                If your on-demand project surfaces an ongoing need (which is
                usually what happens), the transition to a subscription is
                discounted. Discover, deliver, roll forward.
              </p>
            </div>
            <Link href="/audit" className="btn">
              Talk to us
            </Link>
          </div>
        </div>
      </section>

      <SolutionFaq side={FAQ.side} items={FAQ.items} />

      {/* CTA */}
      <section className="cta" id="audit">
        <div className="mk-container cta-inner" data-reveal>
          <span className="eyebrow on-dark">Ready when you are</span>
          <h2 className="display-lg">
            Your project. <span>Scoped, delivered, done.</span>
          </h2>
          <p>
            30-minute call to confirm scope, timeline, and price. If we&apos;re
            the right fit, you get a fixed proposal within 24 hours. If
            we&apos;re not, we tell you and refer you elsewhere.
          </p>
          <div className="cta-ctas">
            <Link href="/audit" className="btn btn-primary">
              Book free scoping call
              <ArrowIcon />
            </Link>
            <a href="/#pricing" className="btn btn-ghost on-dark">
              See managed plans
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
