import type { Metadata } from "next";
import Link from "next/link";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { env } from "@/lib/env";

const FALLBACK: Metadata = {
  title: "NDPR compliance | STAXIS by ZDT",
  description:
    "How Zionstand Digital Technologies handles personal data under the Nigeria Data Protection Regulation (NDPR) and the Nigeria Data Protection Act — lawful basis, data subject rights, security, and breach response.",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("ndpr");
  return buildMetadata(seo, FALLBACK);
}

const RIGHTS = [
  { r: "Access", d: "Ask what personal data we hold about you and get a copy." },
  { r: "Rectification", d: "Have inaccurate or incomplete data corrected." },
  { r: "Erasure", d: "Ask us to delete your data where we have no lawful basis to keep it." },
  { r: "Restriction", d: "Ask us to pause processing while a concern is resolved." },
  { r: "Portability", d: "Receive your data in a structured, commonly used format." },
  { r: "Objection", d: "Object to processing carried out on the basis of legitimate interest." },
  { r: "Withdraw consent", d: "Withdraw consent at any time, where consent is the basis we rely on." },
];

export default function NdprPage() {
  const email = env.NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS;

  return (
    <div className="about-page legal-page">
      {/* data-hero-* drives the shared entrance timeline — see
          components/marketing/motion/useHeroIntro.ts */}
      <section className="ab-hero" data-hero-root>
        <div className="mk-container">
          <span className="eyebrow" data-hero="eyebrow">Legal</span>
          <h1 className="display-lg" data-hero-title>
            NDPR <span className="italic-hl accent">compliance.</span>
          </h1>
          <p className="body-lg lede" data-hero="sub">
            How we handle personal data under Nigerian data protection law — as a
            business, and as a processor acting for our clients.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="mk-container">
          <div className="draft-notice">
            <span aria-hidden="true">⚠️</span>
            <span>
              <b>Draft — pending legal review.</b> This statement describes our
              intended data-protection practices and is published for transparency.
              It is <b>not legal advice</b> and has not yet been reviewed by counsel
              or filed with the regulator. For a Data Processing Agreement or a
              formal compliance pack, email{" "}
              <a href={`mailto:${email}`} style={{ color: "var(--signal)", fontWeight: 500 }}>{email}</a>.
            </span>
          </div>

          <div className="legal-body">
            <h2>1. Who we are</h2>
            <p>
              Zionstand Digital Technologies (&ldquo;ZDT&rdquo;), operating the
              STAXIS managed service, is based in Lagos, Nigeria. We handle personal
              data in two capacities:
            </p>
            <ul>
              <li>
                <b>As a data controller</b> — for the personal data of our own
                customers, contacts, and website visitors.
              </li>
              <li>
                <b>As a data processor</b> — for personal data inside systems we
                manage on behalf of a client, processed only on that client&apos;s
                documented instructions.
              </li>
            </ul>

            <h2>2. Applicable law</h2>
            <p>
              We aim to align with the Nigeria Data Protection Regulation (NDPR) 2019
              and the Nigeria Data Protection Act (NDPA) 2023, as administered by the
              Nigeria Data Protection Commission (NDPC).
            </p>

            <h2>3. What we collect</h2>
            <ul>
              <li><b>Account data</b> — name, work email, phone number, company details, and role.</li>
              <li><b>Billing data</b> — subscription, invoice, and transaction records. Card details are handled by our payment processor; we do not store full card numbers.</li>
              <li><b>Support data</b> — tickets, messages, and attachments you send us.</li>
              <li><b>Audit data</b> — answers submitted through the public infrastructure audit.</li>
              <li><b>Technical data</b> — logs and monitoring necessary to keep managed systems secure and available.</li>
            </ul>

            <h2>4. Lawful basis</h2>
            <ul>
              <li><b>Contract</b> — to deliver the service you subscribed to.</li>
              <li><b>Legitimate interest</b> — to secure, monitor, and improve our services.</li>
              <li><b>Legal obligation</b> — to meet tax, accounting, and regulatory duties.</li>
              <li><b>Consent</b> — for marketing communications, which you can withdraw at any time.</li>
            </ul>

            <h2>5. How we protect it</h2>
            <ul>
              <li>Encryption in transit; access restricted to staff who need it for their role.</li>
              <li>Authentication with session controls, and separation between client environments.</li>
              <li>Monitoring and logging, with an escalation path for suspected incidents.</li>
              <li>Staff bound by confidentiality obligations.</li>
            </ul>

            <h2>6. Sharing and third parties</h2>
            <p>
              We do not sell personal data. We share it only with processors needed to
              run the service — for example payment processing, email delivery, hosting,
              and the productivity platforms we manage on your behalf. Each is expected
              to provide protections consistent with this statement.
            </p>

            <h2>7. Retention</h2>
            <p>
              We keep personal data only as long as needed for the purpose collected,
              or as required by law. Account and billing records are retained for the
              statutory period; support and audit records are retained while they
              remain operationally relevant and then deleted or anonymised.
            </p>

            <h2>8. Your rights</h2>
            <p>Subject to law, you may exercise the following rights free of charge:</p>
            <ul>
              {RIGHTS.map((x) => (
                <li key={x.r}><b>{x.r}</b> — {x.d}</li>
              ))}
            </ul>
            <p>
              To exercise any of these, email{" "}
              <a href={`mailto:${email}`} style={{ color: "var(--signal)", fontWeight: 500 }}>{email}</a>.
              We aim to respond within 30 days. If a request is made on behalf of a
              client whose systems we manage, we will refer it to that client as the
              controller.
            </p>

            <h2>9. Breach response</h2>
            <p>
              If we become aware of a personal data breach, we investigate immediately,
              contain it, and notify affected clients without undue delay, along with
              the regulator where the law requires it. Clients receive the facts we
              have, the impact, and the remediation steps taken.
            </p>

            <h2>10. Data Processing Agreements</h2>
            <p>
              Where we act as a processor, we can enter a Data Processing Agreement
              setting out scope, instructions, security measures, sub-processors, and
              breach obligations. Formal NDPR compliance reporting is also available as
              an add-on for managed clients.
            </p>

            <h2>11. Contact</h2>
            <p>
              For any data protection question, or to request our DPA, email{" "}
              <a href={`mailto:${email}`} style={{ color: "var(--signal)", fontWeight: 500 }}>{email}</a>{" "}
              or <Link href="/contact" style={{ color: "var(--signal)", fontWeight: 500 }}>get in touch</Link>.
              You also have the right to lodge a complaint with the Nigeria Data
              Protection Commission.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
