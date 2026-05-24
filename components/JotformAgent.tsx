"use client";
import { useEffect } from "react";

const AGENT_SRC =
  "https://cdn.jotfor.ms/agent/embedjs/019aacf3345079379037295422ca8896025f/embed.js";

export function JotformAgent() {
  useEffect(() => {
    let loaded = false;

    const load = () => {
      if (loaded) return;
      loaded = true;
      detach();
      const s = document.createElement("script");
      s.src = AGENT_SRC;
      s.async = true;
      document.body.appendChild(s);
    };

    const events = ["scroll", "mousemove", "touchstart", "pointerdown", "keydown"] as const;
    const detach = () => events.forEach((e) => window.removeEventListener(e, load));
    events.forEach((e) => window.addEventListener(e, load, { once: true, passive: true }));

    // Fallback: load when browser is idle (or after 5s max)
    let idleId: ReturnType<typeof requestIdleCallback> | undefined;
    if ("requestIdleCallback" in window) {
      idleId = requestIdleCallback(load, { timeout: 5000 });
    } else {
      idleId = setTimeout(load, 5000) as unknown as ReturnType<typeof requestIdleCallback>;
    }

    return () => {
      detach();
      if ("requestIdleCallback" in window && idleId !== undefined) {
        cancelIdleCallback(idleId);
      } else if (idleId !== undefined) {
        clearTimeout(idleId as unknown as ReturnType<typeof setTimeout>);
      }
    };
  }, []);

  return null;
}
