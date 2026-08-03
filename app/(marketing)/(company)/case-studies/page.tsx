import type { Metadata } from "next";
import Link from "next/link";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { ArrowIcon } from "@/components/marketing/ArrowIcon";
import { businessIt } from "@/components/marketing/solution/data/business-it";
import { digitalSystems } from "@/components/marketing/solution/data/digital-systems";
import { dataAnalytics } from "@/components/marketing/solution/data/data-analytics";
import { aiOperations } from "@/components/marketing/solution/data/ai-operations";

const FALLBACK: Metadata = {
  title: "Client stories | STAXIS by ZDT",
  description:
    "How Nigerian businesses and public institutions run their infrastructure on STAXIS — real outcomes across managed IT, digital systems, data, and AI operations.",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("case-studies");
  return buildMetadata(seo, FALLBACK);
}

// Sourced from the same story data the solution pages render, so a story is
// never written twice or drifts between pages.
const STORIES = [
  { data: businessIt, href: "/solutions/business-it" },
  { data: digitalSystems, href: "/solutions/digital-systems" },
  { data: dataAnalytics, href: "/solutions/data-analytics" },
  { data: aiOperations, href: "/solutions/ai-operations" },
];

export default function CaseStudiesPage() {
  return (
    <div className="about-page">
      {/* data-hero-* drives the shared entrance timeline — see
          components/marketing/motion/useHeroIntro.ts */}
      <section className="ab-hero" data-hero-root>
        <div className="mk-container">
          <span className="eyebrow" data-hero="eyebrow">Client stories</span>
          <h1 className="display-lg" data-hero-title>
            The work, <br />
            <span className="italic-hl accent">and what it changed.</span>
          </h1>
          <p className="body-lg lede" data-hero="sub">
            Every engagement below runs under a service-level agreement. These are
            the outcomes our clients measured — not projections.
          </p>
          <div className="page-ctas">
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

      <section>
        <div className="mk-container">
          <span className="eyebrow" data-reveal>Selected engagements</span>
          <h2 className="display-md">
            Four tracks. <span className="italic-hl">Four stories.</span>
          </h2>

          <div className="cs-grid">
            {STORIES.map(({ data, href }) => {
              const s = data.story;
              return (
                <Link key={href} href={href} className="cs-card" prefetch={false} data-reveal>
                  <span className="cs-meta">{s.metaLabel}</span>
                  <h3>{s.h2}</h3>
                  <p className="cs-quote">{s.quote}</p>

                  <div className="cs-attr">
                    <span className="avatar">{s.attrInitials}</span>
                    <span>
                      <span className="name" style={{ display: "block" }}>{s.attrName}</span>
                      <span className="title">{s.attrTitle}</span>
                    </span>
                  </div>

                  <div className="cs-metrics" style={{ marginTop: 24 }}>
                    {s.metrics.map((m) => (
                      <div className="cs-metric" key={m.k}>
                        <div className="v">
                          {m.v}
                          {m.u && <span className="u">{m.u}</span>}
                        </div>
                        <div className="k">{m.k}</div>
                      </div>
                    ))}
                  </div>

                  <span className="go" style={{ display: "inline-block", marginTop: 20, fontSize: 13, fontWeight: 500, color: "var(--signal)" }}>
                    Explore this track →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="mk-container cta-inner" data-reveal>
          <span className="eyebrow on-dark">Your turn</span>
          <h2 className="display-lg" style={{ marginTop: "20px" }}>
            Let&apos;s look at <span>your systems.</span>
          </h2>
          <p>
            Book a free infrastructure audit. We&apos;ll map what you run, where the
            risks are, and what it takes to keep it all online.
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
