"use client";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Matches an optional non-numeric prefix, the number, and any trailing text. */
const VALUE_RE = /^(\D*)(\d+(?:\.\d+)?)(.*)$/;

/**
 * Counts `[data-count]` elements up to their rendered value when they scroll
 * into view. Used by the Stats band and the SLA panel — the two places where
 * the numbers *are* the argument rather than decoration, so making the reader
 * watch them resolve buys real attention.
 *
 * The authored value stays in the markup as the element's text content, and
 * `data-count` merely repeats it. That ordering matters: the server sends the
 * final figure, so crawlers, no-JS visitors, and anyone whose reveal never
 * fires all read the true number. This hook only ever *temporarily* replaces
 * it. Rendering "0" server-side and counting up to the real value would be the
 * obvious implementation and would publish wrong numbers to Google.
 *
 * Values are parsed rather than assumed numeric because the copy carries
 * prefixes — "<2" hr, "<4" hr — that must survive the animation.
 */
export function useCountUp(deps: unknown[]) {
  useGSAP(
    () => {
    const els = gsap.utils.toArray<HTMLElement>("[data-count]");
    if (!els.length) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const pending = els.filter(
        (el) => el.getBoundingClientRect().top >= window.innerHeight,
      );

      pending.forEach((el) => {
        const parsed = VALUE_RE.exec(el.dataset.count ?? "");
        if (!parsed) return;

        const [, prefix, digits, suffix] = parsed;
        const target = parseFloat(digits);
        if (!Number.isFinite(target)) return;

        // Decimal places are taken from how the value was authored, not from
        // the parsed float: 99.9 must tick through 12.4, 47.1 … and land on
        // "99.9", while 48 must never render as "48.0".
        const decimals = digits.includes(".")
          ? digits.length - digits.indexOf(".") - 1
          : 0;

        const counter = { value: 0 };
        const write = () =>
          (el.textContent = `${prefix}${counter.value.toFixed(decimals)}${suffix}`);

        write();

        gsap.to(counter, {
          value: target,
          duration: 1.4,
          ease: "power2.out",
          onUpdate: write,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      // Restore the authored text if the media query flips (or on unmount)
      // mid-count, so a half-finished number can't be left on screen.
      return () => {
        els.forEach((el) => {
          if (el.dataset.count) el.textContent = el.dataset.count;
        });
      };
    });

    return () => {
      mm.revert();
      ScrollTrigger.refresh();
    };
    },
    { dependencies: deps, revertOnUpdate: true },
  );
}
