"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { OPS_EVENTS, type OpsEventKind } from "./ops-feed-data";

const VISIBLE = 5;
const ROTATE_MS = 4500;

const glyph: Record<OpsEventKind, string> = { ok: "✓", warn: "!", info: "i" };

const iconStyles: Record<OpsEventKind, string> = {
  ok: "bg-[#7ADB8F]/12 text-[#7ADB8F]",
  warn: "bg-ember/12 text-ember",
  info: "bg-bone/10 text-mute",
};

export const OpsFeed = () => {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    // Respect reduced-motion: leave the feed on its first frame rather than cycling.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const id = setInterval(
      () => setOffset((o) => (o + 1) % OPS_EVENTS.length),
      ROTATE_MS,
    );
    return () => clearInterval(id);
  }, []);

  const items = Array.from(
    { length: VISIBLE },
    (_, i) => OPS_EVENTS[(offset + i) % OPS_EVENTS.length],
  );

  return (
    <div className="border-line bg-ink-2 rounded-[20px] border p-7 shadow-[0_40px_80px_rgb(0_0_0_/_0.4),inset_0_0_0_1px_rgb(255_255_255_/_0.02)]">
      <div className="border-line mb-5 flex items-center justify-between border-b pb-4">
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <span className="relative flex h-2 w-2">
            <span className="bg-ember absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" />
            <span className="bg-ember relative inline-flex h-2 w-2 rounded-full" />
          </span>
          Live operations feed
        </div>
        <div className="font-data text-mute text-[10px] tracking-[0.12em] uppercase">
          STAXIS-NOC-01
        </div>
      </div>

      {/* Illustrative, not a live NOC connection — see ops-feed-data.ts */}
      <div className="space-y-1">
        {items.map((e) => (
          <div
            key={e.code}
            className="hover:bg-bone/[0.03] grid grid-cols-[28px_1fr_auto] items-center gap-3 rounded-lg px-2 py-2.5 transition-colors"
          >
            <div
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                iconStyles[e.kind],
              )}
              aria-hidden="true"
            >
              {glyph[e.kind]}
            </div>
            <div className="min-w-0">
              <h6 className="truncate text-[13px] font-medium">{e.type}</h6>
              <p className="text-mute truncate text-[12px]">{e.target}</p>
            </div>
            <div className="font-data text-mute text-right text-[10px] leading-relaxed">
              {e.code}
              <br />
              {e.time}
            </div>
          </div>
        ))}
      </div>

      <div className="border-line text-mute font-data mt-4 flex items-center justify-between border-t pt-4 text-[10px] tracking-[0.08em] uppercase">
        <span>Illustrative activity</span>
        <span className="text-[#7ADB8F]">● All systems nominal</span>
      </div>
    </div>
  );
};
