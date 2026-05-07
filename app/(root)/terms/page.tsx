import type { Metadata } from "next";

const BASE_URL = "https://staxis.zionstand.com";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Zionstand Digital Technologies Staxis Terms of Service — the rules and conditions governing your use of our managed digital-support platform.",
  alternates: {
    canonical: `${BASE_URL}/terms`,
  },
  openGraph: {
    title: "Terms of Service | Staxis by ZDT",
    description:
      "Zionstand Digital Technologies Staxis Terms of Service — the rules and conditions governing your use of our managed digital-support platform.",
    url: `${BASE_URL}/terms`,
    images: [{ url: "/assets/images/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Service | Staxis by ZDT",
    description:
      "Zionstand Digital Technologies Staxis Terms of Service — the rules and conditions governing your use of our managed digital-support platform.",
    images: ["/assets/images/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const Section = ({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) => (
  <section className="mb-10">
    <h2 className="text-xl font-bold text-slate-900 mb-4">
      {number}. {title}
    </h2>
    <div className="space-y-3 text-slate-600 leading-relaxed">{children}</div>
  </section>
);

const TableWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="overflow-x-auto rounded-lg border border-slate-200 my-4">
    <table className="w-full text-sm text-left">{children}</table>
  </div>
);

const Th = ({ children }: { children: React.ReactNode }) => (
  <th className="px-4 py-3 bg-slate-50 font-semibold text-slate-700 border-b border-slate-200 whitespace-nowrap">
    {children}
  </th>
);

const Td = ({ children }: { children: React.ReactNode }) => (
  <td className="px-4 py-3 text-slate-600 border-b border-slate-100 align-top">
    {children}
  </td>
);

export default function TermsPage() {
  return (
    <main className="bg-white">
      {/* Hero */}
      <div className="bg-slate-900 text-white py-16 px-4">
        <div className="container">
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-400 mb-3">
            Legal
          </p>
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            Terms of Service
          </h1>
          <p className="text-slate-400 text-lg">
            Zionstand Digital Technologies | Staxis
          </p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-400">
            <span>
              <span className="font-semibold text-white">Effective Date:</span>{" "}
              1 February 2025
            </span>
            <span>·</span>
            <span>
              <span className="font-semibold text-white">Last Reviewed:</span>{" "}
              February 2026
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="container py-14">
        {/* Intro */}
        <p className="text-slate-600 leading-relaxed mb-10">
          These Terms of Service (&quot;Terms&quot;) constitute a legally
          binding agreement between you (&quot;Client&quot; or &quot;you&quot;)
          and Zionstand Digital Technologies Limited (&quot;ZDT&quot;,
          &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), governing your
          access to and use of the Staxis managed digital-support platform and
          all associated services (&quot;Service&quot;). By creating an account,
          subscribing to a plan, or otherwise using the Service, you confirm
          that you have read, understood, and agree to be bound by these Terms
          and our{" "}
          <a
            href="/privacy"
            className="text-primary underline underline-offset-4"
          >
            Privacy Policy
          </a>
          .
        </p>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-10 text-sm text-amber-800">
          <strong>Important:</strong> If you are accepting these Terms on behalf
          of an organisation, you represent that you have authority to bind that
          organisation to these Terms. If you do not have such authority, you
          must not use the Service.
        </div>

        {/* 1 */}
        <Section number="1" title="Definitions">
          <p>In these Terms, the following words have the meanings below:</p>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Term</Th>
                <Th>Meaning</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>
                  <strong>&quot;Service&quot;</strong>
                </Td>
                <Td>
                  The Staxis platform and all managed digital-support services
                  (website care, IT support, data intelligence) provided by ZDT
                  under a subscription plan.
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>&quot;Client&quot;</strong>
                </Td>
                <Td>
                  Any organisation or individual who subscribes to a Staxis
                  plan.
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>&quot;Authorised User&quot;</strong>
                </Td>
                <Td>
                  An employee, agent, or contractor permitted by the Client to
                  access the platform on the Client&apos;s behalf.
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>&quot;Subscription Period&quot;</strong>
                </Td>
                <Td>
                  The billing cycle selected by the Client: monthly, quarterly,
                  or annually.
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>&quot;Client Materials&quot;</strong>
                </Td>
                <Td>
                  Any content, data, code, assets, or intellectual property
                  supplied by the Client to ZDT for the purposes of delivering
                  the Service.
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>&quot;Deliverables&quot;</strong>
                </Td>
                <Td>
                  Work product created by ZDT specifically for the Client under
                  the Service (e.g. website updates, reports, configurations).
                </Td>
              </tr>
            </tbody>
          </TableWrapper>
        </Section>

        {/* 2 */}
        <Section number="2" title="Eligibility">
          <p>To use the Service you must:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Be at least 18 years of age.</li>
            <li>
              Be a duly registered business entity or an individual acting in a
              commercial capacity.
            </li>
            <li>
              Have the legal capacity to enter into a binding agreement under
              the laws of the Federal Republic of Nigeria.
            </li>
            <li>
              Not be prohibited from using the Service under any applicable law
              or regulation.
            </li>
          </ul>
          <p>
            By using the Service, you represent and warrant that you meet all of
            the above eligibility requirements.
          </p>
        </Section>

        {/* 3 */}
        <Section number="3" title="Account Registration & Security">
          <p>
            To access the Service, you must register for a Staxis account during
            our onboarding flow. You agree to:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              Provide accurate, current, and complete information about yourself
              and your organisation.
            </li>
            <li>
              Keep your account credentials confidential and not share your
              password with any person who is not an Authorised User.
            </li>
            <li>
              Notify us immediately at{" "}
              <a
                href="mailto:staxis@zionstand.com"
                className="text-primary underline underline-offset-4"
              >
                staxis@zionstand.com
              </a>{" "}
              if you suspect any unauthorised access to your account.
            </li>
            <li>
              Accept responsibility for all activity that occurs under your
              account.
            </li>
          </ul>
          <p>
            We reserve the right to suspend or terminate accounts where we
            reasonably believe that account security has been compromised or
            that false information was provided during registration.
          </p>
        </Section>

        {/* 4 */}
        <Section number="4" title="Description of Services">
          <p>
            Staxis provides managed digital-support services organised into
            three tracks:
          </p>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Track</Th>
                <Th>Service Area</Th>
                <Th>Example Deliverables</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>
                  <strong>Track 1</strong>
                </Td>
                <Td>Web &amp; Digital Care</Td>
                <Td>
                  Website maintenance, performance monitoring, content updates,
                  security patching
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>Track 2</strong>
                </Td>
                <Td>IT Infrastructure &amp; Support</Td>
                <Td>
                  Remote helpdesk, device management, network monitoring,
                  software licensing
                </Td>
              </tr>
              <tr>
                <Td>
                  <strong>Track 3</strong>
                </Td>
                <Td>Data Intelligence</Td>
                <Td>
                  Data analytics, reporting dashboards, data pipeline
                  management, business insights
                </Td>
              </tr>
            </tbody>
          </TableWrapper>
          <p>
            The specific features and scope of your subscription are determined
            by the plan you select at onboarding. ZDT reserves the right to
            modify, add, or remove features from any plan with 30 days&apos;
            written notice to affected Clients.
          </p>
        </Section>

        {/* 5 */}
        <Section number="5" title="Subscription Plans & Billing">
          <h3 className="font-semibold text-slate-800 text-base">5.1 Plans</h3>
          <p>
            You select one plan per track during onboarding. Plan prices,
            features, and response times are as published on the Staxis platform
            at the time of subscription.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            5.2 Billing Cycles & Discounts
          </h3>
          <TableWrapper>
            <thead>
              <tr>
                <Th>Billing Cycle</Th>
                <Th>Discount</Th>
                <Th>Payment Type</Th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <Td>Monthly</Td>
                <Td>None</Td>
                <Td>
                  Recurring auto-renewed via Paystack (single-plan subscriptions
                  only)
                </Td>
              </tr>
              <tr>
                <Td>Quarterly (3 months)</Td>
                <Td>5% off</Td>
                <Td>One-time upfront payment no auto-renewal</Td>
              </tr>
              <tr>
                <Td>Annually (12 months)</Td>
                <Td>10% off</Td>
                <Td>One-time upfront payment no auto-renewal</Td>
              </tr>
            </tbody>
          </TableWrapper>
          <p>
            Discounts are applied to the total period amount and shown clearly
            before payment. All prices are in Nigerian Naira (₦) and are
            exclusive of VAT unless otherwise stated.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            5.3 Setup Fees
          </h3>
          <p>
            Certain plans carry a one-time setup fee payable at the time of
            initial subscription. Setup fees are non-refundable and are
            displayed on the plan selection screen before purchase.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            5.4 Auto-Renewal
          </h3>
          <p>
            Monthly subscriptions for a single plan are processed via Paystack
            recurring billing and will auto-renew at the end of each billing
            period unless cancelled at least 5 business days before the renewal
            date. Quarterly and annual subscriptions do not auto-renew; you will
            be notified before expiry to manually renew.
          </p>
        </Section>

        {/* 6 */}
        <Section number="6" title="Payment Terms">
          <ul className="list-disc pl-6 space-y-2">
            <li>
              All payments are processed through Paystack, a PCI-DSS compliant
              payment gateway. We do not store your card details.
            </li>
            <li>
              Payment is due in full at the start of each Subscription Period.
              Access to the Service is contingent on successful payment.
            </li>
            <li>
              If a recurring payment fails, we will notify you by email and
              allow a 5-business-day grace period. If payment is not received
              within the grace period, your account may be suspended.
            </li>
            <li>
              All amounts are stated in NGN. ZDT bears no responsibility for
              currency conversion charges imposed by your bank or card issuer.
            </li>
            <li>
              Receipts and invoices are available for download from your Staxis
              dashboard.
            </li>
          </ul>
        </Section>

        {/* 7 */}
        <Section number="7" title="Cancellation & Refund Policy">
          <h3 className="font-semibold text-slate-800 text-base">
            7.1 Cancellation
          </h3>
          <p>
            You may cancel your subscription at any time by contacting us at{" "}
            <a
              href="mailto:staxis@zionstand.com"
              className="text-primary underline underline-offset-4"
            >
              staxis@zionstand.com
            </a>
            . Cancellation takes effect at the end of the current Subscription
            Period; you will continue to have access to the Service until that
            date.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            7.2 Refunds
          </h3>
          <p>
            Due to the nature of managed digital services, all payments are{" "}
            <strong>non-refundable</strong> except in the following
            circumstances:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              <strong>Duplicate payment:</strong> A full refund will be issued
              for any verified duplicate transaction.
            </li>
            <li>
              <strong>Service unavailability:</strong> If Staxis experiences
              unscheduled downtime exceeding 72 consecutive hours due to our
              failure, a pro-rata credit will be applied to your next billing
              period.
            </li>
            <li>
              <strong>Billing error:</strong> If we charge you an incorrect
              amount, we will refund the difference within 10 business days of
              the error being confirmed.
            </li>
          </ul>
          <p>Setup fees are non-refundable under all circumstances.</p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            7.3 Refund Process
          </h3>
          <p>
            Approved refunds are processed via Paystack back to the original
            payment method within 10–15 business days, subject to your
            bank&apos;s processing times.
          </p>
        </Section>

        {/* 8 */}
        <Section number="8" title="Acceptable Use Policy">
          <p>You agree not to use the Service to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              Violate any applicable law, regulation, or third-party rights.
            </li>
            <li>
              Upload, transmit, or store content that is unlawful, defamatory,
              obscene, fraudulent, or harmful.
            </li>
            <li>
              Attempt to gain unauthorised access to any system, network, or
              data including ZDT&apos;s own infrastructure.
            </li>
            <li>
              Introduce viruses, malware, or any other harmful code into the
              platform.
            </li>
            <li>
              Reverse-engineer, decompile, or disassemble any component of the
              Service.
            </li>
            <li>
              Resell, sublicense, or commercialise the Service without our prior
              written consent.
            </li>
            <li>
              Use the Service in a manner that places an unreasonable load on
              our infrastructure.
            </li>
            <li>
              Impersonate any person or entity or falsely represent your
              affiliation.
            </li>
          </ul>
          <p>
            Breach of this Acceptable Use Policy may result in immediate
            suspension or termination of your account without refund.
          </p>
        </Section>

        {/* 9 */}
        <Section number="9" title="Intellectual Property Rights">
          <h3 className="font-semibold text-slate-800 text-base">
            9.1 ZDT Intellectual Property
          </h3>
          <p>
            The Staxis platform, its underlying software, design, trademarks,
            and all ZDT-created content are the exclusive intellectual property
            of Zionstand Digital Technologies Limited. These Terms do not grant
            you any ownership rights in the Service; you receive only a limited,
            non-exclusive, non-transferable licence to access and use it during
            your Subscription Period.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            9.2 Client Materials
          </h3>
          <p>
            You retain full ownership of all Client Materials. By providing
            Client Materials to ZDT, you grant us a limited licence to use,
            process, and reproduce those materials solely to the extent
            necessary to deliver the Service.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            9.3 Deliverables
          </h3>
          <p>
            Upon full payment, ownership of Deliverables created specifically
            for you transfers to you, except for any ZDT tools, frameworks, or
            pre-existing components embedded in the Deliverable, which remain
            the property of ZDT and are licensed to you on a perpetual,
            royalty-free basis for use with the Deliverable.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            9.4 Feedback
          </h3>
          <p>
            Any suggestions, feedback, or ideas you provide about the Service
            may be used by ZDT without restriction or compensation to you.
          </p>
        </Section>

        {/* 10 */}
        <Section number="10" title="Confidentiality">
          <p>
            Each party may receive confidential information belonging to the
            other party in connection with the Service (&quot;Confidential
            Information&quot;). Each party agrees to:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              Keep the other party&apos;s Confidential Information strictly
              confidential.
            </li>
            <li>
              Not disclose it to any third party without prior written consent,
              except to employees or sub-contractors who need to know it to
              deliver the Service and who are bound by equivalent
              confidentiality obligations.
            </li>
            <li>Use it only for the purposes of this agreement.</li>
          </ul>
          <p>
            This obligation does not apply to information that: (a) is or
            becomes publicly known through no breach of this clause; (b) was
            already known to the receiving party; (c) is required to be
            disclosed by law or court order (in which case prompt notice will be
            given where permissible).
          </p>
        </Section>

        {/* 11 */}
        <Section number="11" title="Service Levels & Availability">
          <h3 className="font-semibold text-slate-800 text-base">
            11.1 Target Uptime
          </h3>
          <p>
            We target 99% platform uptime per calendar month, excluding
            scheduled maintenance windows (of which at least 48 hours&apos;
            notice will be given) and events beyond our reasonable control.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            11.2 Response Times
          </h3>
          <p>
            Response times for support tickets depend on your plan tier and are
            published on the Staxis platform. Response times are targets, not
            guarantees, and refer to business hours (Monday–Friday, 08:00–18:00
            WAT) unless otherwise stated.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            11.3 Scheduled Maintenance
          </h3>
          <p>
            We may perform scheduled maintenance that temporarily affects
            availability. We will notify you at least 48 hours in advance via
            email or in-app notification. Emergency maintenance may be performed
            with shorter or no notice if required to protect security or
            stability.
          </p>
        </Section>

        {/* 12 */}
        <Section number="12" title="Data & Privacy">
          <p>
            Our collection and use of personal data is governed by our{" "}
            <a
              href="/privacy"
              className="text-primary underline underline-offset-4"
            >
              Privacy Policy
            </a>
            , which is incorporated into these Terms by reference. Where ZDT
            processes personal data on your behalf as a Data Processor, the
            terms of the Data Processing Agreement (&quot;DPA&quot;) attached to
            your subscription agreement apply.
          </p>
          <p>
            You are responsible for ensuring that you have the necessary rights
            and consents to share any personal data with ZDT for the purpose of
            delivering the Service.
          </p>
        </Section>

        {/* 13 */}
        <Section number="13" title="Third-Party Services">
          <p>
            The Service integrates with or relies on third-party services
            including Paystack (payments), AWS S3 (file storage), Neon
            (database), Mailjet (email), and Jotform (support chat). Your use of
            these services is subject to their own terms and privacy policies.
          </p>
          <p>
            ZDT is not responsible for any downtime, data loss, or other
            failures caused by third-party services, except where we have agreed
            otherwise in writing.
          </p>
        </Section>

        {/* 14 */}
        <Section number="14" title="Disclaimer of Warranties">
          <p>
            The Service is provided on an &quot;as is&quot; and &quot;as
            available&quot; basis. To the fullest extent permitted by law, ZDT
            expressly disclaims all warranties whether express, implied,
            statutory, or otherwise including any implied warranties of
            merchantability, fitness for a particular purpose, and
            non-infringement.
          </p>
          <p>
            We do not warrant that: (a) the Service will be uninterrupted,
            error-free, or secure at all times; (b) any errors will be
            corrected; or (c) the Service will meet your specific business
            requirements.
          </p>
        </Section>

        {/* 15 */}
        <Section number="15" title="Limitation of Liability">
          <p>To the maximum extent permitted by Nigerian law:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              ZDT shall not be liable for any indirect, incidental, special,
              consequential, or punitive damages, including loss of profits,
              data, goodwill, or business opportunity, even if advised of the
              possibility of such damages.
            </li>
            <li>
              ZDT&apos;s total aggregate liability to you for all claims arising
              under or in connection with these Terms shall not exceed the total
              fees paid by you to ZDT in the{" "}
              <strong>three (3) months immediately preceding</strong> the event
              giving rise to the claim.
            </li>
          </ul>
          <p>
            Nothing in these Terms limits or excludes liability for: (a) death
            or personal injury caused by negligence; (b) fraud or fraudulent
            misrepresentation; or (c) any other liability that cannot be
            excluded by law.
          </p>
        </Section>

        {/* 16 */}
        <Section number="16" title="Indemnification">
          <p>
            You agree to indemnify, defend, and hold harmless ZDT and its
            officers, directors, employees, and agents from and against any
            claims, damages, losses, liabilities, costs, and expenses (including
            reasonable legal fees) arising out of or related to:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Your breach of these Terms.</li>
            <li>Your violation of any applicable law or third-party right.</li>
            <li>
              Your use or misuse of the Service, including any content you
              submit.
            </li>
            <li>
              Any claim that Client Materials infringe a third party&apos;s
              intellectual property rights.
            </li>
          </ul>
        </Section>

        {/* 17 */}
        <Section number="17" title="Termination">
          <h3 className="font-semibold text-slate-800 text-base">
            17.1 By You
          </h3>
          <p>
            You may terminate your subscription at any time by contacting us.
            Termination takes effect at the end of the current Subscription
            Period. No refunds are issued for the unused portion of a prepaid
            period.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            17.2 By ZDT
          </h3>
          <p>We may suspend or terminate your account immediately if:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>You breach any material provision of these Terms.</li>
            <li>
              Payment remains outstanding for more than 10 business days after
              the due date.
            </li>
            <li>
              We reasonably suspect fraudulent, illegal, or abusive use of the
              Service.
            </li>
            <li>We are required to do so by law or a regulatory authority.</li>
          </ul>
          <p>
            We may also terminate the Service with 30 days&apos; written notice
            if we decide to discontinue it entirely.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            17.3 Effect of Termination
          </h3>
          <p>
            On termination: (a) all licences granted to you under these Terms
            cease; (b) you must immediately stop using the Service; (c) each
            party must return or destroy the other&apos;s Confidential
            Information. ZDT will make Client data available for export for 30
            days post-termination, after which it will be securely deleted per
            our Privacy Policy.
          </p>
        </Section>

        {/* 18 */}
        <Section number="18" title="Force Majeure">
          <p>
            Neither party shall be liable for any failure or delay in
            performance resulting from causes beyond its reasonable control,
            including acts of God, natural disasters, war, terrorism, civil
            unrest, government actions, internet or power outages, or failure of
            third-party services. The affected party must notify the other as
            soon as practicable and use reasonable efforts to minimise the
            impact.
          </p>
        </Section>

        {/* 19 */}
        <Section number="19" title="Governing Law & Dispute Resolution">
          <h3 className="font-semibold text-slate-800 text-base">
            19.1 Governing Law
          </h3>
          <p>
            These Terms are governed by and construed in accordance with the
            laws of the Federal Republic of Nigeria, without regard to conflict
            of law principles.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            19.2 Informal Resolution
          </h3>
          <p>
            Before initiating formal proceedings, you agree to contact us at{" "}
            <a
              href="mailto:staxis@zionstand.com"
              className="text-primary underline underline-offset-4"
            >
              staxis@zionstand.com
            </a>{" "}
            and give us 30 days to resolve the dispute informally.
          </p>

          <h3 className="font-semibold text-slate-800 text-base mt-4">
            19.3 Jurisdiction
          </h3>
          <p>
            If the dispute is not resolved informally, both parties submit to
            the exclusive jurisdiction of the courts of the Federal Republic of
            Nigeria.
          </p>
        </Section>

        {/* 20 */}
        <Section number="20" title="Changes to These Terms">
          <p>
            We may update these Terms from time to time. When we make material
            changes, we will:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              Update the &quot;Last Reviewed&quot; date at the top of this page.
            </li>
            <li>
              Notify you by email at least 14 days before the changes take
              effect.
            </li>
            <li>Display a notice on your Staxis dashboard.</li>
          </ul>
          <p>
            Your continued use of the Service after the effective date of the
            revised Terms constitutes your acceptance. If you do not agree to
            the updated Terms, you must stop using the Service and cancel your
            subscription before the effective date.
          </p>
        </Section>

        {/* 21 */}
        <Section number="21" title="General Provisions">
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Entire Agreement:</strong> These Terms (together with the
              Privacy Policy, DPA, and any order form or subscription
              confirmation) constitute the entire agreement between the parties
              and supersede all prior agreements relating to the Service.
            </li>
            <li>
              <strong>Severability:</strong> If any provision is found to be
              unenforceable, it will be modified to the minimum extent necessary
              to make it enforceable, and the remaining provisions continue in
              full force.
            </li>
            <li>
              <strong>Waiver:</strong> Our failure to enforce any right under
              these Terms shall not be deemed a waiver of that right.
            </li>
            <li>
              <strong>Assignment:</strong> You may not assign your rights or
              obligations under these Terms without our written consent. We may
              assign our rights to an affiliate or in connection with a merger
              or acquisition.
            </li>
            <li>
              <strong>No Partnership:</strong> Nothing in these Terms creates a
              partnership, employment, or agency relationship between the
              parties.
            </li>
            <li>
              <strong>Notices:</strong> Notices to ZDT must be sent by email to{" "}
              <a
                href="mailto:staxis@zionstand.com"
                className="text-primary underline underline-offset-4"
              >
                staxis@zionstand.com
              </a>
              . Notices to you will be sent to the email address on your Staxis
              account.
            </li>
          </ul>
        </Section>

        {/* 22 */}
        <Section number="22" title="Contact Us">
          <p>For any questions about these Terms, please contact:</p>
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 space-y-2">
            <p className="font-semibold text-slate-800">
              Zionstand Digital Technologies Limited
            </p>
            <p className="text-slate-600">RC Number: 7676055, Nigeria</p>
            <div className="flex flex-col gap-1">
              <a
                href="mailto:staxis@zionstand.com"
                className="text-primary underline underline-offset-4 font-medium"
              >
                staxis@zionstand.com
              </a>
              <a
                href="mailto:staxis@zionstand.com"
                className="text-primary underline underline-offset-4 font-medium"
              >
                staxis@zionstand.com
              </a>
            </div>
          </div>
        </Section>

        {/* Footer note */}
        <div className="border-t border-slate-200 pt-8 mt-4 text-sm text-slate-400 text-center">
          © {new Date().getFullYear()} Zionstand Digital Technologies Limited.
          All rights reserved.
          <br />
          These Terms are governed by the laws of the Federal Republic of
          Nigeria.
        </div>
      </div>
    </main>
  );
}
