// EDITORIAL COPY + FALLBACK.
// The plan tiers, prices, per-plan feature lists, the comparison table, the
// hero subtitle/price pills, and the related-track cards are OVERWRITTEN at
// request time by the live plan catalogue (Track / Plan / TrackFeature) via
// getSolutionData() in lib/solution-api.ts — edit those at /a/plans, not here.
// Everything else on this page (headline, live-ops panel, use cases, client
// story, add-ons, FAQ, CTA) has no database representation and IS edited here.
// The whole file renders as-is only when the backend is unreachable.
import type { SolutionData } from "../types";

export const dataAnalytics: SolutionData = {
  breadcrumb: "Data and Analytics",

  hero: {
    trackNum: "Track 03",
    layerLabel: "Intelligence Layer",
    h1Line1: "Intelligence.",
    h1Accent: "Not reports.",
    sub: "Managed Analytics dashboards that tell you not just what happened, but what it means and what to do about it. Delivered monthly by analysts who own the outcome, not a piece of software you can't use.",
    pills: [
      { pre: "From ", strong: "₦90,000", post: "/mo" },
      { pre: "+ ", strong: "₦45k", post: " one-time setup" },
      { strong: "Up to 3", post: " report pages" },
    ],
    // No feed on this page — the signature is the insight panel + chart.
    mini: {
      title: "Intelligence Brief · Q3",
      status: "Updated 2h ago",
      cells: [
        { k: "Conversion rate", v: "4.2", u: "%", trend: "▲ +0.8pp vs Q2" },
        { k: "Avg order value", v: "₦38k", trend: "▲ +12%" },
        { k: "Ad spend ROAS", v: "3.8", u: "x", trend: "▼ from 4.4x", trendDown: true },
        { k: "Cohort retention", v: "62", u: "%", trend: "▲ +6pp" },
      ],
    },
  },

  trust: {
    label: "Tool-agnostic. Built on what fits",
    badges: ["Power BI", "Looker Studio", "Tableau", "NDPR data handling"],
  },

  features: {
    eyebrow: "What we deliver",
    h2Lead: "Not another dashboard.",
    h2Accent: "Answers.",
    body: "Five capability groups delivered monthly. Every plan gives you dashboards and a written intelligence report. Higher tiers add forecasting, cohort analysis, and dedicated data strategy leadership.",
    groups: [
      {
        num: "Group 01",
        title: "Data Foundation",
        blurb: "Connect the sources. Clean the mess. Model the entities. Analytics only works if this is right.",
        items: [
          { text: "Primary analytics platform integration and governance", tier: "Analyst" },
          { text: "Multi-source data integration", tier: "Strategist+" },
          { text: "Custom data pipeline architecture", tier: "Strategist+" },
          { text: "Multi-source data consolidation and reporting layer", tier: "Strategist+" },
          { text: "Enterprise data governance and cataloguing", tier: "Enterprise" },
        ],
      },
      {
        num: "Group 02",
        title: "Dashboards and Reporting",
        blurb: "Executive dashboards done properly. Drill-downs, real-time views, board-ready output. Built on the right tool for your stack.",
        items: [
          { text: "Analytics dashboard (up to 3 report pages)", tier: "Analyst" },
          { text: "Enterprise analytics dashboard suite", tier: "Strategist+" },
          { text: "Real-time operational intelligence dashboards", tier: "Director+" },
          { text: "Multi-entity consolidated reporting", tier: "Director+" },
          { text: "Executive data committee participation", tier: "Enterprise" },
        ],
      },
      {
        num: "Group 03",
        title: "Analytical Intelligence",
        blurb: "The layer between the data and the decision. Where analytics stops being a report and becomes advice.",
        items: [
          { text: "Monthly performance analysis and intelligence report", tier: "Analyst" },
          { text: "Conversion funnel analysis", tier: "Analyst" },
          { text: "Traffic and engagement intelligence", tier: "Analyst" },
          { text: "Revenue attribution modelling (when data available)", tier: "Analyst+" },
          { text: "Customer journey and cohort analysis", tier: "Analyst+" },
          { text: "Business forecasting using historical data and predictive features", tier: "Strategist+" },
          { text: "Competitive benchmarking intelligence", tier: "Analyst+" },
          { text: "Social and advertising performance analysis", tier: "Analyst+" },
        ],
      },
      {
        num: "Group 04",
        title: "Strategy and Enablement",
        blurb: "So the intelligence actually gets used. In boardrooms. In marketing meetings. In quarterly planning.",
        items: [
          { text: "Monthly executive intelligence presentation", tier: "Analyst+" },
          { text: "Board-level intelligence for leadership (up to 3 hours)", tier: "Strategist+" },
          { text: "Quarterly data strategy and governance review", tier: "Strategist+" },
          { text: "Quarterly data literacy session for leadership", tier: "Director+" },
          { text: "Custom KPI framework design and tracking", tier: "Director+" },
          { text: "Dedicated data strategy lead within ZDT", tier: "Director+" },
        ],
      },
      {
        num: "Group 05",
        title: "Quality and Governance",
        blurb: "Data you can act on requires data you can trust. Monitoring, anomaly detection, and compliance built in.",
        fullWidth: true,
        items: [
          { text: "Data quality monitoring and anomaly alerts", tier: "All plans" },
          { text: "Quarterly analytics strategy review", tier: "All plans" },
          { text: "Regulatory compliance reporting (CBN, NDPR, SEC)", tier: "Director+" },
          { text: "Dedicated data engineering team", tier: "Enterprise" },
        ],
      },
    ],
  },

  pricing: {
    eyebrow: "Choose your tier",
    h2Lead: "Four plans.",
    h2Accent: "Sized to what you decide with.",
    body: "Monthly, cancellable anytime. One-time setup fee covers data source integration and initial dashboard build. Take plans in two or more tracks and get 7.5% off.",
    tiers: [
      {
        name: "Tier 01",
        title: "Analyst",
        who: "Primary analytics infrastructure and monthly intelligence for businesses with one main data source.",
        price: "₦90,000",
        per: "/month",
        setup: "One primary data source · + ₦45,000 one-time setup",
        items: [
          "Primary analytics platform integration and governance",
          "Analytics dashboard (up to 3 report pages)",
          "Monthly performance analysis and intelligence report",
          "Conversion funnel analysis",
          "Traffic and engagement intelligence",
          "Monthly recommendations with action priorities",
          "Data quality monitoring and anomaly alerts",
          "Quarterly analytics strategy review",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 02",
        title: "Strategist",
        who: "Multi-source intelligence for businesses requiring connected analytics across digital, commercial, and operational streams.",
        price: "₦165,000",
        per: "/month",
        setup: "+ ₦85,000 one-time setup",
        featured: true,
        badge: "Most popular",
        items: [
          "Everything in Analyst",
          "Multi-source data integration",
          "Enterprise analytics dashboard suite",
          "Customer journey and cohort analysis",
          "Revenue attribution modelling",
          "Competitive benchmarking intelligence",
          "Social and advertising performance analysis",
          "Monthly executive intelligence presentation",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 03",
        title: "Director",
        who: "Business intelligence using historical data and predictive analytics features for organisations needing strategic support.",
        price: "₦300,000",
        per: "/month",
        setup: "+ ₦150,000 one-time setup",
        items: [
          "Everything in Strategist",
          "Business forecasting using historical data and predictive analytics",
          "Custom data pipeline architecture",
          "Multi-source data consolidation and reporting layer",
          "Quarterly data strategy and governance review",
          "Board-level intelligence for leadership (up to 3 hours)",
          "Quarterly data literacy session for leadership",
          "Custom KPI framework design and tracking",
          "Dedicated data strategy lead within ZDT",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 04",
        title: "Enterprise",
        who: "Organisations requiring enterprise data infrastructure, regulatory-grade governance, or executive committee-level data operations.",
        price: "Custom pricing",
        priceSmall: true,
        setup: "Custom scope · Custom setup",
        items: [
          "Everything in Director, fully scaled",
          "Enterprise data governance and cataloguing",
          "Regulatory compliance reporting (CBN, NDPR, SEC)",
          "Real-time operational intelligence dashboards",
          "Dedicated data engineering team",
          "Multi-entity consolidated reporting",
          "Executive data committee participation",
        ],
        ctaPrimary: "Request custom proposal",
      },
    ],
  },

  useCases: {
    eyebrow: "Real scenarios",
    h2: "Three moments when intelligence beats reports.",
    body: "Each of these mirrors a real client engagement. The pattern repeats across sectors.",
    cards: [
      {
        tag: "Analyst",
        title: "The e-commerce brand flying blind despite piles of data.",
        rows: [
          { label: "The problem", text: "Shopify, Google Analytics, Meta Ads, and an email tool. All running. All disconnected. Nobody in the business knew what was actually working." },
          { label: "What we did", text: "Analyst plan onboarding. Consolidated dashboard, monthly report with ranked recommendations. Reallocated ad spend based on real ROAS, not vanity metrics." },
        ],
        outcome: "▲ Marketing ROI up 40% in first quarter. Founder stopped guessing.",
      },
      {
        tag: "Strategist",
        title: "The mid-sized business scaling and needing forecasting.",
        rows: [
          { label: "The problem", text: "Growing 12% MoM but no visibility into cash flow, inventory, or customer cohorts. Every planning cycle was reactive. Stockouts costing an estimated ₦8m/year." },
          { label: "What we did", text: "Strategist plan. Forecasting model using 24 months of historical sales, cohort analysis on customer LTV, inventory demand prediction feeding the procurement calendar." },
        ],
        outcome: "▲ Stockouts down 65%. Cash flow forecast now a leading, not lagging, metric.",
      },
      {
        tag: "Director",
        title: "The multi-entity group asked questions no one could answer fast.",
        rows: [
          { label: "The problem", text: "Four business units, four disconnected finance systems, three CRMs. Board asked for consolidated performance every quarter. Took 3 days to assemble." },
          { label: "What we did", text: "Director plan with dedicated data strategy lead. Custom pipeline consolidating all four entities into a single Analytics dashboard with drill-down and multi-entity reporting." },
        ],
        outcome: "▲ Board pack went from 3 days of work to real-time. CFO called it \"unfair advantage\".",
      },
    ],
  },

  story: {
    metaLabel: "Lagos State Health District 1 · HealthSight · Custom",
    metrics: [
      { v: "14", k: "Health facilities on one view" },
      { v: "3d → 3m", k: "Report time cut from" },
      { v: "100", u: "%", k: "SafeCare compliance visibility" },
      { v: "₦0", k: "Extra licensing (built on existing tools)" },
    ],
    eyebrow: "Client story",
    h2: "Lagos State needed one view across 14 health facilities. Nobody had built it.",
    quote:
      "We had data in every clinic. SafeCare compliance status in every folder. And no way to see it all at once. HealthSight gave us the district view we'd been asking for. Board reporting stopped being a fire drill.",
    attrInitials: "LS",
    attrName: "District Health Office",
    attrTitle: "Lagos State Health District 1",
  },

  compare: {
    eyebrow: "The detail",
    h2: "Every feature, side by side.",
    body: "For teams that want to see the fine print before choosing.",
    columns: [
      { name: "Analyst", price: "₦90k", per: "/mo" },
      { name: "Strategist", price: "₦165k", per: "/mo", featured: true },
      { name: "Director", price: "₦300k", per: "/mo" },
      { name: "Enterprise", price: "Custom" },
    ],
    groups: [
      {
        category: "Setup and scope",
        rows: [
          ["One-time setup fee", "₦45,000", "₦85,000", "₦150,000", "Custom"],
          ["Data sources", "1 primary", "Multi-source", "Multi-source + custom pipeline", "Enterprise-scale"],
        ],
      },
      {
        category: "Data foundation",
        rows: [
          ["Primary analytics platform integration", "✓", "✓", "✓", "✓"],
          ["Multi-source data integration", "—", "✓", "✓", "✓"],
          ["Custom data pipeline architecture", "—", "—", "✓", "✓"],
          ["Enterprise data governance and cataloguing", "—", "—", "—", "✓"],
        ],
      },
      {
        category: "Dashboards and reporting",
        rows: [
          ["Analytics dashboard pages", "Up to 3", "Enterprise suite", "Enterprise suite", "Unlimited"],
          ["Real-time operational dashboards", "—", "—", "✓", "✓"],
          ["Multi-entity consolidated reporting", "—", "—", "✓", "✓"],
        ],
      },
      {
        category: "Analytical intelligence",
        rows: [
          ["Monthly performance analysis and intelligence report", "✓", "✓", "✓", "✓"],
          ["Conversion funnel analysis", "✓", "✓", "✓", "✓"],
          ["Revenue attribution modelling", "When available", "✓", "✓", "✓"],
          ["Customer journey and cohort analysis", "—", "✓", "✓", "✓"],
          ["Competitive benchmarking intelligence", "—", "✓", "✓", "✓"],
          ["Business forecasting using historical data", "—", "—", "✓", "✓"],
        ],
      },
      {
        category: "Strategy and enablement",
        rows: [
          ["Monthly recommendations with action priorities", "✓", "✓", "✓", "✓"],
          ["Monthly executive intelligence presentation", "—", "✓", "✓", "✓"],
          ["Board-level intelligence session (up to 3 hours)", "—", "—", "✓", "✓"],
          ["Quarterly data literacy session for leadership", "—", "—", "✓", "✓"],
          ["Custom KPI framework design and tracking", "—", "—", "✓", "✓"],
          ["Dedicated data strategy lead within ZDT", "—", "—", "✓", "✓"],
        ],
      },
      {
        category: "Quality and governance",
        rows: [
          ["Data quality monitoring and anomaly alerts", "✓", "✓", "✓", "✓"],
          ["Quarterly analytics strategy review", "✓", "✓", "✓", "✓"],
          ["Regulatory compliance reporting (CBN, NDPR, SEC)", "—", "—", "✓", "✓"],
          ["Dedicated data engineering team", "—", "—", "—", "✓"],
        ],
      },
    ],
  },

  addons: {
    eyebrow: "Extend your plan",
    h2: "Add-ons for Data and Analytics.",
    body: "Attach these to any tier. Billed monthly, cancellable anytime.",
    items: [
      { code: "D01 · Reporting", title: "Extra Analytics report page", blurb: "Add pages beyond your plan's included report count. Custom-designed with your KPIs.", price: "₦25,000 / page / mo" },
      { code: "D02 · Sources", title: "Additional data source integration", blurb: "Connect another data source (CRM, ad platform, custom DB, spreadsheet). Includes ongoing sync.", price: "₦40,000 / source / mo" },
      { code: "D03 · Frequency", title: "Weekly intelligence brief", blurb: "Move from monthly to weekly reporting cadence. Same depth, faster turnaround.", price: "₦50,000 / month" },
      { code: "D04 · Sessions", title: "Ad-hoc data deep-dive session", blurb: "90-minute session with your data lead exploring a specific question. Written follow-up included.", price: "₦75,000 / session" },
      { code: "D05 · Compliance", title: "Regulatory compliance reporting", blurb: "Formal reports aligned with CBN, NDPR, or SEC requirements. Audit-ready evidence packs.", price: "₦55,000 / month" },
      { code: "D06 · Enablement", title: "Dashboard training for your team", blurb: "Half-day session teaching your internal team to navigate and customise your dashboard.", price: "₦120,000 / session" },
      { code: "D07 · Dedicated", title: "Named data analyst", blurb: "A senior analyst assigned to your account with priority queue and weekly briefings.", price: "₦140,000 / month" },
      { code: "D08 · Governance", title: "Quarterly data governance review", blurb: "Written review of data quality, privacy posture, and governance controls. Recommendations included.", price: "₦95,000 / quarter" },
      { code: "D09 · Advisory", title: "Board-level data strategy sprint", blurb: "One-off engagement: 5-day data strategy sprint with board pack and 12-month roadmap.", price: "From ₦380,000 / sprint" },
    ],
  },

  faq: {
    side: {
      eyebrow: "Common questions",
      h2: "The things people ask about managed analytics.",
      p: "If your question isn't here, ask on the free audit call. We answer straight, not in sales language.",
    },
    items: [
      { q: "We already have Google Analytics and Meta Business Suite. Why do we need more?", a: "You have data. What you don't have is a synthesis. GA tells you what happened on your website. Meta tells you what happened on Facebook and Instagram. Neither tells you which parts of your business are actually working, where money is being wasted, or what to change next month. Managed analytics ties the sources together and puts recommendations in front of a decision-maker every month." },
      { q: "Do we own our dashboards if we leave?", a: "Yes. Dashboards are built within your own analytics workspace (Power BI, Looker Studio, Tableau, or whatever fits your stack). On offboarding we hand over ownership, documentation, and the source project files. Data pipelines built for you stay yours. What we retain is our own internal analytical templates and methodology, not your business logic or your data." },
      { q: "Can you connect to Zoho, HubSpot, Salesforce, or a custom CRM?", a: "Yes to all common CRMs. Zoho, HubSpot, Salesforce, Pipedrive, custom Airtable, and even bespoke systems with a REST API. If it has an export or API, we connect it. Legacy systems with no API are quoted as a custom pipeline under Director or Enterprise." },
      { q: "What if our data is a mess? Do you clean it?", a: "The setup fee covers initial cleanup and normalisation. Ongoing data quality monitoring is included in every plan. If we discover data problems that require deeper restructuring (duplicated records across systems, inconsistent naming, historical gaps) we scope that as a one-off data remediation project separate from the monthly retainer." },
      { q: "Do you provide the analytics platform licence?", a: "You license the platform, we build on it. For Power BI it's about $10/user/month sitting inside your Microsoft 365 tenant. For Looker Studio the standard tier is free. Tableau, Metabase, and Superset each have their own pricing. On the free audit call we'll recommend the right platform for your stack, budget, and team size, and help you procure it if needed." },
      { q: "How is this different from hiring a data analyst?", a: "One data analyst salary in Lagos runs ₦4-8m/year plus tools, training, and management overhead. Managed analytics gives you a team (analyst, data engineer, data strategy lead) for a fraction of that cost, without recruitment or turnover risk. The trade-off: they're not sitting in your office. If you need someone physically present or embedded in daily operations, hire internally and use STAXIS for support." },
      { q: "Can I cancel anytime?", a: "Yes. Monthly billing, no long-term contract. Setup fees are non-refundable once work has started because they cover real engineering effort upfront. On offboarding we hand over dashboards, documentation, and data pipelines for a clean transition." },
    ],
  },

  related: {
    eyebrow: "Complete the picture",
    h2: "Data is one layer. Here's the other three.",
    cards: [
      { num: "Track 01 · Infrastructure", title: "Business IT Management", blurb: "Managed M365, Google Workspace, Zoho. User lifecycle, email security, helpdesk, licence optimisation.", priceLabel: "From ₦75,000/mo", href: "/solutions/business-it" },
      { num: "Track 02 · Infrastructure", title: "Digital Systems Management", blurb: "Security patching, WAF, backups, uptime monitoring, DR drills. Infrastructure guarded and governed.", priceLabel: "From ₦60,000/mo", href: "/solutions/digital-systems" },
      { num: "Track 04 · Intelligence", title: "AI Operations and Automations", blurb: "Production AI deployments: chatbots, CRM intelligence, workflow automation, under SLA.", priceLabel: "From ₦65,000/mo", href: "/solutions/ai-operations" },
    ],
  },

  cta: {
    eyebrow: "Ready when you are",
    h2Lead: "Your data.",
    h2Accent: "Turned into decisions.",
    body: "30-minute call, then a written data audit of what you already collect, what's missing, and what you'd learn by connecting it. You get the audit even if you don't sign.",
    ghostLabel: "See all services",
  },
};
