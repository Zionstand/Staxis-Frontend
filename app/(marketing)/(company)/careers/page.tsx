import type { Metadata } from "next";
import Link from "next/link";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { env } from "@/lib/env";
import { ArrowIcon } from "@/components/marketing/ArrowIcon";
import { EMPLOYMENT_LABEL, WORK_MODE_LABEL, fetchOpenRoles } from "@/lib/careers-api";

const FALLBACK: Metadata = {
  title: "Careers | STAXIS by ZDT",
  description:
    "Work at Zionstand Digital Technologies. We hire engineers who like systems that stay up — managed IT, infrastructure, data, and AI operations across Lagos, Abuja, and Port Harcourt.",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("careers");
  return buildMetadata(seo, FALLBACK);
}

// Disciplines we hire into. Deliberately NOT presented as live vacancies —
// when there are named openings, list them here with their own detail.
const DISCIPLINES = [
  {
    num: "01",
    title: "Infrastructure & systems engineers",
    body: "Microsoft 365, Google Workspace, Zoho, servers, networks. You keep other people's systems boringly reliable, and you document what you did.",
  },
  {
    num: "02",
    title: "Web & application engineers",
    body: "Sites and apps that must stay fast, patched, and online under an SLA — not ship-and-forget project work.",
  },
  {
    num: "03",
    title: "Data & analytics engineers",
    body: "Pipelines, warehouses, and reporting that non-technical leadership actually reads and trusts.",
  },
  {
    num: "04",
    title: "AI operations engineers",
    body: "Managed AI workflows in production: monitored, evaluated, and improved as a service — not demos.",
  },
];

const VALUES = [
  {
    title: "SLA is the standard",
    body: "We commit to response times and uptime in writing. That discipline shapes how we work — clear ownership, real escalation paths, no hand-waving.",
  },
  {
    title: "Write it down",
    body: "If a fix only lives in someone's head, it isn't finished. Runbooks and handover notes are part of the job, not overhead.",
  },
  {
    title: "Senior by default",
    body: "Clients get engineers who can make the call, not a queue of scripts. We hire for judgement and back it with process.",
  },
];

export default async function CareersPage() {
  const email = env.NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS;
  const roles = await fetchOpenRoles();

  return (
    <div className="about-page">
      {/* Hero */}
      {/* data-hero-* drives the shared entrance timeline — see
          components/marketing/motion/useHeroIntro.ts */}
      <section className="ab-hero" data-hero-root>
        <div className="mk-container">
          <span className="eyebrow" data-hero="eyebrow">Careers</span>
          <h1 className="display-lg" data-hero-title>
            Come keep things <br />
            <span className="italic-hl accent">boringly reliable.</span>
          </h1>
          <p className="body-lg lede" data-hero="sub">
            STAXIS runs the infrastructure 100+ Nigerian businesses depend on. That
            only works with engineers who take ownership seriously — and who&apos;d
            rather prevent the incident than be a hero during it.
          </p>
          <div className="page-ctas" data-hero="ctas">
            <a href={`mailto:${email}?subject=Open application — STAXIS`} className="btn btn-primary">
              Send an open application
              <ArrowIcon />
            </a>
            <Link href="/about" className="btn btn-ghost">
              About STAXIS
            </Link>
          </div>
        </div>
      </section>

      {/* Listed vacancies, managed from the admin area */}
      {roles.length > 0 && (
        <section id="open-roles">
          <div className="mk-container">
            <span className="eyebrow" data-reveal>Open roles</span>
            <h2 className="display-md">
              Join us as <span className="italic-hl">{roles.length === 1 ? "our " + roles[0].title : "one of these."}</span>
            </h2>
            <div className="roles-list">
              {roles.map((r) => (
                <div className="role-row" key={r.id} data-reveal>
                  <div>
                    <h3>
                      <Link href={`/careers/${r.slug}`}>{r.title}</Link>
                    </h3>
                    <p className="role-meta">
                      {r.department} · {r.location} · {WORK_MODE_LABEL[r.workMode]} · {EMPLOYMENT_LABEL[r.employmentType]}
                    </p>
                    <p>{r.summary}</p>
                  </div>
                  <Link href={`/careers/${r.slug}`} className="btn btn-ghost">
                    View role
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Openings */}
      <section>
        <div className="mk-container">
          <span className="eyebrow" data-reveal>{roles.length > 0 ? "Open applications" : "Open roles"}</span>
          {roles.length > 0 ? (
            <>
              <h2 className="display-md">
                Not seeing <span className="italic-hl">your role?</span>
              </h2>
              <p className="body-lg lede">
                We read every open application and reach out first to people already on
                file when a role opens. If any of the disciplines below is your work,
                send it in.
              </p>
            </>
          ) : (
            <>
              <h2 className="display-md">
                No listed vacancies <span className="italic-hl">right now.</span>
              </h2>
              <p className="body-lg lede">
                We&apos;d rather say that plainly than keep stale adverts up. We do read
                every open application, and we reach out first to people already on file
                when a role opens. If any of the disciplines below is your work, send it in.
              </p>
            </>
          )}

          <div className="roles-list">
            {DISCIPLINES.map((d) => (
              <div className="role-row" key={d.num} data-reveal>
                <div>
                  <h3>{d.title}</h3>
                  <p>{d.body}</p>
                </div>
                <a
                  href={`mailto:${email}?subject=Open application — ${encodeURIComponent(d.title)}`}
                  className="btn btn-ghost"
                >
                  Apply
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How we work */}
      <section>
        <div className="mk-container">
          <span className="eyebrow" data-reveal>How we work</span>
          <h2 className="display-md">
            What we actually <span className="italic-hl">expect.</span>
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

      {/* CTA */}
      <section className="cta">
        <div className="mk-container cta-inner" data-reveal>
          <span className="eyebrow on-dark">Get in touch</span>
          <h2 className="display-lg" style={{ marginTop: "20px" }}>
            Tell us what you <span>build.</span>
          </h2>
          <p>
            Send your CV and a short note on something you kept running that others
            would have let fail. That tells us more than a cover letter.
          </p>
          <div className="cta-ctas">
            <a href={`mailto:${email}?subject=Open application — STAXIS`} className="btn btn-primary">
              Email {email}
              <ArrowIcon />
            </a>
            <Link href="/contact" className="btn btn-ghost on-dark">
              Other ways to reach us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
