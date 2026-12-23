"use client";

import { useEffect, useState } from "react";

export type MiniEvent = {
  icon: "ok" | "warn" | "info";
  type: string;
  target: string;
  time: string;
  code: string;
};

export type MiniCell = {
  k: string;
  v: string;
  u?: string;
  trend?: string;
  trendDown?: boolean;
};

export type MiniPanelData = {
  title: string;
  status: string;
  cells: MiniCell[];
  events?: MiniEvent[];
};

const ICON_GLYPH: Record<MiniEvent["icon"], string> = {
  ok: "✓",
  warn: "!",
  info: "i",
};

const VISIBLE = 4;
const ROTATE_MS = 4500;

// The per-page hero signature panel. Header + summary cells, an optional
// `signature` widget (uptime gauge / insight+chart / workflow), and an optional
// rotating feed. Feed starts at offset 0 so SSR and first client render match.
export function MiniPanel({
  data,
  signature,
}: {
  data: MiniPanelData;
  signature?: React.ReactNode;
}) {
  const [offset, setOffset] = useState(0);
  const events = data.events;

  useEffect(() => {
    if (!events || events.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = setInterval(
      () => setOffset((o) => (o + 1) % events.length),
      ROTATE_MS,
    );
    return () => clearInterval(id);
  }, [events]);

  const rotated = events
    ? [...events.slice(offset), ...events.slice(0, offset)].slice(0, VISIBLE)
    : [];

  return (
    <div className="mini-panel">
      <div className="mini-header">
        <div className="mini-title">
          <span className="live-dot" />
          {data.title}
        </div>
        <div className="mini-status">{data.status}</div>
      </div>
      <div className="mini-summary">
        {data.cells.map((c) => (
          <div className="mini-cell" key={c.k}>
            <div className="k">{c.k}</div>
            <div className="v">
              {c.v}
              {c.u && <span className="u">{c.u}</span>}
            </div>
            {c.trend && (
              <div className={`trend${c.trendDown ? " down" : ""}`}>
                {c.trend}
              </div>
            )}
          </div>
        ))}
      </div>

      {signature}

      {events && (
        <div className="mini-feed">
          {rotated.map((e) => (
            <div className="mini-item" key={e.code}>
              <div className={`mini-icon ${e.icon}`}>{ICON_GLYPH[e.icon]}</div>
              <div>
                <h6>{e.type}</h6>
                <p>{e.target}</p>
              </div>
              <div className="mini-time">
                {e.code}
                <br />
                {e.time}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
