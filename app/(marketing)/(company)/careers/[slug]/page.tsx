import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { env } from "@/lib/env";
import { ArrowIcon } from "@/components/marketing/ArrowIcon";
import { EMPLOYMENT_LABEL, WORK_MODE_LABEL, fetchRole } from "@/lib/careers-api";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const role = await fetchRole(slug);
  if (!role) return { title: "Role not found | STAXIS by ZDT", robots: { index: false } };
  return {
    title: `${role.title} | Careers | STAXIS by ZDT`,
    description: role.summary,
  };
}

const EMPLOYMENT_SCHEMA = {
  FULL_TIME: "FULL_TIME",
  PART_TIME: "PART_TIME",
  CONTRACT: "CONTRACTOR",
  INTERNSHIP: "INTERN",
} as const;

export default async function RolePage({ params }: { params: Params }) {
  const { slug } = await params;
  const role = await fetchRole(slug);
  if (!role) notFound();

  const email = role.applyEmail ?? env.NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS;
  const apply = `mailto:${email}?subject=${encodeURIComponent(`Application: ${role.title}`)}`;
  const paragraphs = role.description.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  // Lets search engines show the role as a job listing.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: role.title,
    description: role.description,
    datePosted: role.publishedAt ?? role.createdAt,
    ...(role.closesAt ? { validThrough: role.closesAt } : {}),
    employmentType: EMPLOYMENT_SCHEMA[role.employmentType],
    hiringOrganization: { "@type": "Organization", name: "Zionstand Digital Technologies" },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: role.location, addressCountry: "NG" },
    },
    ...(role.workMode === "REMOTE" ? { jobLocationType: "TELECOMMUTE" } : {}),
  };

  return (
    <div className="about-page">
      <section className="ab-hero" data-hero-root>
        <div className="mk-container">
          <Link href="/careers" className="eyebrow" data-hero="eyebrow">
            ← All roles
          </Link>
          <h1 className="display-lg" data-hero-title>
            {role.title}
          </h1>
          <p className="role-meta">
            {role.department} · {role.location} · {WORK_MODE_LABEL[role.workMode]} · {EMPLOYMENT_LABEL[role.employmentType]}
            {role.closesAt
              ? ` · Apply by ${new Date(role.closesAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`
              : ""}
          </p>
          <p className="body-lg lede" data-hero="sub">
            {role.summary}
          </p>
          <div className="page-ctas" data-hero="ctas">
            <a href={apply} className="btn btn-primary">
              Apply for this role
              <ArrowIcon />
            </a>
          </div>
        </div>
      </section>

      <section>
        <div className="mk-container role-detail">
          <div className="role-detail-body">
            {paragraphs.map((p, i) => (
              <p key={i} className="body-lg">
                {p}
              </p>
            ))}
            {role.responsibilities.length > 0 && (
              <>
                <h2 className="display-sm">What you will do</h2>
                <ul>
                  {role.responsibilities.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </>
            )}
            {role.requirements.length > 0 && (
              <>
                <h2 className="display-sm">What we are looking for</h2>
                <ul>
                  {role.requirements.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </>
            )}
            <p className="body-lg">
              To apply, email <a href={apply}>{email}</a> with your CV and a short note on something
              you kept running that others would have let fail.
            </p>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}
