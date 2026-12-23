"use client";

import { useEffect, useState } from "react";

type OpsEvent = {
  icon: "ok" | "warn" | "info";
  type: string;
  target: string;
  time: string;
  code: string;
};

const EVENTS: OpsEvent[] = [
  { icon: "ok", type: "Backup verified", target: "EHD Group · SharePoint", time: "just now", code: "BKP-2847" },
  { icon: "ok", type: "Patch deployed", target: "CAPRO Global · Windows Server", time: "42s ago", code: "PCH-1194" },
  { icon: "info", type: "Ticket resolved", target: "Oyo State MoEST · Zoho mail delivery", time: "2m ago", code: "TKT-3021" },
  { icon: "warn", type: "Threat blocked", target: "Investment One · Phishing attempt", time: "4m ago", code: "THR-0089" },
  { icon: "ok", type: "SSL renewed", target: "firstworldcommunities.com", time: "7m ago", code: "SSL-4402" },
  { icon: "ok", type: "MFA enforced", target: "RCCG Solid Rock · 3 new users", time: "12m ago", code: "USR-8814" },
  { icon: "info", type: "Report delivered", target: "Armeco Engineering · Monthly IT health", time: "18m ago", code: "RPT-0710" },
  { icon: "ok", type: "Uptime check", target: "Wholesale Beauty Hub · 99.98% MTD", time: "22m ago", code: "UPT-3388" },
  { icon: "warn", type: "License expiring", target: "Fresh Youth MK · M365 Business (12 days)", time: "31m ago", code: "LIC-2205" },
  { icon: "ok", type: "DNS updated", target: "canadiancompanion.ca", time: "44m ago", code: "DNS-0156" },
];

const ICON_GLYPH: Record<OpsEvent["icon"], string> = {
  ok: "✓",
  warn: "!",
  info: "i",
};

const VISIBLE = 5;
const ROTATE_MS = 4500;

export function OpsPanel() {
  // Starts at 0 so the server and the first client render produce identical
  // markup; rotation only begins after mount. Randomising or time-seeding the
  // initial offset here would be a guaranteed hydration mismatch.
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = setInterval(
      () => setOffset((o) => (o + 1) % EVENTS.length),
      ROTATE_MS,
    );
    return () => clearInterval(id);
  }, []);

  const rotated = [...EVENTS.slice(offset), ...EVENTS.slice(0, offset)].slice(
    0,
    VISIBLE,
  );

  return (
    <div className="ops-panel">
      <div className="ops-header">
        <div className="ops-title">
          <span className="live-dot" />
          Live operations feed
        </div>
        <div className="ops-status">STAXIS-NOC-01</div>
      </div>

      <div className="ops-feed">
        {rotated.map((e) => (
          // Keyed by code so React replaces rows on rotation rather than
          // patching them in place — that's what re-triggers the slide-in.
          <div className="ops-item" key={e.code}>
            <div className={`ops-icon ${e.icon}`}>{ICON_GLYPH[e.icon]}</div>
            <div className="ops-body">
              <span className="ops-event-title">{e.type}</span>
              <p>{e.target}</p>
            </div>
            <div className="ops-time">
              {e.code}
              <br />
              {e.time}
            </div>
          </div>
        ))}
      </div>

      <div className="ops-footer">
        <span>7 clients monitored</span>
        <span>● All systems nominal</span>
      </div>
    </div>
  );
}
