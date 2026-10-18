"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";
import { useScrollReveal } from "./useScrollReveal";
import { useCountUp } from "./useCountUp";

/**
 * The marketing pages' motion layer, loaded after the first user interaction.
 * Renders nothing.
 *
 * Keeping it in one always-mounted component is what lets every section stay a
 * Server Component: the sections declare what should animate with `data-*`
 * attributes, and this reads them off the DOM. See useScrollReveal for the
 * fuller rationale.
 */
export function MarketingMotion() {
  const pathname = usePathname();
  const deps = [pathname];

  useScrollReveal(deps);
  useCountUp(deps);

  useEffect(() => {
    // Images and webfonts settling after hydration change every element's
    // position, so refresh triggers once the page has finished loading.
    const onLoad = () => ScrollTrigger.refresh();
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad);

    return () => window.removeEventListener("load", onLoad);
  }, []);

  return null;
}
