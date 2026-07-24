"use client";

import React from "react";
import "./analytics.css";

/**
 * Analytics is not wired to a data source yet — the nav marks it "Soon". The two
 * charts below are ILLUSTRATIVE placeholders kept from the original page, and
 * the header says so on the page itself so the numbers can't be mistaken for
 * real traffic.
 *
 * Charts are hand-built (CSS bars + an SVG polyline) to match `/a/dashboard`,
 * which is the established idiom in this app — recharts is not used anywhere
 * else on the STAXIS surface.
 */

const visitData = [
  { day: "Mon", visits: 4100 },
  { day: "Tue", visits: 3000 },
  { day: "Wed", visits: 2000 },
  { day: "Thu", visits: 2800 },
  { day: "Fri", visits: 1900 },
  { day: "Sat", visits: 2400 },
  { day: "Sun", visits: 3600 },
];

const speedData = [
  { day: "Mon", speed: 2.4 },
  { day: "Tue", speed: 1.2 },
  { day: "Wed", speed: 3.8 },
  { day: "Thu", speed: 3.9 },
  { day: "Fri", speed: 4.8 },
  { day: "Sat", speed: 3.8 },
  { day: "Sun", speed: 4.2 },
];

const SPEED_MAX = 8; // matches the original 0–8 y-scale

export default function AnalyticsPage() {
  const maxVisits = Math.max(...visitData.map((d) => d.visits));

  // Polyline in a 0–100 viewBox; the SVG stretches with `preserveAspectRatio="none"`
  // and the stroke is kept uniform via `vector-effect`. Dots are HTML so they
  // stay circular at any container width.
  const points = speedData
    .map((d, i) => {
      const x = (i / (speedData.length - 1)) * 100;
      const y = 100 - (d.speed / SPEED_MAX) * 100;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-sub">
            Traffic and performance for your web properties
          </p>
        </div>
        <span className="tag tag-warn">Sample data</span>
      </div>

      <div className="grid-2">
        {/* Website visits */}
        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Website Visits</div>
              <div className="card-sub">Daily unique visitors</div>
            </div>
          </div>
          <div className="bar-chart">
            <div className="bar-chart-wrap">
              {visitData.map((d) => (
                <div className="bar-col" key={d.day}>
                  <div className="bar-tip">
                    {d.visits.toLocaleString()} visits
                  </div>
                  <div
                    className="bar"
                    style={{
                      height: `${Math.max((d.visits / maxVisits) * 100, 0.4)}%`,
                    }}
                  />
                  <span className="bar-label">{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Page load speed */}
        <div className="card card-lg">
          <div className="card-header">
            <div>
              <div className="card-title">Page Load Speed</div>
              <div className="card-sub">Average load time (seconds)</div>
            </div>
          </div>
          <div className="an-line">
            <div className="an-line-wrap">
              <div className="an-y-labels">
                <span>{SPEED_MAX}s</span>
                <span>{SPEED_MAX / 2}s</span>
                <span>0s</span>
              </div>

              <div className="an-plot">
                <svg
                  className="an-svg"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="50"
                    x2="100"
                    y2="50"
                    className="an-grid"
                    vectorEffect="non-scaling-stroke"
                  />
                  <polyline
                    points={points}
                    className="an-path"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                {speedData.map((d, i) => (
                  <div
                    key={d.day}
                    className="an-dot"
                    style={{
                      left: `${(i / (speedData.length - 1)) * 100}%`,
                      bottom: `${(d.speed / SPEED_MAX) * 100}%`,
                    }}
                  >
                    <span className="an-tip">{d.speed}s</span>
                  </div>
                ))}
              </div>

              <div className="an-x-labels">
                {speedData.map((d) => (
                  <span key={d.day}>{d.day}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
