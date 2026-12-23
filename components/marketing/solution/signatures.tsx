"use client";

import { useEffect, useState } from "react";

/* ── Uptime gauge (digital-systems) ───────────────────────────────────────
   Static. 30 bars; positions 7 and 23 (1-indexed) are dipped `.warn`, matching
   the reference. */
const UPTIME_BARS = Array.from({ length: 30 }, (_, i) =>
  i === 6 || i === 22 ? "warn" : "",
);

export function UptimeGauge() {
  return (
    <div className="uptime-strip">
      <div className="uptime-label">
        <span>Uptime · last 30 days</span>
        <span className="val">● 99.97%</span>
      </div>
      <div className="uptime-bars">
        {UPTIME_BARS.map((cls, i) => (
          <div className={`uptime-bar${cls ? " " + cls : ""}`} key={i} />
        ))}
      </div>
    </div>
  );
}

/* ── Insight panel + revenue chart (data-analytics) ───────────────────────
   Insight text rotates every 6s with a fade, per the reference. Chart is
   static. `body` carries an <em>; rendered via a small parts model rather than
   dangerouslySetInnerHTML. */
type InsightPart = { text: string; em?: boolean };

const INSIGHTS: InsightPart[][] = [
  [
    { text: "ROAS dropped 14% because " },
    { text: "Meta CPMs rose across your top 3 audiences.", em: true },
    { text: " Recommendation: reallocate ₦450k from cold to warm retargeting this week." },
  ],
  [
    { text: "Repeat customer AOV is " },
    { text: "2.4x first-time buyers.", em: true },
    { text: " Retention email flow is under-invested. Move ₦200k/mo from acquisition to lifecycle." },
  ],
  [
    { text: "Q3 cohort at week 12 shows " },
    { text: "62% retention, up from 51% in Q2.", em: true },
    { text: " The product change in July is working. Repeat for the checkout flow." },
  ],
  [
    { text: "Weekday conversion is 3.1%, weekend 5.4%. " },
    { text: "Shift ad delivery to Fri-Sun", em: true },
    { text: " for an estimated 22% ROAS lift with same budget." },
  ],
];

const CHART_HEIGHTS = [35, 42, 48, 45, 52, 58, 55, 68, 72, 78, 82, 92];

export function InsightChart() {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    let fadeTimeout: ReturnType<typeof setTimeout> | undefined;
    const id = setInterval(() => {
      setVisible(false);
      fadeTimeout = setTimeout(() => {
        setIdx((i) => (i + 1) % INSIGHTS.length);
        setVisible(true);
      }, 300);
    }, 6000);
    return () => {
      clearInterval(id);
      if (fadeTimeout) clearTimeout(fadeTimeout);
    };
  }, []);

  return (
    <>
      <div className="insight-panel" style={{ opacity: visible ? 1 : 0 }}>
        <div className="label">Insight of the day</div>
        <div className="body">
          {INSIGHTS[idx].map((p, i) =>
            p.em ? <em key={i}>{p.text}</em> : <span key={i}>{p.text}</span>,
          )}
        </div>
      </div>
      <div className="chart-strip">
        <div className="chart-label">
          <span>Revenue · last 12 weeks</span>
          <span className="val">▲ +34%</span>
        </div>
        <div className="chart-bars">
          {CHART_HEIGHTS.map((h, i) => (
            <div className="chart-bar" key={i} style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </>
  );
}

/* ── Live workflow (ai-operations) ────────────────────────────────────────
   The active node advances every 2.5s; nodes before it are `.done`. Starts at
   index 2 (Route) to match the reference's initial render. */
const FLOW_STEPS = ["Intake", "Score", "Route", "Notify"];

export function WorkflowFlow() {
  const [active, setActive] = useState(2);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = setInterval(
      () => setActive((a) => (a + 1) % FLOW_STEPS.length),
      2500,
    );
    return () => clearInterval(id);
  }, []);

  return (
    <div className="ai-workflow">
      <div className="label">
        <span>Live workflow · lead routing</span>
        <span style={{ color: "#7ADB8F" }}>● Running</span>
      </div>
      <div className="flow-steps">
        {FLOW_STEPS.map((step, i) => (
          <div key={step} style={{ display: "contents" }}>
            <div
              className={`flow-node${
                i < active ? " done" : i === active ? " active" : ""
              }`}
            >
              {step}
            </div>
            {i < FLOW_STEPS.length - 1 && <div className="flow-arrow">→</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
