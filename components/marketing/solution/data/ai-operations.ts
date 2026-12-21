// EDITORIAL COPY + FALLBACK.
// The plan tiers, prices, per-plan feature lists, the comparison table, the
// hero subtitle/price pills, and the related-track cards are OVERWRITTEN at
// request time by the live plan catalogue (Track / Plan / TrackFeature) via
// getSolutionData() in lib/solution-api.ts — edit those at /a/plans, not here.
// Everything else on this page (headline, live-ops panel, use cases, client
// story, add-ons, FAQ, CTA) has no database representation and IS edited here.
// The whole file renders as-is only when the backend is unreachable.
import type { SolutionData } from "../types";

export const aiOperations: SolutionData = {
  breadcrumb: "AI Operations and Automations",

  hero: {
    trackNum: "Track 04",
    layerLabel: "Intelligence Layer",
    h1Line1: "AI in production.",
    h1Accent: "Not demos.",
    sub: "Deployed, integrated, and managed by ZDT under SLA. Chatbots, SEO content intelligence, CRM lead scoring, workflow automation. Real operational AI with governance, performance management, and ongoing optimisation.",
    pills: [
      { pre: "From ", strong: "₦65,000", post: "/mo" },
      { pre: "+ ", strong: "₦60k", post: " one-time setup" },
      { pre: "Up to ", strong: "15", post: " managed workflows" },
    ],
    mini: {
      title: "AI Operations · Last 30d",
      status: "4 modules deployed",
      cells: [
        { k: "Conversations", v: "2,847" },
        { k: "Auto-resolved", v: "78", u: "%" },
        { k: "Workflows run", v: "1,204" },
        { k: "Hours saved", v: "312", u: "hr" },
      ],
      events: [
        { icon: "ok", type: "Lead scored + routed", target: "Zionstand · new inbound qualified in 12s", time: "just now", code: "WF-2847" },
        { icon: "ok", type: "Chatbot auto-resolved", target: "FWC · billing question, no escalation", time: "2m ago", code: "CV-1194" },
        { icon: "info", type: "Human escalation", target: "CAPRO · complex refund request", time: "5m ago", code: "ESC-0089" },
        { icon: "ok", type: "SEO brief generated", target: "EHD Group · 3 topic clusters", time: "9m ago", code: "SEO-4402" },
        { icon: "ok", type: "Workflow completed", target: "RCCG · Sunday attendance summary", time: "15m ago", code: "WF-3388" },
        { icon: "warn", type: "Quality flag", target: "Investment One · low confidence · reviewed", time: "24m ago", code: "QLT-0156" },
        { icon: "ok", type: "CRM enrichment", target: "42 leads augmented with firmographics", time: "38m ago", code: "CRM-0710" },
        { icon: "ok", type: "Content published", target: "Fresh Youth MK · 3 programme articles drafted", time: "52m ago", code: "CT-1442" },
      ],
    },
  },

  trust: {
    label: "Model-agnostic. Built on",
    badges: [
      "Anthropic Claude",
      "OpenAI GPT-4",
      "Make.com automation",
      "NDPR data handling",
    ],
  },

  features: {
    eyebrow: "What we deploy",
    h2Lead: "Four modules.",
    h2Accent: "One managed platform.",
    body: "Every AI module is deployed, integrated with your systems, monitored, and optimised monthly. This is not \"we'll help you use ChatGPT.\" This is production AI under contractual SLA.",
    groups: [
      {
        num: "Module 01",
        title: "Customer-facing AI",
        blurb: "The AI your customers actually talk to. Chatbots, help centres, self-service resolution.",
        items: [
          { text: "Customer chatbot with knowledge base", tier: "All plans" },
          { text: "Knowledge base configuration and deployment", tier: "All plans" },
          { text: "Human escalation workflow setup", tier: "All plans" },
          { text: "Multi-channel deployment (web, WhatsApp, email)", tier: "Scale+" },
          { text: "Quarterly knowledge base refresh", tier: "All plans" },
        ],
      },
      {
        num: "Module 02",
        title: "Sales and Marketing AI",
        blurb: "SEO content, lead scoring, CRM enrichment, campaign intelligence. AI where the pipeline actually lives.",
        items: [
          { text: "AI-powered SEO content intelligence", tier: "Launch+" },
          { text: "CRM integration and lead intelligence", tier: "Growth+" },
          { text: "Automated lead scoring and routing", tier: "Growth+" },
          { text: "Advanced SEO and content intelligence", tier: "Growth+" },
          { text: "Full CRM operations platform integration", tier: "Scale+" },
        ],
      },
      {
        num: "Module 03",
        title: "Operations AI",
        blurb: "The workflows behind the scenes. Data processing, document intelligence, internal automation.",
        items: [
          { text: "Basic integration with existing business systems", tier: "Launch" },
          { text: "Automated workflow deployment (up to 5)", tier: "Growth" },
          { text: "Comprehensive workflow automation suite (up to 15)", tier: "Scale" },
          { text: "Additional workflows at ₦15,000 each", tier: "Scale+" },
          { text: "Human-in-the-loop escalation management", tier: "Growth+" },
        ],
      },
      {
        num: "Module 04",
        title: "Governance and Optimisation",
        blurb: "The layer that separates \"we deployed AI\" from \"we operate AI.\" Monitoring, review, quality control.",
        items: [
          { text: "AI output quality monitoring", tier: "All plans" },
          { text: "Monthly AI performance review", tier: "All plans" },
          { text: "Monthly AI configuration review and optimisation", tier: "Growth+" },
          { text: "Bi-annual AI strategy review", tier: "Growth+" },
          { text: "Custom AI configuration and prompt engineering", tier: "Scale+" },
          { text: "AI ethics and bias auditing", tier: "Enterprise" },
          { text: "Regulatory-compliant AI deployment (CBN, NDPR, FCCPC)", tier: "Enterprise" },
          { text: "Private or on-premise AI model deployment", tier: "Enterprise" },
        ],
      },
    ],
  },

  pricing: {
    eyebrow: "Choose your tier",
    h2Lead: "Four plans.",
    h2Accent: "From first module to full ops.",
    body: "Monthly, cancellable anytime. One-time setup fee covers initial model configuration and integration. Take plans in two or more tracks and get 7.5% off.",
    tiers: [
      {
        name: "Tier 01",
        title: "Launch",
        who: "Businesses beginning their AI operations journey. Single-module deployment with quality monitoring.",
        price: "₦65,000",
        per: "/month",
        setup: "+ ₦25,000 one-time setup",
        items: [
          "1 AI module (Customer Chatbot or SEO Intelligence)",
          "Knowledge base configuration and deployment",
          "Human escalation workflow setup",
          "Monthly AI performance review",
          "Quarterly knowledge base refresh",
          "AI output quality monitoring",
          "Basic integration with existing business systems",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 02",
        title: "Growth",
        who: "Operationally mature businesses ready to scale automation across their workflows.",
        price: "₦125,000",
        per: "/month",
        setup: "+ ₦60,000 one-time setup",
        featured: true,
        badge: "Most popular",
        items: [
          "Everything in Launch",
          "2 AI modules (Customer Chatbot + Smart Automation)",
          "CRM integration and lead intelligence",
          "Automated workflow deployment (up to 5 workflows)",
          "AI-powered SEO content intelligence",
          "Monthly AI configuration review and optimisation",
          "Human-in-the-loop escalation management",
          "AI performance reporting and insights",
          "Bi-annual AI strategy review",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 03",
        title: "Scale",
        who: "Full AI operations suite for businesses running mature AI programmes with advanced integrations.",
        price: "₦215,000",
        per: "/month",
        setup: "+ ₦100,000 one-time setup",
        items: [
          "All 4 AI modules fully deployed",
          "Customer AI with multi-channel deployment",
          "Advanced SEO and content intelligence",
          "Comprehensive workflow automation (up to 15, +₦15k each)",
          "Full CRM operations platform integration",
          "Monthly AI strategy and optimisation session",
          "Custom AI configuration and prompt engineering",
          "AI operations lead within ZDT",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 04",
        title: "Enterprise",
        who: "Regulated industries requiring bespoke AI infrastructure, compliance-grade deployments, or AI operations at scale.",
        price: "Custom pricing",
        priceSmall: true,
        setup: "Custom scope · Custom setup",
        items: [
          "Everything in Scale, fully customised",
          "Regulatory-compliant AI deployment (CBN, NDPR, FCCPC)",
          "Private or on-premise AI model deployment",
          "Enterprise-grade AI governance framework",
          "AI ethics and bias auditing",
          "Dedicated AI engineering team",
          "Multi-department AI operations management",
        ],
        ctaPrimary: "Request custom proposal",
      },
    ],
  },

  useCases: {
    eyebrow: "Real scenarios",
    h2: "Three ways businesses actually use production AI.",
    body: "Each of these is drawn from a real engagement in the last 12 months. Sector generalised, mechanics not.",
    cards: [
      {
        tag: "Launch",
        title: "The support team drowning in the same 5 questions.",
        rows: [
          { label: "The problem", text: "Customer support team handling 600+ tickets/month. 70% were the same 5 questions. Team burned out. Response times slipping past 24 hours. Founder answering DMs at midnight." },
          { label: "What we did", text: "Launch plan with customer chatbot module. Knowledge base built from existing tickets and product docs. Human escalation flow for edge cases. Two-week deployment." },
        ],
        outcome: "▲ 65% of inquiries auto-resolved. Human team refocused on complex cases.",
      },
      {
        tag: "Growth",
        title: "The B2B firm losing leads to slow follow-up.",
        rows: [
          { label: "The problem", text: "Sales team of 4 handling 300+ inbound leads/month. Average follow-up time was 26 hours. Warm leads going cold. Conversion sat at 8%. Everyone knew speed mattered but nobody had time." },
          { label: "What we did", text: "Growth plan with CRM AI + 3 automated workflows: lead scoring on intake, instant enrichment from public sources, auto-routed to the right rep with context, personalised first-touch draft." },
        ],
        outcome: "▲ Lead response time 24 hours to 4 minutes. Conversion up 30%.",
      },
      {
        tag: "Scale",
        title: "The mid-market business wanting AI as strategic capability.",
        rows: [
          { label: "The problem", text: "Leadership saw AI. Every department was running its own random pilot. No coherent strategy. Governance nowhere. Costs unclear. Real ROI unknown." },
          { label: "What we did", text: "Scale plan with dedicated AI operations lead. Consolidated the pilots into 10 governed workflows: customer service, sales ops, content, finance ops, HR. Monthly strategy sessions with the exec team." },
        ],
        outcome: "▲ 10 workflows in production. 300+ hours saved monthly. Documented ROI.",
      },
    ],
  },

  story: {
    metaLabel: "Oyo State MoEST · NEURON · Enterprise",
    metrics: [
      { v: "3,687", k: "Schools in scope" },
      { v: "4", k: "Integrated modules" },
      { v: "₦0", k: "Ongoing licence cost" },
      { v: "100", u: "%", k: "NDPR compliant by design" },
    ],
    eyebrow: "Client story",
    h2: "Oyo State needed AI without vendor lock-in. NEURON was built for it.",
    quote:
      "Every AI vendor wanted to own our data. NEURON put the models on infrastructure we control. Vulnerability assessment, EMIS migration, dashboards, and workflow AI, delivered under one architecture. This is what public-sector AI should look like.",
    attrInitials: "OM",
    attrName: "Oyo State Ministry of Education, Science and Technology",
    attrTitle: "Project NEURON · Oyo State, Nigeria",
  },

  compare: {
    eyebrow: "The detail",
    h2: "Every feature, side by side.",
    body: "For teams that want to see the fine print before choosing.",
    columns: [
      { name: "Launch", price: "₦65k", per: "/mo" },
      { name: "Growth", price: "₦125k", per: "/mo", featured: true },
      { name: "Scale", price: "₦215k", per: "/mo" },
      { name: "Enterprise", price: "Custom" },
    ],
    groups: [
      {
        category: "Setup and scope",
        rows: [
          ["One-time setup fee", "₦60,000", "₦60,000", "₦60,000", "Custom"],
          ["AI modules deployed", "1", "2", "All 4", "All 4 (fully customised)"],
          ["Automated workflows", "—", "Up to 5", "Up to 15 (+₦15k each after)", "Unlimited"],
        ],
      },
      {
        category: "Customer-facing AI",
        rows: [
          ["AI chatbot with knowledge base", "✓", "✓", "✓", "✓"],
          ["Knowledge base configuration and deployment", "✓", "✓", "✓", "✓"],
          ["Human escalation workflow setup", "✓", "✓", "✓", "✓"],
          ["Multi-channel deployment (web, WhatsApp, email)", "—", "—", "✓", "✓"],
          ["Quarterly knowledge base refresh", "✓", "✓", "✓", "✓"],
        ],
      },
      {
        category: "Sales and marketing AI",
        rows: [
          ["AI-powered SEO content intelligence", "Basic", "Advanced", "Advanced", "Custom"],
          ["CRM integration and lead intelligence", "—", "✓", "✓", "✓"],
          ["Automated lead scoring and routing", "—", "✓", "✓", "✓"],
          ["Full CRM operations platform integration", "—", "—", "✓", "✓"],
        ],
      },
      {
        category: "Operations AI",
        rows: [
          ["Basic integration with existing systems", "✓", "✓", "✓", "✓"],
          ["Automated workflow deployment", "—", "Up to 5", "Up to 15", "Unlimited"],
          ["Human-in-the-loop escalation management", "—", "✓", "✓", "✓"],
        ],
      },
      {
        category: "Governance and optimisation",
        rows: [
          ["AI output quality monitoring", "✓", "✓", "✓", "✓"],
          ["Monthly AI performance review", "✓", "✓", "✓", "✓"],
          ["Monthly AI configuration review and optimisation", "—", "✓", "✓", "✓"],
          ["AI performance reporting and insights", "—", "✓", "✓", "✓"],
          ["Bi-annual AI strategy review", "—", "✓", "✓", "✓"],
          ["Monthly AI strategy and optimisation session", "—", "—", "✓", "✓"],
          ["Custom AI configuration and prompt engineering", "—", "—", "✓", "✓"],
          ["AI operations lead within ZDT", "—", "—", "✓", "✓"],
        ],
      },
      {
        category: "Enterprise-grade capabilities",
        rows: [
          ["AI ethics and bias auditing", "—", "—", "—", "✓"],
          ["Regulatory-compliant AI (CBN, NDPR, FCCPC)", "—", "—", "—", "✓"],
          ["Private or on-premise AI model deployment", "—", "—", "—", "✓"],
          ["Dedicated AI engineering team", "—", "—", "—", "✓"],
        ],
      },
    ],
  },

  addons: {
    eyebrow: "Extend your plan",
    h2: "Add-ons for AI Operations.",
    body: "Attach these to any tier. Billed monthly, cancellable anytime.",
    items: [
      { code: "AI01 · Workflows", title: "Additional managed AI workflow", blurb: "Beyond your plan's workflow quota. Full design, deployment, and ongoing management included.", price: "₦15,000 / workflow / mo" },
      { code: "AI02 · Channels", title: "Additional deployment channel", blurb: "Deploy your chatbot on another channel (WhatsApp, Instagram DM, custom app). Full integration.", price: "₦45,000 / channel / mo" },
      { code: "AI03 · Volume", title: "Extra AI usage credit", blurb: "Pool of model tokens for high-volume months. Rolls over up to 30 days if unused.", price: "₦30,000 / 500k tokens" },
      { code: "AI04 · Reviews", title: "Weekly optimisation session", blurb: "Move from monthly to weekly review of AI outputs, prompts, and workflow tuning.", price: "₦85,000 / month" },
      { code: "AI05 · Enablement", title: "AI-for-your-team workshop", blurb: "Half-day session teaching your team to use AI tools effectively. Department-specific playbooks included.", price: "₦150,000 / session" },
      { code: "AI06 · Dedicated", title: "Named AI operations engineer", blurb: "A senior AI engineer assigned to your account with priority queue and weekly briefings.", price: "₦160,000 / month" },
      { code: "AI07 · Compliance", title: "AI ethics and bias audit", blurb: "One-off audit of your deployed AI for bias, fairness, hallucination risk, and NDPR compliance.", price: "From ₦250,000 / audit" },
      { code: "AI08 · Advisory", title: "AI strategy sprint", blurb: "5-day engagement to define your AI roadmap: prioritised use cases, ROI model, governance framework.", price: "From ₦450,000 / sprint" },
      { code: "AI09 · Migration", title: "Model migration or consolidation", blurb: "Move from one AI provider to another, or consolidate multiple providers into one governed stack.", price: "From ₦180,000 / project" },
    ],
  },

  faq: {
    side: {
      eyebrow: "Common questions",
      h2: "The things people ask about production AI.",
      p: "If your question isn't here, ask on the free audit call. We answer straight, not in sales language.",
    },
    items: [
      { q: "Are you just selling us ChatGPT wrapped in a website?", a: "No. What you get is: (1) a use case scoped to a real business problem, (2) a model chosen to fit that problem (Claude, GPT, Gemini, or open-source depending on what's right), (3) integration with your actual systems (CRM, helpdesk, website, WhatsApp), (4) prompt engineering tuned to your voice and edge cases, (5) monitoring for hallucination and quality drift, and (6) monthly optimisation. If you wanted just ChatGPT you could subscribe yourself for $20." },
      { q: "Whose AI is behind this? Claude, GPT, Gemini?", a: "Model-agnostic by default. We choose the model that fits the use case: Claude for long-context reasoning and safety-critical tasks, GPT-4 for broad knowledge and speed, Gemini for multi-modal, open-source models (Llama, Mistral) for on-premise or cost-sensitive workloads. You can specify a preferred model. For Enterprise plans, we can deploy models on your own infrastructure." },
      { q: "How do we know it's not hallucinating and giving wrong info to customers?", a: "Three layers of defence: (1) the AI is grounded in your knowledge base, not free-roaming, so it can only answer from vetted content; (2) confidence thresholds trigger human escalation on uncertain answers; (3) monthly review of a sampled set of conversations, plus real-time monitoring for common failure patterns. When it does miss, the review process feeds fixes back into the knowledge base and prompts." },
      { q: "Can we bring our own AI provider?", a: "Yes. If you have an existing Anthropic, OpenAI, or Azure OpenAI account, we deploy against your keys. Your usage bills come to you directly. Our fee covers the operations and management on top. This is common with clients who have compliance requirements around where model calls originate." },
      { q: "What happens when the AI messes up?", a: "Depends on severity. For chatbots: the response is logged, human escalation triggers if confidence was flagged, and the case feeds into the monthly review. For workflows: any workflow with financial or customer-facing impact runs through a human-in-the-loop gate before execution. Enterprise plans include documented incident response for AI failures with root-cause analysis and public-facing communication support if needed." },
      { q: "What counts as a \"managed AI workflow\"?", a: "A workflow is an end-to-end automation that involves at least one AI decision point plus integration with two or more systems. Examples: lead intake, enrichment, scoring, and CRM routing. Or: support ticket triage, categorisation, drafting a reply, and human review. A one-step automation (e.g. \"AI summarises this document\") is a feature within a workflow, not a workflow itself. On a 3-workflow plan you're building 3 of these end-to-end systems." },
      { q: "Can I cancel anytime?", a: "Yes. Monthly billing, no long-term contract. Setup fees are non-refundable once work has started because they cover real engineering effort upfront. On offboarding we hand over the workflow configurations, prompts, and integration credentials for a clean transition." },
    ],
  },

  related: {
    eyebrow: "Complete the picture",
    h2: "AI Ops is one layer. Here's the other three.",
    cards: [
      { num: "Track 01 · Infrastructure", title: "Business IT Management", blurb: "Managed M365, Google Workspace, Zoho. User lifecycle, email security, helpdesk, licence optimisation.", priceLabel: "From ₦75,000/mo", href: "/solutions/business-it" },
      { num: "Track 02 · Infrastructure", title: "Digital Systems Management", blurb: "Security patching, WAF, backups, uptime monitoring, DR drills. Infrastructure guarded and governed.", priceLabel: "From ₦60,000/mo", href: "/solutions/digital-systems" },
      { num: "Track 03 · Intelligence", title: "Data and Analytics", blurb: "Managed Power BI dashboards, monthly intelligence briefs, forecasting, cohort analysis.", priceLabel: "From ₦90,000/mo", href: "/solutions/data-analytics" },
    ],
  },

  cta: {
    eyebrow: "Ready when you are",
    h2Lead: "Your AI.",
    h2Accent: "In production.",
    body: "30-minute call, then a written AI opportunity audit of where automation would pay back fastest in your business. You get the audit even if you don't sign.",
    ghostLabel: "See all services",
  },
};
