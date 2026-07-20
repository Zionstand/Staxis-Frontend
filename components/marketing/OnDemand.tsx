type OdCard = { num: string; title: string; desc: string; price: string };

const CARDS: OdCard[] = [
  { num: "OD-01 · Setup", title: "Microsoft 365 tenant setup and hardening", desc: "New tenant configured to security baseline. Users provisioned, MFA enforced, email security (SPF/DKIM/DMARC), backup enabled, admin roles right-sized.", price: "₦150k" },
  { num: "OD-02 · Migration", title: "Email migration with SPF, DKIM, DMARC baseline", desc: "Move email between platforms (Google, Microsoft, cPanel, Zoho) without downtime. Historical mail preserved. Deliverability configured properly.", price: "₦180k" },
  { num: "OD-03 · Migration", title: "Domain and DNS migration", desc: "Registrar transfer, DNS setup with proper records, SSL provisioning, sub-domain planning. Zero visible downtime for users.", price: "₦75k" },
  { num: "OD-04 · Assurance", title: "Cybersecurity health check", desc: "Full posture assessment: endpoints, email, cloud, users. Threat exposure report with prioritised remediation roadmap and effort estimates.", price: "₦180k" },
  { num: "OD-05 · Compliance", title: "NDPR compliance audit and gap analysis", desc: "Assessment against Nigeria Data Protection Act 2023. Gap register, prioritised remediation plan, template policies. Ready for NDPB inquiry.", price: "₦250k" },
  { num: "OD-06 · Compliance", title: "Vendor security questionnaire response", desc: "Enterprise client asking you to answer a 150-question security questionnaire. We answer it properly, with policy references, so you close the deal.", price: "₦150k" },
  { num: "OD-07 · Strategy", title: "Business systems audit and 12-month IT roadmap", desc: "End-to-end review of tools, spend, security, data flow. You get a clear map of what to keep, drop, add, and consolidate, sequenced across a year.", price: "₦300k" },
  { num: "OD-08 · Setup", title: "SharePoint, Teams, and SSO setup", desc: "Site architecture, permissions model, external sharing rules, SSO with your identity provider. Turnkey collaboration for teams under 100.", price: "₦200k" },
  { num: "OD-09 · Analytics", title: "Analytics dashboard build", desc: "Executive dashboard from your existing data sources: sales, marketing, finance, ops. Up to 5 report pages, with a walkthrough for your team.", price: "₦250k" },
  { num: "OD-10 · Advisory", title: "vCIO strategy sprint (5 days)", desc: "A senior technology advisor embedded with your leadership for a week. Board-ready output: strategy, budget, roadmap, org design.", price: "₦450k" },
  { num: "OD-11 · Enablement", title: "AI-for-SMEs workshop (half day)", desc: "On-site or remote workshop for your team. Live tools, real prompts, department-specific playbooks. They leave using AI on Monday morning.", price: "₦300k" },
  { num: "OD-12 · Performance", title: "Website performance audit and tuning", desc: "Core Web Vitals, speed, security, SEO fundamentals. Written report plus 20 hours of tuning to implement the priority fixes.", price: "₦120k" },
];

export function OnDemand() {
  return (
    <section className="ondemand" id="ondemand">
      <div className="mk-container">
        <div className="ondemand-header">
          <div>
            <span className="eyebrow">On-demand catalog</span>
            <h2 className="display-lg">
              One-off projects. <span className="italic-hl">Fixed price.</span> No
              retainer required.
            </h2>
          </div>
          <p className="body-lg">
            You know what you need. We scope, deliver, document, and hand over.
            Optional retainer if you want us to keep running it.
          </p>
        </div>

        <div className="ondemand-grid">
          {CARDS.map((c) => (
            <div className="od-card" key={c.num}>
              <div className="od-num">{c.num}</div>
              <h4>{c.title}</h4>
              <p>{c.desc}</p>
              <div className="od-foot">
                <div className="od-price">
                  <span className="from">From</span>
                  {c.price}
                </div>
                <span className="od-link">Scope</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
