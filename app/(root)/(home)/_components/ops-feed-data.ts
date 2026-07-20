export type OpsEventKind = "ok" | "warn" | "info";

export interface OpsEvent {
  kind: OpsEventKind;
  type: string;
  target: string;
  time: string;
  code: string;
}

/**
 * Illustrative operations events for the hero panel.
 *
 * Targets are deliberately anonymised by sector rather than named. The source
 * mockup used real client names next to security events (phishing attempts,
 * licence expiry), which would publish client posture on a public page.
 * If this is ever wired to live NOC data, it must stay anonymised.
 */
export const OPS_EVENTS: OpsEvent[] = [
  {
    kind: "ok",
    type: "Backup verified",
    target: "Construction client · SharePoint",
    time: "just now",
    code: "BKP-2847",
  },
  {
    kind: "ok",
    type: "Patch deployed",
    target: "Manufacturing client · Windows Server",
    time: "42s ago",
    code: "PCH-1194",
  },
  {
    kind: "info",
    type: "Ticket resolved",
    target: "Public sector client · Mail delivery",
    time: "2m ago",
    code: "TKT-3021",
  },
  {
    kind: "warn",
    type: "Threat blocked",
    target: "Financial services client · Phishing attempt",
    time: "4m ago",
    code: "THR-0089",
  },
  {
    kind: "ok",
    type: "SSL renewed",
    target: "Property client · Primary domain",
    time: "7m ago",
    code: "SSL-4402",
  },
  {
    kind: "ok",
    type: "MFA enforced",
    target: "Non-profit client · 3 new users",
    time: "12m ago",
    code: "USR-8814",
  },
  {
    kind: "info",
    type: "Report delivered",
    target: "Engineering client · Monthly IT health",
    time: "18m ago",
    code: "RPT-0710",
  },
  {
    kind: "ok",
    type: "Uptime check",
    target: "Retail client · 99.98% MTD",
    time: "22m ago",
    code: "UPT-3388",
  },
  {
    kind: "warn",
    type: "Licence expiring",
    target: "Media client · M365 Business (12 days)",
    time: "31m ago",
    code: "LIC-2205",
  },
  {
    kind: "ok",
    type: "DNS updated",
    target: "Logistics client · Zone records",
    time: "44m ago",
    code: "DNS-0156",
  },
];
