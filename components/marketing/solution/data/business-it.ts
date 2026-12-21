// EDITORIAL COPY + FALLBACK.
// The plan tiers, prices, per-plan feature lists, the comparison table, the
// hero subtitle/price pills, and the related-track cards are OVERWRITTEN at
// request time by the live plan catalogue (Track / Plan / TrackFeature) via
// getSolutionData() in lib/solution-api.ts — edit those at /a/plans, not here.
// Everything else on this page (headline, live-ops panel, use cases, client
// story, add-ons, FAQ, CTA) has no database representation and IS edited here.
// The whole file renders as-is only when the backend is unreachable.
import type { SolutionData } from "../types";

export const businessIt: SolutionData = {
  breadcrumb: "Business IT Management",

  hero: {
    trackNum: "Track 01",
    layerLabel: "Infrastructure Layer",
    h1Line1: "A full IT department.",
    h1Accent: "Without the payroll.",
    sub: "Managed Microsoft 365, Google Workspace, Zoho, or webmail. User lifecycle, email security, licence optimisation, and helpdesk. Delivered under SLA by senior engineers who learn your environment.",
    pills: [
      { pre: "From ", strong: "₦75,000", post: "/mo" },
      { pre: "4 tiers · 5 to 50+ users" },
      { strong: "8am to 6pm", post: " response" },
    ],
    mini: {
      title: "Business IT Health",
      status: "Live · 4 environments",
      cells: [
        { k: "Active users", v: "147" },
        { k: "MFA enforced", v: "100", u: "%" },
        { k: "Threats blocked (30d)", v: "812" },
        { k: "Avg ticket close", v: "1.4", u: "hr" },
      ],
      events: [
        {
          icon: "ok",
          type: "MFA enforced",
          target: "EHD Group · 3 new M365 users",
          time: "just now",
          code: "USR-8814",
        },
        {
          icon: "ok",
          type: "Licences reclaimed",
          target: "CAPRO · 4 inactive Workspace seats",
          time: "2m ago",
          code: "LIC-2205",
        },
        {
          icon: "info",
          type: "Ticket resolved",
          target: "FWC · Outlook sync issue",
          time: "5m ago",
          code: "TKT-3021",
        },
        {
          icon: "warn",
          type: "Phishing blocked",
          target: "Investment One · targeted CFO",
          time: "8m ago",
          code: "THR-0089",
        },
        {
          icon: "ok",
          type: "User offboarded",
          target: "Oyo State MoEST · Zoho access revoked",
          time: "14m ago",
          code: "USR-8815",
        },
        {
          icon: "ok",
          type: "Onsite complete",
          target: "RCCG Solid Rock · Q3 visit",
          time: "32m ago",
          code: "VIS-0710",
        },
        {
          icon: "info",
          type: "Report delivered",
          target: "Armeco · Monthly IT health",
          time: "48m ago",
          code: "RPT-0710",
        },
        {
          icon: "ok",
          type: "DKIM configured",
          target: "Wholesale Beauty Hub · cPanel mail",
          time: "1h ago",
          code: "EML-4402",
        },
      ],
    },
  },

  trust: {
    label: "Certified across",
    badges: [
      "Microsoft 365 Partner",
      "Google Workspace Partner",
      "Zoho Authorised",
      "NDPR aligned",
    ],
  },

  features: {
    eyebrow: "What we manage",
    h2Lead: "Everything a proper IT department does.",
    h2Accent: "None of the hiring.",
    body: "Four capability groups delivered together. Every plan includes the fundamentals. Higher tiers add governance, dedicated engineers, and executive reporting.",
    groups: [
      {
        num: "Group 01",
        title: "User and Suite Management",
        blurb: "The daily plumbing of your digital office, professionally run.",
        items: [
          {
            text: "Suite health monitoring (M365, Workspace, Zoho, webmail)",
            tier: "All plans",
          },
          {
            text: "User onboarding and offboarding automation",
            tier: "All plans",
          },
          { text: "Licence management and optimisation", tier: "All plans" },
          { text: "Named IT account manager within ZDT", tier: "Executive+" },
          {
            text: "Multi-tenant and multi-domain environment management",
            tier: "Executive+",
          },
          {
            text: "Directory services and identity management",
            tier: "Executive+",
          },
        ],
      },
      {
        num: "Group 02",
        title: "Email and Security",
        blurb: "Email is where breaches begin. We close that door properly.",
        items: [
          {
            text: "Email security configuration (SPF, DKIM, DMARC)",
            tier: "All plans",
          },
          { text: "MFA enforcement and monitoring", tier: "All plans" },
          {
            text: "Security posture and baseline enforcement",
            tier: "All plans",
          },
          { text: "Advanced email threat protection", tier: "Professional+" },
          {
            text: "Endpoint security policy management",
            tier: "Professional+",
          },
          {
            text: "Security incident response and escalation",
            tier: "Executive+",
          },
        ],
      },
      {
        num: "Group 03",
        title: "Access and Governance",
        blurb:
          "Who can access what, and why. Documented, reviewed, and enforced.",
        items: [
          {
            text: "Access policy management and enforcement",
            tier: "Professional+",
          },
          {
            text: "Cloud storage governance (Drive, SharePoint, Zoho Docs)",
            tier: "Professional+",
          },
          {
            text: "Communication platform management (Teams, Meet, Cliq)",
            tier: "Professional+",
          },
          { text: "Device management and MDM", tier: "Executive+" },
          {
            text: "Custom SLA with executive escalation paths",
            tier: "Enterprise",
          },
          { text: "Full regulatory compliance framework", tier: "Enterprise" },
        ],
      },
      {
        num: "Group 04",
        title: "Compliance and Reporting",
        blurb:
          "Evidence for auditors, regulators, board members, and clients who ask.",
        items: [
          { text: "Monthly IT health report", tier: "All plans" },
          { text: "Quarterly onsite visit (Lagos)", tier: "Professional+" },
          { text: "Monthly onsite visit (Lagos)", tier: "Executive+" },
          {
            text: "vCIO quarterly technology strategy review",
            tier: "Executive+",
          },
          { text: "NDPR compliance reporting", tier: "Executive+" },
          { text: "Board-level technology reporting", tier: "Enterprise" },
        ],
      },
    ],
  },

  pricing: {
    eyebrow: "Choose your tier",
    h2Lead: "Four plans.",
    h2Accent: "Sized to your team.",
    body: "Every plan is monthly, cancellable anytime, no long-term contract. Upgrade or downgrade as you grow. Take plans in two or more tracks and get 7.5% off.",
    tiers: [
      {
        name: "Tier 01",
        title: "Essentials",
        who: "Small teams on M365, Workspace, or Zoho who need Core IT operations covered.",
        price: "₦75,000",
        per: "/month",
        setup: "Up to 5 users · 8-hour response SLA",
        items: [
          "Suite health monitoring",
          "User onboarding and offboarding",
          "Email security configuration (SPF, DKIM, DMARC)",
          "Security posture and baseline enforcement",
          "Licence management and optimisation",
          "3 helpdesk incidents/month (8hr SLA)",
          "Monthly IT health report",
          "MFA enforcement and monitoring",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 02",
        title: "Professional",
        who: "Growing businesses with compliance and governance requirements.",
        price: "₦135,000",
        per: "/month",
        setup: "Up to 20 users · 4-hour response SLA",
        featured: true,
        badge: "Most popular",
        items: [
          "Everything in Essentials",
          "Advanced email threat protection",
          "Access policy management and enforcement",
          "Cloud storage governance (Drive, SharePoint)",
          "Communication platform management (Teams, Meet, Cliq)",
          "Endpoint security policy management",
          "8 helpdesk incidents/month (4hr SLA)",
          "Quarterly onsite visit (Lagos)",
          "Named IT account manager within ZDT",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 03",
        title: "Executive",
        who: "Established organisations needing strategic governance and priority response.",
        price: "₦250,000",
        per: "/month",
        setup: "Up to 50 users · 2-hour response SLA",
        items: [
          "Everything in Professional",
          "Priority helpdesk (25 incidents/mo, 2hr SLA)",
          "Additional incidents at ₦8,000/incident",
          "Multi-tenant / multi-domain management",
          "Directory services and identity management",
          "Security incident response and escalation",
          "Monthly onsite visit (Lagos)",
          "vCIO quarterly technology strategy review",
          "NDPR compliance reporting",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 04",
        title: "Enterprise",
        who: "Government agencies, financial institutions, healthcare, and 51+ user enterprises.",
        price: "Custom pricing",
        priceSmall: true,
        setup: "51+ users · Custom SLA",
        items: [
          "Everything in Executive, fully scaled",
          "Unlimited users with custom governance model",
          "Dedicated IT management team",
          "Custom SLA with executive escalation paths",
          "Full regulatory compliance framework",
          "24/7 on-call IT operations support",
          "Multi-location infrastructure management",
          "Board-level technology reporting",
        ],
        ctaPrimary: "Request custom proposal",
      },
    ],
  },

  useCases: {
    eyebrow: "Real scenarios",
    h2: "Three ways businesses actually use this.",
    body: "These aren't hypotheticals. Every one of them mirrors a real client we onboarded in the last 18 months.",
    cards: [
      {
        tag: "Essentials",
        title: "The 12-person creative agency drowning in email chaos.",
        rows: [
          {
            label: "The problem",
            text: "Shared login credentials, no MFA, three suites in parallel with no admin visibility. Founder handling IT tickets in Slack DMs at 11pm.",
          },
          {
            label: "What we did",
            text: "Onboarded to Essentials in 48 hours. Migrated to a single M365 tenant, enforced MFA on all users, set up SPF/DKIM/DMARC properly, took over the helpdesk queue.",
          },
        ],
        outcome:
          "▲ Zero phishing incidents in 6 months. Support tickets down 70%.",
      },
      {
        tag: "Professional",
        title:
          "The 25-person firm asked to prove NDPR compliance by a big client.",
        rows: [
          {
            label: "The problem",
            text: "Enterprise prospect required documented NDPR compliance evidence before signing a ₦180m contract. No formal IT function, no policies, no evidence.",
          },
          {
            label: "What we did",
            text: "Professional plan plus NDPR compliance add-on. Six weeks to gap analysis, policy pack, access governance, evidence portfolio ready for client review.",
          },
        ],
        outcome:
          "▲ Contract closed. Compliance now maintained monthly, not scrambled.",
      },
      {
        tag: "Executive",
        title: "The regulated fintech scaling past 30 users.",
        rows: [
          {
            label: "The problem",
            text: "Growth stalled by IT drag. No dedicated lead, executive team without visibility, regulator asking for governance evidence. Uptime slipping below 97%.",
          },
          {
            label: "What we did",
            text: "Executive plan with named account manager, multi-tenant governance, security incident response protocol, quarterly vCIO reviews with the C-suite.",
          },
        ],
        outcome: "▲ Passed CBN-adjacent audit. Uptime returned to 99.9%.",
      },
    ],
  },

  story: {
    metaLabel: "EHD Group · 40+ users · Executive plan",
    metrics: [
      { v: "70", u: "%", k: "Fewer IT tickets" },
      { v: "99.98", u: "%", k: "Uptime last 12 mo" },
      { v: "₦3.4m", k: "Saved vs internal hire" },
      { v: "0", k: "Breaches since 2024" },
    ],
    eyebrow: "Client story",
    h2: "EHD Group didn't want an IT hire. They wanted the outcome.",
    quote:
      "Before STAXIS, our engineering leads were the IT team by default. Now they're doing engineering. That alone paid for the plan in the first quarter.",
    attrInitials: "EA",
    attrName: "Engr Austin",
    attrTitle: "Operations Lead · EHD Group",
  },

  compare: {
    eyebrow: "The detail",
    h2: "Every feature, side by side.",
    body: "For teams that want to see the fine print before choosing.",
    columns: [
      { name: "Essentials", price: "₦75k", per: "/mo" },
      { name: "Professional", price: "₦135k", per: "/mo", featured: true },
      { name: "Executive", price: "₦250k", per: "/mo" },
      { name: "Enterprise", price: "Custom" },
    ],
    groups: [
      {
        category: "Team scale",
        rows: [
          [
            "Included users",
            "Up to 5",
            "Up to 20",
            "Up to 50",
            "51+ (unlimited)",
          ],
          ["Helpdesk incidents / month", "3", "8", "25", "Unlimited"],
          ["Incident response SLA", "8 hours", "4 hours", "2 hours", "Custom"],
          ["Additional incidents", "—", "—", "₦8k/incident", "Included"],
        ],
      },
      {
        category: "Suite and user management",
        rows: [
          [
            "Suite health monitoring (M365, Workspace, Zoho)",
            "✓",
            "✓",
            "✓",
            "✓",
          ],
          ["User onboarding and offboarding", "✓", "✓", "✓", "✓"],
          ["Licence management and optimisation", "✓", "✓", "✓", "✓"],
          ["Named IT account manager within ZDT", "—", "—", "✓", "✓"],
          ["Multi-tenant / multi-domain management", "—", "—", "✓", "✓"],
          ["Directory services and identity management", "—", "—", "✓", "✓"],
        ],
      },
      {
        category: "Email and security",
        rows: [
          ["Email security (SPF, DKIM, DMARC)", "✓", "✓", "✓", "✓"],
          ["Security posture and baseline enforcement", "✓", "✓", "✓", "✓"],
          ["MFA enforcement and monitoring", "✓", "✓", "✓", "✓"],
          ["Advanced email threat protection", "—", "✓", "✓", "✓"],
          ["Endpoint security policy management", "—", "✓", "✓", "✓"],
          ["Device management and MDM", "—", "—", "✓", "✓"],
          ["Security incident response and escalation", "—", "—", "✓", "✓"],
        ],
      },
      {
        category: "Access and governance",
        rows: [
          ["Access policy management and enforcement", "—", "✓", "✓", "✓"],
          [
            "Cloud storage governance (Drive, SharePoint, Zoho Docs)",
            "—",
            "✓",
            "✓",
            "✓",
          ],
          [
            "Communication platform management (Teams, Meet, Cliq)",
            "—",
            "✓",
            "✓",
            "✓",
          ],
          ["Custom SLA with executive escalation paths", "—", "—", "—", "✓"],
        ],
      },
      {
        category: "Reporting and reviews",
        rows: [
          ["Monthly IT health report", "✓", "✓", "✓", "✓"],
          [
            "Onsite visit frequency (Lagos)",
            "—",
            "Quarterly",
            "Monthly",
            "Custom",
          ],
          ["vCIO quarterly technology strategy review", "—", "—", "✓", "✓"],
          ["NDPR compliance reporting", "—", "—", "✓", "✓"],
          ["Board-level technology reporting", "—", "—", "—", "✓"],
          ["24/7 on-call IT operations support", "—", "—", "—", "✓"],
        ],
      },
    ],
  },

  addons: {
    eyebrow: "Extend your plan",
    h2: "Add-ons for Business IT.",
    body: "Attach these to any tier. Billed monthly, cancellable anytime.",
    items: [
      {
        code: "A01 · Capacity",
        title: "Extra helpdesk incident",
        blurb:
          "Beyond your plan's monthly quota. Same SLA as included incidents.",
        price: "₦8,000 / incident",
      },
      {
        code: "A02 · Capacity",
        title: "Additional user seat",
        blurb:
          "Add users beyond your plan's included seat count. Full suite management included.",
        price: "₦5,000 / user / mo",
      },
      {
        code: "A03 · Presence",
        title: "Extra onsite visit (Lagos)",
        blurb:
          "Beyond your plan's included onsite quota. Half-day engineer presence at your office.",
        price: "₦25,000 / visit",
      },
      {
        code: "A04 · Response",
        title: "After-hours priority support",
        blurb:
          "Weekends and 6pm to 8am response coverage. On-call engineer with 2-hour SLA.",
        price: "₦40,000 / month",
      },
      {
        code: "A07 · Dedicated",
        title: "Named dedicated engineer",
        blurb:
          "A senior engineer assigned to your account with priority queue and monthly briefings.",
        price: "₦120,000 / month",
      },
      {
        code: "A08 · Compliance",
        title: "NDPR compliance reporting",
        blurb:
          "Formal monthly compliance reports, audit-ready evidence pack, regulator-facing documentation.",
        price: "₦45,000 / month",
      },
      {
        code: "A09 · Channels",
        title: "Dedicated WhatsApp / Slack channel",
        blurb:
          "Private escalation channel directly with your named engineers. No ticket queue.",
        price: "₦25,000 / month",
      },
      {
        code: "A10 · Advisory",
        title: "Quarterly board-level review",
        blurb:
          "Written board pack plus 90-minute leadership session with our vCIO. Strategic, not operational.",
        price: "₦75,000 / quarter",
      },
      {
        code: "A11 · Migration",
        title: "Legacy system migration credit",
        blurb:
          "Reserved engineer hours for migrating from your prior IT vendor. Draws down over first quarter.",
        price: "From ₦150,000 / project",
      },
    ],
  },

  faq: {
    side: {
      eyebrow: "Common questions",
      h2: "Before you sign, the things people ask us.",
      p: "If your question isn't here, ask on the free audit call. We answer straight, not in sales language.",
    },
    items: [
      {
        q: "Do we need to fire our current IT person?",
        a: "No. Most of our clients keep their internal person and use STAXIS as force multiplication. We handle the systems layer (tenants, security, licences, backups, monitoring). They handle what only an internal person can (physical presence, procurement, floor-walking, culture). We integrate cleanly and don't compete for the same work.",
      },
      {
        q: "What if we use a mix of Microsoft 365 and Google Workspace?",
        a: "Common and fine. Many Nigerian businesses run M365 for the finance team, Workspace for creatives, Zoho for CRM. We manage all of them under one plan. You don't need to consolidate to work with us, though we'll flag opportunities to simplify if it saves you money.",
      },
      {
        q: "Can you support our specific line-of-business software (accounting, CRM, sector-specific)?",
        a: "Access provisioning, user lifecycle, backup verification, and SSO integration yes. Deep functional support (debugging your Sage GL, tuning your custom Salesforce workflows) is out of scope for a managed IT plan. We can quote that as on-demand consulting.",
      },
      {
        q: "What's the difference between STAXIS helpdesk and a break-fix contractor?",
        a: "A break-fix contractor is reactive: you call when something breaks, they bill by the hour, you hope they answer. STAXIS is proactive: we monitor continuously, prevent most incidents before you notice, respond under contractual SLA, and give you monthly evidence of what we prevented. Break-fix costs less per incident. STAXIS costs less per year.",
      },
      {
        q: "Do you provide the actual devices, or just manage them?",
        a: "We manage the digital layer (accounts, access, security, licences). Hardware procurement isn't included in any managed plan, but we can quote it as an on-demand project or refer you to trusted suppliers we've worked with.",
      },
      {
        q: "Can you take over from our current MSP without breaking anything?",
        a: "Yes. We have a documented takeover process: 48-hour discovery, credential and access transfer, no-touch handover window, then 30 days of parallel monitoring before we formally assume SLA. Your users typically don't notice the switch happened.",
      },
      {
        q: "Can I cancel my plan anytime?",
        a: "Yes. Monthly billing, no long-term contract. If you want to leave, you get 30 days of transition support included and we hand over documentation, credentials, and configuration so your next provider (or new internal team) can pick up cleanly.",
      },
    ],
  },

  related: {
    eyebrow: "Complete the picture",
    h2: "Business IT is one layer. Here's the other three.",
    cards: [
      {
        num: "Track 02 · Infrastructure",
        title: "Digital Systems Management",
        blurb:
          "Security patching, WAF, backups, uptime monitoring, DR drills. Infrastructure guarded and governed.",
        priceLabel: "From ₦60,000/mo",
        href: "/solutions/digital-systems",
      },
      {
        num: "Track 03 · Intelligence",
        title: "Data and Analytics",
        blurb:
          "Managed Power BI dashboards, monthly intelligence briefs, forecasting, cohort analysis.",
        priceLabel: "From ₦90,000/mo",
        href: "/solutions/data-analytics",
      },
      {
        num: "Track 04 · Intelligence",
        title: "AI Operations and Automations",
        blurb:
          "Production AI deployments: chatbots, CRM intelligence, workflow automation, under SLA.",
        priceLabel: "From ₦65,000/mo",
        href: "/solutions/ai-operations",
      },
    ],
  },

  cta: {
    eyebrow: "Ready when you are",
    h2Lead: "Your business IT.",
    h2Accent: "Fully managed.",
    body: "30-minute call, then a written audit of your current environment. You get a real report even if you don't sign. About half of audit recipients don't. That's fine.",
    ghostLabel: "See all services",
  },
};
