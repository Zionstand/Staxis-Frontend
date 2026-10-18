"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const MarketingMotion = dynamic(
  () => import("./MarketingMotion").then((module) => module.MarketingMotion),
  { ssr: false },
);

export function DeferredMarketingMotion() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const enable = () => {
      setEnabled(true);
      window.removeEventListener("scroll", enable);
      window.removeEventListener("pointerdown", enable);
      window.removeEventListener("keydown", enable);
    };

    window.addEventListener("scroll", enable, { passive: true });
    window.addEventListener("pointerdown", enable, { once: true });
    window.addEventListener("keydown", enable, { once: true });

    return () => {
      window.removeEventListener("scroll", enable);
      window.removeEventListener("pointerdown", enable);
      window.removeEventListener("keydown", enable);
    };
  }, []);

  return enabled ? <MarketingMotion /> : null;
}
