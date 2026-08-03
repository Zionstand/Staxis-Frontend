"use client";

import { gsap, SplitText, useGSAP } from "@/lib/gsap";

/** Don't let a slow font download hold the hero hostage — see below. */
const FONT_TIMEOUT_MS = 800;

/**
 * Hero entrance timeline: eyebrow → headline (line by line) → subhead → CTAs →
 * meta row → live ops panel. Runs once on load; this is the only animation on
 * the site not driven by scroll position.
 *
 * ## Why the headline is split into lines but not masked
 *
 * The obvious editorial treatment is a masked line reveal — each line sliding
 * up out of a clipped box. It's wrong for this headline specifically.
 * `display-xl` sets `line-height: 0.98` (DESIGN.md §2), so the line box is
 * *shorter* than the glyphs it contains. Any `overflow: clip` wrapper would
 * shear the descenders off "enterprise payroll." and cut into the red underline
 * on `.under`, which is drawn by a `::after` at `z-index: -1` sitting 6px below
 * the baseline. So the lines rise and fade instead of sliding out of a mask.
 * Reinstating the mask means first giving the display scale room to breathe,
 * which is a design change, not an animation one.
 *
 * ## Why fonts are awaited
 *
 * SplitText measures rendered line boxes to decide where lines break. Split
 * against the fallback font and the breaks are computed for the wrong metrics,
 * so when Fraunces swaps in the divs no longer match the visible lines. Hence
 * `document.fonts.ready` — but raced against a timeout, because the h1 is the
 * LCP element on the site's most important page and it is held invisible until
 * this timeline starts. A font CDN having a bad day must not turn into an
 * indefinitely blank hero, particularly on the Nigerian mobile connections this
 * site is actually served over.
 */
export function useHeroIntro(deps: unknown[]) {
  useGSAP(
    () => {
    const hero = document.querySelector<HTMLElement>("[data-hero-root]");
    if (!hero) return;

    const title = hero.querySelector<HTMLElement>("[data-hero-title]");
    const parts = gsap.utils.toArray<HTMLElement>("[data-hero]", hero);

    const mm = gsap.matchMedia();
    let split: SplitText | null = null;
    let cancelled = false;

    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        motionReduced: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        const { motionReduced } = ctx.conditions as {
          motionOk: boolean;
          motionReduced: boolean;
        };

        const showEverything = () => {
          if (title) gsap.set(title, { opacity: 1 });
          if (parts.length) gsap.set(parts, { opacity: 1, y: 0 });
        };

        if (motionReduced) {
          showEverything();
          return;
        }

        const run = () => {
          if (cancelled) return;

          const tl = gsap.timeline({
            defaults: { ease: "power3.out", duration: 0.8 },
          });

          if (title) {
            split = SplitText.create(title, { type: "lines" });
            // Order is load-bearing: hide the individual lines before the h1
            // itself becomes visible, or the headline flashes at full opacity
            // for one frame before the timeline takes hold.
            gsap.set(split.lines, { opacity: 0, y: 22 });
            gsap.set(title, { opacity: 1 });
          }

          // Only two slots are named: "eyebrow" (always first) and "panel"
          // (the floating card in the right column, timed against the rest).
          // Everything else is animated in DOM order, so the two hero shapes on
          // the site work from the same timeline without special-casing —
          // the home hero runs sub → CTAs → meta row, while a solution page
          // runs sub → pills → CTAs. Naming each slot instead meant the
          // solution pages' pills animated out of visual order.
          const part = (name: string) =>
            hero.querySelector<HTMLElement>(`[data-hero="${name}"]`);
          const panel = part("panel");
          const body = gsap.utils
            .toArray<HTMLElement>("[data-hero]", hero)
            .filter((el) => el !== panel && el !== part("eyebrow"));

          tl.fromTo(
            part("eyebrow"),
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.6 },
          );

          if (split) {
            tl.to(
              split.lines,
              { opacity: 1, y: 0, stagger: 0.12, clearProps: "transform" },
              "-=0.35",
            );
          }

          if (body.length) {
            tl.fromTo(
              body,
              { opacity: 0, y: 16 },
              { opacity: 1, y: 0, duration: 0.7, stagger: 0.1 },
              "-=0.45",
            );
          }

          // The panel comes in alongside the body copy rather than after it.
          // It's the hero's second focal point, and trailing it behind every
          // other beat made the right-hand column read as an afterthought.
          if (panel) {
            tl.fromTo(
              panel,
              { opacity: 0, y: 28 },
              { opacity: 1, y: 0, duration: 0.9, clearProps: "transform" },
              "-=0.9",
            );
          }

          return tl;
        };

        // Race the font load against the timeout; whichever lands first starts
        // the timeline, and `cancelled` stops the loser from starting it twice.
        let started = false;
        const startOnce = () => {
          if (started || cancelled) return;
          started = true;
          run();
        };

        const timer = window.setTimeout(startOnce, FONT_TIMEOUT_MS);
        document.fonts.ready.then(startOnce).catch(startOnce);

        return () => {
          cancelled = true;
          window.clearTimeout(timer);
          split?.revert();
          split = null;
        };
      },
    );

    return () => {
      cancelled = true;
      mm.revert();
    };
    },
    { dependencies: deps, revertOnUpdate: true },
  );
}
