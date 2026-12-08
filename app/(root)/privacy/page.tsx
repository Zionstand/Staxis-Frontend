import type { Metadata } from "next";
import { fetchSeo, buildMetadata } from "@/lib/seo";

const BASE_URL = "https://staxis.zionstand.com";

const FALLBACK: Metadata = {
  title: "Privacy Policy",
  description:
    "Zionstand Digital Technologies Staxis Privacy Policy — how we collect, use, and protect your data.",
  alternates: {
    canonical: `${BASE_URL}/privacy`,
  },
  openGraph: {
    title: "Privacy Policy | Staxis by ZDT",
    description:
      "Zionstand Digital Technologies Staxis Privacy Policy — how we collect, use, and protect your data.",
    url: `${BASE_URL}/privacy`,
    images: [{ url: "/assets/images/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Staxis by ZDT",
    description:
      "Zionstand Digital Technologies Staxis Privacy Policy — how we collect, use, and protect your data.",
    images: ["/assets/images/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("privacy");
  return buildMetadata(seo, FALLBACK, `${BASE_URL}/privacy`);
}

// Styling lives entirely in these helpers + the hero, so the legal copy below
// is untouched. `.legal-body` is the shared prose treatment from
// app/(marketing)/(company)/company.css, also used by /sla and /ndpr.
const Section = ({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) => (
  <section>
    <h2>
      {number}. {title}
    </h2>
    {children}
  </section>
);

const TableWrapper = ({ children }: { children: React.ReactNode }) => (
  <div style={{ overflowX: "auto" }}>
    <table className="sla-table">{children}</table>
  </div>
);

const Th = ({ children }: { children: React.ReactNode }) => <th>{children}</th>;

const Td = ({ children }: { children: React.ReactNode }) => <td>{children}</td>;

export default function PrivacyPage() {
  return (
    <main className="about-page legal-page">
      {/* Hero */}
      <section className="ab-hero">
        <div className="mk-container">
          <span className="eyebrow">Legal</span>
          <h1 className="display-lg">
            Privacy <span className="italic-hl accent">policy.</span>
          </h1>
          <p className="body-lg lede">Zionstand Digital Technologies · Staxis</p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
              marginTop: 20,
              fontFamily: "var(--f-mono)",
              fontSize: 11,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "var(--text-mute-dark)",
            }}
          >
            <span>Effective 2 February 2026</span>
            <span>·</span>
            <span>Sub-processor list updated November 2026</span>
          </div>
        </div>
      </section>

      {/* Body */}
      <section style={{ paddingTop: 0 }}>
        <div className="mk-container legal-body">
          {/* Intro */}
          <p>
          This Privacy Policy ("Policy") explains how Zionstand Digital
          Technologies Limited ("ZDT", "we", "us", or "our") collects,
          processes, stores, and protects personal data when you use our Staxis
          managed digital-support service ("Service"). We are committed to
          protecting your privacy and handling your data transparently,
          lawfully, and in accordance with the Nigeria Data Protection Act 2023
          ("NDPA") and any other applicable data protection laws.
        </p>

        {/* 1 */}
        <Section number="1" title="About This Policy">
          <p>
            This Policy applies to all individuals whose personal data we
            process in connection with Staxis , including:
          </p>
          <ul>
            <li>
              <strong>Clients</strong> — organisations and businesses that
              subscribe to the Service.
            </li>
            <li>
              <strong>Authorised Users</strong> — employees, agents, or
              contractors of a Client who access Staxis on the Client&apos;s
              behalf.
            </li>
            <li>
              <strong>Visitors</strong> — individuals who visit our website
              (staxis.zionstand.com) without subscribing.
            </li>
          </ul>
          <p>
            By using the Service or our website, you acknowledge that you have
            read and understood this Policy.
          </p>
        </Section>

        {/* 2 */}
        <Section number="2" title="Who We Are">
          <p>
            <strong>Data Controller:</strong>
          </p>
          <p>
            Zionstand Digital Technologies Limited
            <br />
            RC Number: 7676055
            <br />
            Nigeria
          </p>
          <p>
            For all data-protection enquiries, contact our Data Protection
            Officer (DPO) at:{" "}
            <a
              href="mailto:staxis@zionstand.com"
              className="text-primary underline underline-offset-4"
            >
              staxis@zionstand.com
            </a>
          </p>
        </Section>

        {/* 3 */}
        <Section number="3" title="Data Protection Roles">
          <TableWrapper>
            <thead>
              <tr>
                <Th>Role</Th>
                <Th>Who</Th>
                <Th>Responsibility</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>
                  <strong>Data Controller</strong>
                </Td>
                <Td>ZDT</Td>
                <Td>
                  Determines the purposes and means of processing personal data
                  collected directly by ZDT (account management, billing,
                  communications).
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>Data Processor</strong>
                </Td>
                <Td>ZDT</Td>
                <Td>
                  Processes Client System Data strictly on the Client&apos;s
                  instructions under a Data Processing Agreement ("DPA").
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>Data Controller</strong>
                </Td>
                <Td>Client</Td>
                <Td>
                  Retains control over personal data held in the Client&apos;s
                  own systems; responsible for its own compliance.
                </Td>
              </tr>
            </tbody>
          </TableWrapper>
          <p>
            Where we act as a Processor, a separate DPA governs our obligations
            and is incorporated into the Staxis subscription agreement.
          </p>
        </Section>

        {/* 4 */}
        <Section number="4" title="What Personal Data We Collect">
          <TableWrapper>
            <thead>
              <tr>
                <Th>Category</Th>
                <Th>Examples</Th>
                <Th>Source</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>
                  <strong>Identity Data</strong>
                </Td>
                <Td>
                  Full name, job title, company name, business registration
                  number
                </Td>
                <Td>Provided by you during onboarding</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Contact Data</strong>
                </Td>
                <Td>
                  Business email address, business phone number, business
                  address
                </Td>
                <Td>Provided by you during onboarding or support requests</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Account Data</strong>
                </Td>
                <Td>
                  Username, hashed password, subscription plan, payment status
                </Td>
                <Td>Generated on account creation</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Financial Data</strong>
                </Td>
                <Td>
                  Paystack customer code, subscription code, transaction
                  reference, amount paid
                </Td>
                <Td>Paystack payment gateway</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Usage Data</strong>
                </Td>
                <Td>
                  Log-in timestamps, support ticket history, service usage
                  metrics
                </Td>
                <Td>Automatically collected via the platform</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Technical Data</strong>
                </Td>
                <Td>IP address, browser type, device identifiers, cookies</Td>
                <Td>Automatically collected via the website</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Communications Data</strong>
                </Td>
                <Td>Support messages, emails, chat logs</Td>
                <Td>Provided by you when contacting support</Td>
              </tr>
            </tbody>
          </TableWrapper>
          <p>
            We do <strong>not</strong> intentionally collect special categories
            of personal data (e.g. health, biometric, political, or religious
            data). If you inadvertently submit such data, please notify us
            immediately.
          </p>
        </Section>

        {/* 5 */}
        <Section number="5" title="Client System Data">
          <p>
            As part of delivering Staxis managed services (e.g. website
            maintenance, IT support, data intelligence), our technical staff may
            access systems, databases, or files that contain personal data
            belonging to a Client&apos;s own end-users ("Client System Data").
          </p>
          <ul>
            <li>
              We access Client System Data only to the extent necessary to
              provide the contracted service.
            </li>
            <li>
              We act solely as a Data Processor; the Client remains the Data
              Controller.
            </li>
            <li>
              We do not use Client System Data for our own purposes, share it
              with third parties (except sub-processors listed in Section 8), or
              retain it beyond the service engagement.
            </li>
            <li>
              All access is logged and subject to our security controls (Section
              9).
            </li>
          </ul>
        </Section>

        {/* 6 */}
        <Section number="6" title="How We Use Your Data">
          <TableWrapper>
            <thead>
              <tr>
                <Th>Purpose</Th>
                <Th>Legal Basis (NDPA)</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>Create and manage your Staxis account</Td>
                <Td>Contract performance</Td>
              </tr>
              <tr>
                <Td>Process payments and manage subscriptions</Td>
                <Td>Contract performance</Td>
              </tr>
              <tr>
                <Td>Deliver managed digital support services</Td>
                <Td>Contract performance</Td>
              </tr>
              <tr>
                <Td>Send service-related communications (tickets, invoices)</Td>
                <Td>Contract performance / Legitimate interest</Td>
              </tr>
              <tr>
                <Td>
                  Send marketing communications (new features, offers) opt-out
                  available
                </Td>
                <Td>Legitimate interest / Consent (where required)</Td>
              </tr>
              <tr>
                <Td>Comply with legal obligations (tax, audit)</Td>
                <Td>Legal obligation</Td>
              </tr>
              <tr>
                <Td>Prevent fraud and secure the platform</Td>
                <Td>Legitimate interest</Td>
              </tr>
              <tr>
                <Td>Improve the Service through analytics</Td>
                <Td>Legitimate interest</Td>
              </tr>
              <tr>
                <Td>Resolve disputes and enforce our Terms of Service</Td>
                <Td>Legitimate interest / Legal obligation</Td>
              </tr>
            </tbody>
          </TableWrapper>
          <p>
            We will not use your personal data in a manner that is incompatible
            with the purposes set out above.
          </p>
        </Section>

        {/* 7 */}
        <Section number="7" title="Legal Bases for Processing">
          <p>Under the NDPA, we rely on the following legal bases:</p>
          <ul>
            <li>
              <strong>Contract:</strong> Processing is necessary to perform the
              Staxis subscription agreement.
            </li>
            <li>
              <strong>Legal Obligation:</strong> Processing is required to
              comply with Nigerian law (e.g. FIRS tax records, CAMA
              obligations).
            </li>
            <li>
              <strong>Legitimate Interests:</strong> We process data for fraud
              prevention, platform security, and service improvement, provided
              our interests are not overridden by your rights.
            </li>
            <li>
              <strong>Consent:</strong> Where we rely on consent (e.g. optional
              marketing emails), you may withdraw it at any time without
              affecting the lawfulness of prior processing.
            </li>
          </ul>
        </Section>

        {/* 8 */}
        <Section number="8" title="Sharing & Sub-Processors">
          <p>
            We share personal data only where necessary. Current sub-processors
            and recipients:
          </p>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Recipient</Th>
                <Th>Purpose</Th>
                <Th>Location</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>
                  <strong>Paystack</strong>
                </Td>
                <Td>Payment processing and subscription management</Td>
                <Td>Nigeria / Global</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Flutterwave</strong>
                </Td>
                <Td>Payment processing for invoices (client portal)</Td>
                <Td>Nigeria / Global</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Neon (PostgreSQL)</strong>
                </Td>
                <Td>Cloud database hosting</Td>
                <Td>USA (AWS us-east-1 and us-east-2)</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Render</strong>
                </Td>
                <Td>Application hosting for the Staxis API and client portal</Td>
                <Td>USA (Oregon and Ohio)</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Vercel</strong>
                </Td>
                <Td>Hosting for the Staxis website and client portal pages</Td>
                <Td>USA / Global</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Cloudflare (R2, Turnstile)</strong>
                </Td>
                <Td>File and media storage (e.g. company logos, attachments) and bot protection on forms</Td>
                <Td>USA / Global</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Mailjet</strong>
                </Td>
                <Td>Transactional and service email delivery (Staxis app)</Td>
                <Td>France / EU</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Resend</strong>
                </Td>
                <Td>Invoice, reminder and monitoring email delivery (client portal)</Td>
                <Td>USA</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Jotform</strong>
                </Td>
                <Td>Support chat agent, loaded only if you choose to turn chat on</Td>
                <Td>USA</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Google</strong>
                </Td>
                <Td>Sign in with Google, if you choose it</Td>
                <Td>USA / Global</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Expo</strong>
                </Td>
                <Td>Push notifications to the mobile app</Td>
                <Td>USA</Td>
              </tr>
              <tr>
                <Td>
                  <strong>UptimeRobot</strong>
                </Td>
                <Td>Website uptime monitoring of services we manage for you (domain names and web addresses only)</Td>
                <Td>Outside Nigeria</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Make</strong>
                </Td>
                <Td>Automation of lead and audit-tool submissions</Td>
                <Td>Outside Nigeria</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Anthropic</strong>
                </Td>
                <Td>AI-assisted support drafting in the client portal, only for clients who have agreed to it</Td>
                <Td>USA</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Legal / regulatory authorities</strong>
                </Td>
                <Td>Compliance with court orders or statutory requests</Td>
                <Td>Nigeria</Td>
              </tr>
            </tbody>
          </TableWrapper>
          <p>
            We do not sell, rent, or trade your personal data to third parties
            for their own marketing purposes.
          </p>
        </Section>

        {/* 9 */}
        <Section number="9" title="Security Measures">
          <p>
            We implement appropriate technical and organisational measures to
            protect your personal data against unauthorised access, loss,
            destruction, or alteration, including:
          </p>
          <ul>
            <li>
              Encryption of data in transit (TLS 1.2+) and at rest (AES-256
              where applicable)
            </li>
            <li>
              HTTP-only, secure JWT cookies with short expiry (access tokens: 15
              minutes)
            </li>
            <li>
              Bcrypt hashing for all stored passwords (no plaintext passwords
              stored)
            </li>
            <li>Role-based access control (RBAC) limiting staff access</li>
            <li>Regular dependency and vulnerability scanning</li>
            <li>
              All third-party sub-processors vetted for their own security
              certifications
            </li>
          </ul>
          <p>
            Despite these measures, no internet transmission is 100% secure. If
            you suspect a data breach, contact us immediately at{" "}
            <a
              href="mailto:staxis@zionstand.com"
              className="text-primary underline underline-offset-4"
            >
              staxis@zionstand.com
            </a>
            .
          </p>
        </Section>

        {/* 10 */}
        <Section number="10" title="Data Retention">
          <TableWrapper>
            <thead>
              <tr>
                <Th>Data Category</Th>
                <Th>Retention Period</Th>
                <Th>Basis</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>Account and identity data</Td>
                <Td>Duration of subscription + 12 months after closure</Td>
                <Td>Contract / Legitimate interest</Td>
              </tr>
              <tr>
                <Td>Financial / transaction records</Td>
                <Td>7 years from transaction date</Td>
                <Td>Legal obligation (FIRS, CAMA)</Td>
              </tr>
              <tr>
                <Td>Support communications</Td>
                <Td>3 years from last interaction</Td>
                <Td>Legitimate interest (dispute resolution)</Td>
              </tr>
              <tr>
                <Td>Usage and technical logs</Td>
                <Td>90 days rolling</Td>
                <Td>Legitimate interest (security)</Td>
              </tr>
              <tr>
                <Td>Client System Data (as Processor)</Td>
                <Td>
                  Deleted or returned within 30 days of service termination
                </Td>
                <Td>Contractual obligation (DPA)</Td>
              </tr>
              <tr>
                <Td>Marketing consent records</Td>
                <Td>Until consent withdrawn + 12 months</Td>
                <Td>Consent</Td>
              </tr>
            </tbody>
          </TableWrapper>
          <p>
            Where we are required by law to retain data beyond these periods, we
            will do so and inform you accordingly.
          </p>
        </Section>

        {/* 11 */}
        <Section number="11" title="International Data Transfers">
          <p>
            Most of the sub-processors listed in Section 8 are located outside
            Nigeria. Where personal data is transferred
            internationally, we ensure adequate protection through:
          </p>
          <ul>
            <li>
              Standard Contractual Clauses (SCCs) or equivalent contractual
              safeguards
            </li>
            <li>
              Transfers only to jurisdictions recognised as adequate by the
              Nigerian Data Protection Commission ("NDPC"), or
            </li>
            <li>Explicit consent where the above mechanisms are unavailable</li>
          </ul>
          <p>
            Details of the safeguards applied to each transfer are available on
            request.
          </p>
        </Section>

        {/* 12 */}
        <Section number="12" title="Your Rights">
          <p>
            Under the NDPA, you have the following rights regarding your
            personal data:
          </p>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Right</Th>
                <Th>What It Means</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>
                  <strong>Access</strong>
                </Td>
                <Td>Request a copy of the personal data we hold about you.</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Rectification</strong>
                </Td>
                <Td>Ask us to correct inaccurate or incomplete data.</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Erasure</strong>
                </Td>
                <Td>
                  Request deletion of your data where there is no lawful reason
                  to retain it.
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>Restriction</strong>
                </Td>
                <Td>
                  Ask us to restrict processing while a dispute is being
                  resolved.
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>Portability</strong>
                </Td>
                <Td>
                  Receive your data in a structured, machine-readable format.
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>Objection</strong>
                </Td>
                <Td>
                  Object to processing based on legitimate interests or for
                  direct marketing.
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>Withdraw Consent</strong>
                </Td>
                <Td>
                  Withdraw consent at any time where processing relies on
                  consent.
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>Complaint</strong>
                </Td>
                <Td>
                  Lodge a complaint with the NDPC (ndpc.gov.ng) if you believe
                  your rights have been violated.
                </Td>
              </tr>
            </tbody>
          </TableWrapper>
          <p>
            To exercise any of these rights, email{" "}
            <a
              href="mailto:staxis@zionstand.com"
              className="text-primary underline underline-offset-4"
            >
              staxis@zionstand.com
            </a>{" "}
            with the subject line <strong>"Data Subject Request"</strong>. We
            will respond within 30 days. We may ask you to verify your identity
            before processing the request.
          </p>
        </Section>

        {/* 13 */}
        <Section number="13" title="Data Subjects of Clients">
          <p>
            If you are an individual whose personal data has been processed by
            ZDT on behalf of a Client (i.e. you are a customer or employee of
            one of our subscribers), please contact that Client directly as they
            are the Data Controller for your data.
          </p>
          <p>
            We will cooperate with Clients to fulfil data subject requests under
            the terms of our DPA.
          </p>
        </Section>

        {/* 14 */}
        <Section number="14" title="Cookies & Tracking Technologies">
          <TableWrapper>
            <thead>
              <tr>
                <Th>Cookie Type</Th>
                <Th>Purpose</Th>
                <Th>Duration</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>
                  <strong>Strictly Necessary</strong>
                </Td>
                <Td>
                  Authentication tokens (HTTP-only JWT access &amp; refresh
                  cookies) — required for platform functionality
                </Td>
                <Td>Session / 30 days</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Functional</strong>
                </Td>
                <Td>Remembering preferences (e.g. theme)</Td>
                <Td>Persistent (1 year)</Td>
              </tr>
              <tr>
                <Td>
                  <strong>Analytics</strong>
                </Td>
                <Td>
                  Measuring site usage and performance (anonymised where
                  possible)
                </Td>
                <Td>Up to 2 years</Td>
              </tr>
            </tbody>
          </TableWrapper>
          <p>
            Strictly necessary cookies are set without consent as they are
            essential to the Service. You can manage optional cookies through
            your browser settings; however, disabling certain cookies may affect
            platform functionality.
          </p>
        </Section>

        {/* 15 */}
        <Section number="15" title="Changes to This Policy">
          <p>
            We may update this Policy periodically to reflect changes in our
            practices, technology, legal requirements, or for other operational
            reasons. When we make material changes, we will:
          </p>
          <ul>
            <li>Update the "Last Reviewed" date at the top of this page</li>
            <li>
              Notify subscribed users via email at least 14 days before changes
              take effect (for material changes)
            </li>
            <li>Display a notice on the Staxis dashboard</li>
          </ul>
          <p>
            Continued use of the Service after the effective date constitutes
            acceptance of the updated Policy.
          </p>
        </Section>

        {/* 16 */}
        <Section number="16" title="Contact & Complaints">
          <p>
            For all privacy-related queries, requests, or complaints, please
            contact:
          </p>
          <div className="contact-box">
            <p className="subhead">
              Data Protection Officer
            </p>
            <p>
              Zionstand Digital Technologies Limited
            </p>
            <p>RC Number: 7676055, Nigeria</p>
            <a
              href="mailto:staxis@zionstand.com"
              className="text-primary underline underline-offset-4 font-medium"
            >
              staxis@zionstand.com
            </a>
          </div>
          <p className="mt-4">
            If you are unsatisfied with our response, you have the right to
            lodge a complaint with the{" "}
            <strong>Nigeria Data Protection Commission (NDPC)</strong> at{" "}
            <a
              href="https://ndpc.gov.ng"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline underline-offset-4"
            >
              ndpc.gov.ng
            </a>
            .
          </p>
        </Section>

          {/* Footer note */}
          <div
            style={{
              borderTop: "1px solid var(--line-dark)",
              paddingTop: 28,
              marginTop: 40,
              fontSize: 13,
              color: "var(--text-mute-dark)",
              textAlign: "center",
            }}
          >
            © {new Date().getFullYear()} Zionstand Digital Technologies Limited.
            All rights reserved.
            <br />
            This Policy is governed by the laws of the Federal Republic of
            Nigeria.
          </div>
        </div>
      </section>
    </main>
  );
}
