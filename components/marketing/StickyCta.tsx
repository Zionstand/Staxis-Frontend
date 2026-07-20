"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowIcon } from "./ArrowIcon";

/**
 * Scroll-triggered sticky CTA. Reimplements the reference's scroll listener:
 * appears once you're past 70% of the hero, hides again near the footer so it
 * doesn't overlap the footer CTA. `.hero` and `.footer` are rendered by sibling
 * components on the same page, so they're queried from the DOM at runtime.
 */
export function StickyCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".hero");
    const footer = document.querySelector<HTMLElement>(".footer");

    const onScroll = () => {
      // Recomputed each scroll: hero height changes across breakpoints, and the
      // footer's offset shifts as content above it reflows.
      const heroBottom = hero?.offsetHeight ?? 0;
      const pastHero = window.scrollY > heroBottom * 0.7;
      const nearFooter = footer
        ? window.scrollY + window.innerHeight > footer.offsetTop
        : false;
      setVisible(pastHero && !nearFooter);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className={`sticky-cta${visible ? " visible" : ""}`}>
      <span>Not sure which plan fits?</span>
      <Link href="/audit" className="btn btn-primary">
        Book free audit
        <ArrowIcon />
      </Link>
    </div>
  );
}
