import type { Metadata } from "next";
import Link from "next/link";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { ArrowIcon } from "@/components/marketing/ArrowIcon";

const FALLBACK: Metadata = {
  title: "About STAXIS | Zionstand Digital Technologies",
  description:
    "STAXIS is Zionstand Digital Technologies' managed IT infrastructure and digital operations service — enterprise-grade technology for Nigerian businesses, without building an in-house team.",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("about");
  return buildMetadata(seo, FALLBACK);
}

const DISCIPLINES = [
  {
    num: "01",
    title: "Business IT Management",
    blurb:
      "Managed Microsoft 365, Google Workspace, Zoho, or webmail — user lifecycle, email security, licence optimisation, and helpdesk under SLA.",
    href: "/solutions/business-it",
  },
  {
    num: "02",
    title: "Digital Systems Management",
    blurb:
      "Websites, apps, and infrastructure kept fast, patched, monitored, and online — with uptime guarantees and a real response window.",
    href: "/solutions/digital-systems",
  },
  {
    num: "03",
    title: "Data & Analytics",
    blurb:
      "Turn operational data into decisions — dashboards, reporting, and the pipelines behind them, built and maintained for you.",
    href: "/solutions/data-analytics",
  },
  {
    num: "04",
    title: "AI Operations",
    blurb:
      "Managed AI workflows that automate the repetitive parts of your operation, monitored and improved as a service.",
    href: "/solutions/ai-operations",
  },
];

const VALUES = [
  {
    title: "Governed by SLA",
    body: "Every engagement runs under a written service-level agreement. Response times and uptime aren't promises — they're the contract.",
  },
  {
    title: "Local and on the ground",
    body: "Serving Lagos, Abuja, and Port Harcourt. Onsite when it matters, remote when it's faster — never a distant call centre.",
  },
  {
    title: "Enterprise standard, no enterprise team",
    body: "Senior engineers, monitoring, and process built for businesses that need the outcome without the headcount.",
  },
];

export default function AboutPage() {
  return (
    <div className="about-page">
      {/* Hero */}
      {/* data-hero-* drives the shared entrance timeline — see
          components/marketing/motion/useHeroIntro.ts */}
      <section className="ab-hero" data-hero-root>
        <div className="mk-container">
          <span className="eyebrow" data-hero="eyebrow">About STAXIS</span>
          <h1 className="display-lg" data-hero-title>
            Enterprise infrastructure, <br />
            <span className="italic-hl accent">without the enterprise team.</span>
          </h1>
          <p className="body-lg lede" data-hero="sub">
            STAXIS is Zionstand Digital Technologies&apos; managed IT
            infrastructure and digital operations service — built for Nigerian
            businesses that need enterprise-grade technology and the people to
            run it, without building an in-house team.
          </p>
          <div className="page-ctas" data-hero="ctas">
            <Link href="/audit" className="btn btn-primary">
              Book a free audit
              <ArrowIcon />
            </Link>
            <Link href="/#pricing" className="btn btn-ghost">
              See what we manage
            </Link>
          </div>
        </div>
      </section>

      {/* Story */}
      <section>
        <div className="mk-container ab-story-grid">
          <div>
            <span className="col-label">Why we exist</span>
          </div>
          <div>
            <p>
              Most Nigerian businesses don&apos;t need more software — they need
              the systems they already run to simply keep working. Email that
              doesn&apos;t go down. A website that stays up. Data they can
              actually read. Someone who answers when something breaks.
            </p>
            <p>
              Hiring a full internal IT team for that is expensive and slow.
              Leaving it to chance is worse. STAXIS sits in between: a managed
              service that takes ownership of your infrastructure and digital
              operations, backed by a service-level agreement and a response
              window you can hold us to.
            </p>
            <p>
              Today we manage infrastructure for <b>100+ businesses</b> across
              Lagos, Abuja, and Port Harcourt — under SLA, with a 99.9% uptime
              guarantee and a response time under two hours.
            </p>
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="ab-stats">
        <div className="mk-container">
          <div className="stat-grid">
            <div className="stat" data-reveal>
              <div className="k">Uptime guarantee</div>
              <div className="v">
                <span data-count="99.9">99.9</span>
                <span className="u">%</span>
              </div>
            </div>
            <div className="stat" data-reveal>
              <div className="k">Response time</div>
              <div className="v">
                <span data-count="<2">&lt;2</span>
                <span className="u">hr</span>
              </div>
            </div>
            <div className="stat" data-reveal>
              <div className="k">Businesses served</div>
              <div className="v">
                <span data-count="100">100</span>
                <span className="u">+</span>
              </div>
            </div>
            <div className="stat" data-reveal>
              <div className="k">Cities</div>
              <div className="v">
                <span data-count="3">3</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Disciplines */}
      <section>
        <div className="mk-container">
          <span className="eyebrow" data-reveal>What we manage</span>
          <h2 className="display-md">
            One platform. <span className="italic-hl">Four disciplines.</span>
          </h2>
          <div className="card-grid disc-grid">
            {DISCIPLINES.map((d) => (
              <Link
                key={d.num}
                href={d.href}
                className="s-card"
                prefetch={false}
                data-reveal
              >
                <span className="num">{d.num}</span>
                <h3>{d.title}</h3>
                <p>{d.blurb}</p>
                <span className="go">Explore →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section>
        <div className="mk-container">
          <span className="eyebrow" data-reveal>How we work</span>
          <h2 className="display-md">
            The way we <span className="italic-hl">run it.</span>
          </h2>
          <div className="card-grid val-grid">
            {VALUES.map((v) => (
              <div key={v.title} className="s-card" data-reveal>
                <h3>{v.title}</h3>
                <p>{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA (reuses the marketing .cta band) */}
      <section className="cta">
        <div className="mk-container cta-inner" data-reveal>
          <span className="eyebrow on-dark">Get started</span>
          <h2 className="display-lg" style={{ marginTop: "20px" }}>
            Let&apos;s look at <span>your systems.</span>
          </h2>
          <p>
            Book a free infrastructure audit. We&apos;ll map what you run, where
            the risks are, and what it takes to keep it all online.
          </p>
          <div className="cta-ctas">
            <Link href="/audit" className="btn btn-primary">
              Book a free audit
              <ArrowIcon />
            </Link>
            <Link href="/contact" className="btn btn-ghost on-dark">
              Talk to us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
