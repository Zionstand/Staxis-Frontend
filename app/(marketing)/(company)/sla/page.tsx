import type { Metadata } from "next";
import Link from "next/link";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { env } from "@/lib/env";

const FALLBACK: Metadata = {
  title: "Service Level Agreement | STAXIS by ZDT",
  description:
    "The STAXIS service level agreement: uptime guarantee, response times by severity, maintenance windows, exclusions, and service credits.",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("sla");
  return buildMetadata(seo, FALLBACK);
}

const RESPONSE_TIERS = [
  { sev: "Critical", def: "Service down or unusable; business stopped.", resp: "Within 4 hours", cover: "24/7" },
  { sev: "High", def: "Major function degraded; workaround exists.", resp: "Within 8 hours", cover: "Business hours" },
  { sev: "Medium", def: "Partial impact on a non-critical function.", resp: "Within 1 business day", cover: "Business hours" },
  { sev: "Low", def: "Question, request, or cosmetic issue.", resp: "Within 2 business days", cover: "Business hours" },
];

export default function SlaPage() {
  const email = env.NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS;

  return (
    <div className="about-page legal-page">
      {/* data-hero-* drives the shared entrance timeline — see
          components/marketing/motion/useHeroIntro.ts */}
      <section className="ab-hero" data-hero-root>
        <div className="mk-container">
          <span className="eyebrow" data-hero="eyebrow">Legal</span>
          <h1 className="display-lg" data-hero-title>
            Service level <span className="italic-hl accent">agreement.</span>
          </h1>
          <p className="body-lg lede" data-hero="sub">
            What we commit to, how fast we respond, and what happens if we miss.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="mk-container">
          <div className="draft-notice">
            <span aria-hidden="true">⚠️</span>
            <span>
              <b>Draft — pending legal review.</b> This page summarises the service
              commitments described across STAXIS plans. It is published for
              transparency and is <b>not yet the executed contract</b>. The binding
              agreement is the SLA schedule attached to your subscription. For the
              definitive document, email{" "}
              <a href={`mailto:${email}`} style={{ color: "var(--signal)", fontWeight: 500 }}>{email}</a>.
            </span>
          </div>

          <div className="legal-body">
            <h2>1. Scope</h2>
            <p>
              This agreement covers the managed services provided by Zionstand
              Digital Technologies (&ldquo;ZDT&rdquo;, &ldquo;we&rdquo;) under the
              STAXIS product to a subscribing customer (&ldquo;you&rdquo;), for the
              plans and tracks listed on your subscription. It applies for as long
              as your subscription is active and paid.
            </p>

            <h2>2. Uptime commitment</h2>
            <p>
              We target <b>99.9% monthly uptime</b> for infrastructure and services
              under our direct management. Uptime is measured per calendar month,
              excluding the scheduled maintenance and exclusions described below.
            </p>
            <ul>
              <li>Monitoring runs continuously; incidents are logged with timestamps.</li>
              <li>Uptime reporting is available on request and included in periodic reviews on applicable plans.</li>
            </ul>

            <h2>3. Response times by severity</h2>
            <p>
              Response time means the time from a ticket being raised to a human
              engineer acknowledging it and beginning work — not automated receipt.
            </p>
            <table className="sla-table">
              <thead>
                <tr><th>Severity</th><th>Definition</th><th>Response</th><th>Coverage</th></tr>
              </thead>
              <tbody>
                {RESPONSE_TIERS.map((t) => (
                  <tr key={t.sev}>
                    <td>{t.sev}</td>
                    <td>{t.def}</td>
                    <td>{t.resp}</td>
                    <td>{t.cover}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Business hours are Monday to Friday, 8:00–18:00 WAT, excluding Nigerian
              public holidays. Extended and after-hours coverage is available as an
              add-on.
            </p>

            <h2>4. Scheduled maintenance</h2>
            <ul>
              <li>Routine maintenance is performed in low-traffic windows wherever possible.</li>
              <li>We give advance notice for any maintenance expected to cause downtime.</li>
              <li>Emergency security patching may be applied without prior notice where delay would create risk; you are notified after the fact.</li>
              <li>Scheduled and emergency security maintenance are excluded from uptime calculations.</li>
            </ul>

            <h2>5. Your responsibilities</h2>
            <ul>
              <li>Provide and maintain the access we need to manage the systems in scope.</li>
              <li>Raise issues through the supported channels so they are tracked and timed.</li>
              <li>Keep billing current — SLA commitments apply to active, paid subscriptions.</li>
              <li>Tell us before making material changes to systems we manage.</li>
            </ul>

            <h2>6. Exclusions</h2>
            <p>These commitments do not apply to downtime or degradation caused by:</p>
            <ul>
              <li>Third-party providers outside our control (upstream hosting, ISPs, power, or vendor platforms such as Microsoft, Google, or Zoho).</li>
              <li>Changes made by you or a third party to systems under our management without notice.</li>
              <li>Force majeure, including natural events, civil disruption, or nationwide network failure.</li>
              <li>Systems, environments, or components explicitly out of scope in your subscription.</li>
              <li>Suspension for non-payment.</li>
            </ul>

            <h2>7. Service credits</h2>
            <p>
              If we fail to meet the uptime commitment in a calendar month, you may be
              eligible for a service credit against a future invoice. Credits are
              requested in writing within 30 days of the affected month, are applied
              to the affected service only, and are the sole remedy for missed uptime
              targets. The credit schedule is set out in your subscription&apos;s SLA
              schedule.
            </p>

            <h2>8. Changes to this agreement</h2>
            <p>
              We may update this SLA as our services change. Material changes are
              communicated to active subscribers before they take effect.
            </p>

            <h2>9. Contact</h2>
            <p>
              Questions about this agreement, or to request the executed SLA schedule
              for your account, email{" "}
              <a href={`mailto:${email}`} style={{ color: "var(--signal)", fontWeight: 500 }}>{email}</a>{" "}
              or <Link href="/contact" style={{ color: "var(--signal)", fontWeight: 500 }}>get in touch</Link>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
