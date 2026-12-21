import type { SolutionData } from "../types";

export const digitalSystems: SolutionData = {
  breadcrumb: "Digital Systems Management",

  hero: {
    trackNum: "Track 02",
    layerLabel: "Infrastructure Layer",
    h1Line1: "Your systems. Guarded.",
    h1Accent: "Never guessing.",
    sub: "Security patching, vulnerability scanning, WAF, backup verification, uptime monitoring, SSL, DNS. Infrastructure management at the systems level, delivered by engineers who watch continuously.",
    pills: [
      { pre: "From ", strong: "₦60,000", post: "/mo" },
      { strong: "99.9%", post: " uptime target" },
      { strong: "24/7", post: " monitoring" },
    ],
    mini: {
      title: "Systems Posture · Live",
      status: "7 sites monitored",
      cells: [
        { k: "Uptime (30d)", v: "99.97", u: "%" },
        { k: "Vulns patched", v: "124" },
        { k: "Backups verified", v: "210/210" },
        { k: "SSL grade", v: "A+" },
      ],
      events: [
        {
          icon: "ok",
          type: "Patch deployed",
          target: "CAPRO Global · WordPress core 6.7",
          time: "just now",
          code: "PCH-1194",
        },
        {
          icon: "ok",
          type: "Backup verified",
          target: "EHD Group · 47GB restored to staging",
          time: "3m ago",
          code: "BKP-2847",
        },
        {
          icon: "warn",
          type: "WAF blocked",
          target: "firstworldcommunities.com · SQL injection attempt",
          time: "8m ago",
          code: "WAF-0089",
        },
        {
          icon: "ok",
          type: "SSL renewed",
          target: "canadiancompanion.ca · 90-day cycle",
          time: "18m ago",
          code: "SSL-4402",
        },
        {
          icon: "info",
          type: "Uptime check",
          target: "thelibertyassembly.ca · 99.99% MTD",
          time: "24m ago",
          code: "UPT-3388",
        },
        {
          icon: "ok",
          type: "DNS updated",
          target: "anohgas.com · MX record migrated",
          time: "38m ago",
          code: "DNS-0156",
        },
        {
          icon: "ok",
          type: "Deployment complete",
          target: "RCCG Solid Rock · new blog theme",
          time: "52m ago",
          code: "DEP-0710",
        },
        {
          icon: "warn",
          type: "CVE-2026-1442",
          target: "Investment One · patched pre-disclosure",
          time: "1h ago",
          code: "CVE-1442",
        },
      ],
    },
  },

  trust: {
    label: "Aligned with",
    badges: [
      "ISO 27001 methodology",
      "OWASP Top 10 baseline",
      "Cloudflare Partner",
      "AWS Well-Architected",
    ],
  },

  features: {
    eyebrow: "What we manage",
    h2Lead: "Systems management.",
    h2Accent: "Not content maintenance.",
    body: "Five capability groups delivered continuously. Every plan includes monitoring and patching. Higher tiers add active threat response and DR drills.",
    groups: [
      {
        num: "Group 01",
        title: "Patching and Vulnerability",
        blurb:
          "Keep the front door locked. Every day, not just when a scanner tells you.",
        items: [
          {
            text: "Monthly security patching (OS, app, dependency layers)",
            tier: "Solo/Micro",
          },
          {
            text: "Weekly automated vulnerability scanning",
            tier: "All plans",
          },
          {
            text: "Weekly patching with expedited release cycle",
            tier: "Advanced+",
          },
          {
            text: "Daily vulnerability scanning with auto-remediation",
            tier: "Advanced+",
          },
          {
            text: "Bi-annual vulnerability assessment and posture report",
            tier: "Elite+",
          },
        ],
      },
      {
        num: "Group 02",
        title: "Backup and Continuity",
        blurb: "A backup is only real if it restores. We verify every one.",
        items: [
          {
            text: "Daily encrypted off-site backup with integrity verification",
            tier: "All plans",
          },
          { text: "Automated backup restoration testing", tier: "Advanced+" },
          { text: "Bi-annual disaster recovery drills", tier: "Elite+" },
          { text: "Documented continuity playbook", tier: "Elite+" },
          { text: "Multi-site failover architecture", tier: "Enterprise" },
        ],
      },
      {
        num: "Group 03",
        title: "Uptime and Performance",
        blurb:
          "We watch continuously so you don't hear about outages from your customers first.",
        items: [
          {
            text: "24/7 uptime and availability monitoring",
            tier: "All plans",
          },
          {
            text: "SSL/TLS certificate management and renewal",
            tier: "All plans",
          },
          { text: "DNS health monitoring", tier: "All plans" },
          {
            text: "CDN configuration and performance optimisation",
            tier: "Advanced+",
          },
          {
            text: "Proactive performance monitoring and optimisation",
            tier: "Advanced+",
          },
          {
            text: "Load balancing and auto-scaling management",
            tier: "Elite+",
          },
        ],
      },
      {
        num: "Group 04",
        title: "Security Posture and Response",
        blurb:
          "When someone tries to break in, we notice, respond, and document what happened.",
        items: [
          {
            text: "Web Application Firewall (WAF) deployment",
            tier: "Advanced+",
          },
          { text: "Monthly database security log review", tier: "Advanced+" },
          {
            text: "Advanced threat detection and incident response",
            tier: "Elite+",
          },
          {
            text: "Infrastructure architecture review (quarterly)",
            tier: "Elite+",
          },
          {
            text: "Custom compliance framework (NDPR, PCI-DSS, HIPAA)",
            tier: "Enterprise",
          },
          {
            text: "Dedicated infrastructure engineering team",
            tier: "Enterprise",
          },
        ],
      },
      {
        num: "Group 05",
        title: "Deployment and Change Management",
        blurb:
          "Change is where things break. Every deployment goes through review, staging, and rollback planning.",
        fullWidth: true,
        items: [
          { text: "1 managed content deployment/month", tier: "Solo/Micro" },
          { text: "3 managed content deployments/month", tier: "Advanced" },
          { text: "5 managed content deployments/month", tier: "Elite" },
          { text: "8-hour incident response SLA", tier: "Solo/Micro" },
          { text: "4-hour critical incident response SLA", tier: "Advanced" },
          { text: "2-hour critical incident response SLA", tier: "Elite+" },
        ],
      },
    ],
  },

  pricing: {
    eyebrow: "Choose your tier",
    h2Lead: "Four plans.",
    h2Accent: "Sized to your surface area.",
    body: "Every plan is monthly, cancellable anytime. Scale up when you add applications or infrastructure. Take plans in two or more tracks and get 7.5% off.",
    tiers: [
      {
        name: "Tier 01",
        title: "Core",
        who: "Primary web presence. Foundational digital infrastructure for small businesses with a primary website.",
        price: "₦60,000",
        per: "/month",
        setup: "1 primary site · 8-hour response SLA",
        items: [
          "Monthly security patching (OS, app, dependency layers)",
          "Weekly automated vulnerability scanning",
          "Daily encrypted off-site backup with integrity verification",
          "24/7 uptime and availability monitoring",
          "SSL/TLS certificate management and renewal",
          "DNS health monitoring",
          "Monthly digital systems health report",
          "1 managed content deployment/month",
          "8-hour incident response SLA",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 02",
        title: "Advanced",
        who: "Enhanced infrastructure with active threat management and performance optimisation.",
        price: "₦100,000",
        per: "/month",
        setup: "Multi-app · 4-hour response SLA",
        featured: true,
        badge: "Most popular",
        items: [
          "Everything in Core",
          "Weekly security patching with expedited release cycle",
          "Daily vulnerability scanning with automated remediation",
          "Web Application Firewall (WAF) deployment and management",
          "CDN configuration and performance optimisation",
          "Proactive performance monitoring and optimisation",
          "Monthly database security log review and access permissions audit",
          "3 managed content deployments/month",
          "4-hour critical incident response SLA",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 03",
        title: "Elite",
        who: "Complex infrastructure. Full-spectrum operations with advanced security architecture and continuity.",
        price: "₦185,000",
        per: "/month",
        setup: "Complex infra · 2-hour SLA",
        items: [
          "Everything in Advanced",
          "On-release critical patch deployment",
          "Advanced threat detection and incident response",
          "Bi-annual vulnerability assessment and security posture report",
          "Infrastructure architecture review (quarterly)",
          "Load balancing and auto-scaling management",
          "5 managed content deployments/month",
          "Monthly executive security briefing",
          "Bi-annual disaster recovery (DR) test",
        ],
        ctaPrimary: "Get started",
      },
      {
        name: "Tier 04",
        title: "Enterprise",
        who: "Large organisations, public sector, healthcare, and multi-location deployments with complex requirements.",
        price: "Custom pricing",
        priceSmall: true,
        setup: "Bespoke · Custom SLA",
        items: [
          "Everything in Elite, fully customised",
          "Multi-environment and multi-site management",
          "Dedicated infrastructure engineering team",
          "Custom SLA with bespoke response commitments",
          "24/7 dedicated on-call engineering support",
          "On-site deployment and support (Lagos + nationwide)",
          "Custom compliance frameworks (PCI-DSS, HIPAA, NDPR)",
          "Regulatory reporting and governance framework",
        ],
        ctaPrimary: "Request custom proposal",
      },
    ],
  },

  useCases: {
    eyebrow: "Real scenarios",
    h2: "Three moments when systems management earns its price.",
    body: "Each of these is a version of a real client engagement in the last 18 months. Names generalised, numbers not.",
    cards: [
      {
        tag: "Advanced",
        title: "The e-commerce site that kept collapsing at peak sales.",
        rows: [
          {
            label: "The problem",
            text: "Traffic spikes during promo weekends crashed the site. Losing an estimated ₦500k+ per hour of downtime. WAF absent. CDN misconfigured. Origin overloaded.",
          },
          {
            label: "What we did",
            text: "Advanced plan onboarding. WAF deployed, CDN caching rules corrected, database queries optimised, load balancing configured, performance headroom monitored.",
          },
        ],
        outcome:
          "▲ Zero downtime through Black Friday. Page load times cut 60%.",
      },
      {
        tag: "Elite",
        title: "The professional services firm hit by a ransomware attempt.",
        rows: [
          {
            label: "The problem",
            text: "Attempt blocked at perimeter, but the incident exposed how weak backup and recovery had been. No verified restores. No DR playbook. Insurance premium reviewed.",
          },
          {
            label: "What we did",
            text: "Elite plan with verified backups, DR drills every six months, threat detection and response tuned, security posture report shared with the insurer.",
          },
        ],
        outcome: "▲ Full recovery tested. Insurance premium reduced 30%.",
      },
      {
        tag: "Enterprise",
        title: "The healthcare client under regulatory scrutiny.",
        rows: [
          {
            label: "The problem",
            text: "Regulator requested documented security posture, incident response process, and DR evidence for annual review. Multi-site infrastructure. Sensitive data.",
          },
          {
            label: "What we did",
            text: "Enterprise with a custom compliance framework, dedicated engineering team, on-site deployment support, regulator-facing documentation pack.",
          },
        ],
        outcome: "▲ Audit passed. Zero security incidents since onboarding.",
      },
    ],
  },

  story: {
    metaLabel: "CAPRO International · capro.global · Advanced plan",
    metrics: [
      { v: "99.98", u: "%", k: "Uptime last 6 mo" },
      { v: "0", k: "PHP-FPM crashes since" },
      { v: "72", u: "%", k: "Bot traffic filtered" },
      { v: "A+", k: "SSL grade sustained" },
    ],
    eyebrow: "Client story",
    h2: "CAPRO's site kept dying. Nobody could figure out why.",
    quote:
      "We'd tried three vendors before STAXIS. Everyone had a theory. STAXIS just fixed the actual problem: PHP-FPM tuning, swap misconfiguration, and 70% of our traffic was bots. Six months of quiet since.",
    attrInitials: "CT",
    attrName: "CAPRO Technology Team",
    attrTitle: "CAPRO International · Lagos",
  },

  compare: {
    eyebrow: "The detail",
    h2: "Every feature, side by side.",
    body: "For teams that want to see the fine print before choosing.",
    columns: [
      { name: "Core", price: "₦60k", per: "/mo" },
      { name: "Advanced", price: "₦100k", per: "/mo", featured: true },
      { name: "Elite", price: "₦185k", per: "/mo" },
      { name: "Enterprise", price: "Custom" },
    ],
    groups: [
      {
        category: "Response and scope",
        rows: [
          [
            "Incident response SLA",
            "8 hours",
            "4 hours (critical)",
            "2 hours (critical)",
            "Custom",
          ],
          ["Managed content deployments / month", "1", "3", "5", "Unlimited"],
          [
            "Infrastructure scope",
            "1 primary site",
            "Multi-app",
            "Complex infra",
            "Multi-site",
          ],
        ],
      },
      {
        category: "Patching and vulnerability",
        rows: [
          [
            "Security patching cadence",
            "Monthly",
            "Weekly (expedited)",
            "On-release critical",
            "Custom",
          ],
          [
            "Vulnerability scanning cadence",
            "Weekly",
            "Daily (auto-remediation)",
            "Daily + assessment",
            "Continuous",
          ],
          ["Bi-annual vulnerability assessment", "—", "—", "✓", "✓"],
        ],
      },
      {
        category: "Backup and continuity",
        rows: [
          ["Daily encrypted off-site backup", "✓", "✓", "✓", "✓"],
          ["Automated restoration testing", "—", "✓", "✓", "✓"],
          ["Bi-annual DR drill", "—", "—", "✓", "✓"],
          ["Multi-site failover architecture", "—", "—", "—", "✓"],
        ],
      },
      {
        category: "Uptime and performance",
        rows: [
          ["24/7 uptime monitoring", "✓", "✓", "✓", "✓"],
          ["SSL/TLS management and renewal", "✓", "✓", "✓", "✓"],
          ["DNS health monitoring", "✓", "✓", "✓", "✓"],
          ["CDN configuration and optimisation", "—", "✓", "✓", "✓"],
          ["Proactive performance monitoring", "—", "✓", "✓", "✓"],
          ["Load balancing and auto-scaling", "—", "—", "✓", "✓"],
        ],
      },
      {
        category: "Security posture and response",
        rows: [
          ["Web Application Firewall (WAF)", "—", "✓", "✓", "✓"],
          ["Monthly database security log review", "—", "✓", "✓", "✓"],
          ["Advanced threat detection and response", "—", "—", "✓", "✓"],
          ["Quarterly infrastructure architecture review", "—", "—", "✓", "✓"],
          ["Custom compliance framework", "—", "—", "—", "✓"],
        ],
      },
      {
        category: "Reporting and reviews",
        rows: [
          ["Monthly digital systems health report", "✓", "✓", "✓", "✓"],
          ["Monthly executive security briefing", "—", "—", "✓", "✓"],
          ["Dedicated infrastructure engineering team", "—", "—", "—", "✓"],
          ["24/7 on-call engineering support", "—", "—", "—", "✓"],
        ],
      },
    ],
  },

  addons: {
    eyebrow: "Extend your plan",
    h2: "Add-ons for Digital Systems.",
    body: "Attach these to any tier. Billed monthly, cancellable anytime.",
    items: [
      {
        code: "S01 · Deployments",
        title: "Extra managed content deployment",
        blurb:
          "Beyond your plan's monthly deployment quota. Full staging, review, and rollback plan included.",
        price: "₦15,000 / deployment",
      },
      {
        code: "S02 · Response",
        title: "After-hours priority response",
        blurb:
          "Weekend and 6pm to 8am response coverage. On-call engineer with 2-hour SLA on critical incidents.",
        price: "₦40,000 / month",
      },
      {
        code: "S03 · Capacity",
        title: "Additional site or app",
        blurb:
          "Add another site or application to your plan's scope. Full monitoring, patching, and backup included.",
        price: "₦35,000 / site / mo",
      },
      {
        code: "S04 · Assurance",
        title: "Ad-hoc DR drill",
        blurb:
          "Run a full disaster recovery drill outside your plan's included cadence. Documented outcome and improvements.",
        price: "₦85,000 / drill",
      },
      {
        code: "S05 · Assurance",
        title: "Penetration test coordination",
        blurb:
          "We coordinate with a third-party pentester, review findings, and implement fixes. Full report delivered.",
        price: "From ₦180,000 / test",
      },
      {
        code: "S06 · Response",
        title: "Incident response retainer",
        blurb:
          "Reserved engineer hours for critical response. Available on-demand, drawn from a monthly pool.",
        price: "₦95,000 / month",
      },
      {
        code: "S07 · Compliance",
        title: "Quarterly compliance report",
        blurb:
          "Formal quarterly report for regulators or insurers. Aligned with NDPR, PCI-DSS, or ISO 27001 references.",
        price: "₦60,000 / quarter",
      },
      {
        code: "S08 · Dedicated",
        title: "Named infrastructure engineer",
        blurb:
          "A senior infrastructure engineer assigned to your account with priority queue and monthly briefings.",
        price: "₦140,000 / month",
      },
      {
        code: "S09 · Advisory",
        title: "Architecture review sprint",
        blurb:
          "One-off deep review of your current architecture. Written recommendations with sequenced improvements.",
        price: "From ₦220,000 / sprint",
      },
    ],
  },

  faq: {
    side: {
      eyebrow: "Common questions",
      h2: "The things people ask us about systems management.",
      p: "If your question isn't here, ask on the free audit call. We answer straight, not in sales language.",
    },
    items: [
      {
        q: "Do you manage the actual servers, or just monitor them?",
        a: "Both. We manage the OS layer, application runtime, dependencies, security patches, backups, monitoring, and change management. If you're on managed hosting like AWS, DigitalOcean, or shared cPanel we work within that environment. If you have dedicated servers or on-premise infrastructure, we manage those directly under root or admin access, governed by our documented change management process.",
      },
      {
        q: "We're on AWS, DigitalOcean, or Cloudflare already. Can you still help?",
        a: "Yes. That's the majority of our clients. We work inside your existing provider account as a delegated technical operator. You keep ownership. We handle the ongoing patching, monitoring, backups, WAF, CDN, and DR. Your cloud bill stays with your cloud vendor. Our fee covers the operational management on top.",
      },
      {
        q: 'What counts as a "managed content deployment"?',
        a: "Any change we push to your production environment on your behalf: WordPress plugin updates, theme changes, new landing pages, custom code deployments, DB migrations. Each deployment includes staging test, rollback plan, and a change log entry. It doesn't include full-site rebuilds or new custom development, that's on-demand work.",
      },
      {
        q: "Can you take over from our existing hosting provider without downtime?",
        a: "Yes. Standard onboarding includes a 48-hour discovery, credential handover, and parallel monitoring window before we assume SLA. If you're also migrating hosting we handle DNS cutover with TTL prep and monitored propagation. Users typically don't notice the transition.",
      },
      {
        q: "What's your process when we get attacked?",
        a: "If an attack triggers our detection (Advanced plan and above), the on-call engineer contacts your point of contact within the SLA window, isolates affected systems, preserves logs for forensics, applies the emergency patches or WAF rules to close the vector, verifies backup integrity, and files a written incident report within 24 hours. Elite and Enterprise plans include full incident response runbooks and post-mortem sessions.",
      },
      {
        q: "Do you provide the cloud hosting or licensing, or do we buy it separately?",
        a: "You buy it separately, we manage it. Keeps ownership clean: your data lives in your accounts, your bills go to you, we bill you for the ongoing management. If you want us to procure and manage licensing on your behalf, we can quote that as an add-on.",
      },
      {
        q: "Can I cancel my plan anytime?",
        a: "Yes. Monthly billing, no long-term contract. If you want to leave, you get 30 days of transition support included and we hand over all documentation, credentials, and configuration for a clean handover.",
      },
    ],
  },

  related: {
    eyebrow: "Complete the picture",
    h2: "Digital Systems is one layer. Here's the other three.",
    cards: [
      {
        num: "Track 01 · Infrastructure",
        title: "Business IT Management",
        blurb:
          "Managed M365, Google Workspace, Zoho. User lifecycle, email security, helpdesk, licence optimisation.",
        priceLabel: "From ₦75,000/mo",
        href: "/solutions/business-it",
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
    h2Lead: "Your infrastructure.",
    h2Accent: "Guarded and governed.",
    body: "30-minute call, then a written posture audit of your current systems. Attack surface, backup gaps, uptime risk, patching status, incident readiness. You get the report even if you don't sign.",
    ghostLabel: "See all services",
  },
};
