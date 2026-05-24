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

    return detach;
  }, []);

  return null;
}
