"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";
import { useScrollReveal } from "./useScrollReveal";
import { useCountUp } from "./useCountUp";
import { useHeroIntro } from "./useHeroIntro";

/**
 * The marketing pages' entire motion layer, mounted once from the marketing
 * layout. Renders nothing.
 *
 * Keeping it in one always-mounted component is what lets every section stay a
 * Server Component: the sections declare what should animate with `data-*`
 * attributes, and this reads them off the DOM. See useScrollReveal for the
 * fuller rationale.
 */
export function MarketingMotion() {
  const pathname = usePathname();
  const deps = [pathname];

  useHeroIntro(deps);
  useScrollReveal(deps);
  useCountUp(deps);

  useEffect(() => {
    // Tells the watchdog in MotionGate that the motion layer is alive, so it
    // won't tear the hiding CSS back out from under us.
    document.documentElement.dataset.staxisMotion = "ready";

    // Images and webfonts settling after hydration change every element's
    // position, and a ScrollTrigger computed against pre-layout offsets fires
    // at the wrong scroll position (usually: everything reveals at once,
    // because the triggers all resolved to y=0).
    const onLoad = () => ScrollTrigger.refresh();
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad);

    return () => window.removeEventListener("load", onLoad);
  }, []);

  return null;
}
