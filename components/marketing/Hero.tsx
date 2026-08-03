import Link from "next/link";
import { OpsPanel } from "./OpsPanel";
import { ArrowIcon } from "./ArrowIcon";

export function Hero() {
  return (
    // data-hero-* drives the entrance timeline in
    // components/marketing/motion/useHeroIntro.ts. Attributes rather than
    // props/state so this stays a Server Component.
    <section className="hero" data-hero-root>
      <div className="mk-container hero-grid">
        <div>
          <div className="hero-eyebrow" data-hero="eyebrow">
            <span>Managed IT and digital operations</span>
            <span className="live-dot" />
          </div>

          <h1 className="display-xl" data-hero-title>
            Enterprise IT
            <br />
            <span className="italic-hl accent">without the</span>
            <br />
            <span className="under">enterprise payroll.</span>
          </h1>

          <p className="hero-sub" data-hero="sub">
            STAXIS runs your business IT, security posture, analytics, and AI
            operations under one SLA. Microsoft 365, Google Workspace, Zoho,
            webmail, or a mix of all four. You get a full IT department without
            hiring one. Nigerian businesses. Nigerian pricing. Zero drama.
          </p>

          <div className="hero-ctas" data-hero="ctas">
            {/* The mockup points this at #audit — a CTA band further down the
                same page, which links to itself. The real questionnaire lives
                at /audit and feeds the admin audit-leads pipeline. */}
            <Link href="/audit" className="btn btn-primary">
              Book free audit
              <ArrowIcon />
            </Link>
            <a href="#pricing" className="btn btn-ghost on-dark">
              See pricing
            </a>
          </div>

          <div className="hero-meta" data-hero="meta">
            <span>M365, Workspace, Zoho ready</span>
            <span>NDPR aligned</span>
            <span>ISO 27001 methodology</span>
          </div>
        </div>

        <div data-hero="panel">
          <OpsPanel />
        </div>
      </div>
    </section>
  );
}
