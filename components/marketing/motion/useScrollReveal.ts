"use client";

import { gsap, ScrollTrigger, useGSAP, MOTION } from "@/lib/gsap";

/**
 * Attribute-driven scroll reveal for the marketing pages.
 *
 * Every section on the marketing routes is a Server Component, and they should
 * stay that way — they're static content and converting them to Client
 * Components to hang animations off would ship the entire landing page's markup
 * to the browser as JS for no benefit. So the sections only ever declare intent
 * via a `data-reveal` attribute (a plain HTML attribute a Server Component can
 * emit freely), and this hook — mounted once from the marketing layout — finds
 * them and animates them.
 *
 * The single mechanism covers both cases we need. `ScrollTrigger.batch` groups
 * whatever crosses the trigger line inside the same frame and animates it as
 * one set, so a lone section header reveals on its own while a 3-card grid
 * arrives as a stagger — without either being configured separately.
 */
export function useScrollReveal(deps: unknown[]) {
  useGSAP(
    () => {
    const els = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    if (!els.length) return;

    // matchMedia so the reduced-motion branch is a real branch, not a shorter
    // duration. The CSS block at the bottom of marketing.css only clamps CSS
    // animation/transition times — GSAP tweens are JS and sail straight past
    // it, so honouring the preference has to happen here.
    const mm = gsap.matchMedia();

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

        if (motionReduced) {
          // The deferred loader normally skips this branch, but keep the hook
          // safe if the preference changes after the motion chunk has loaded.
          gsap.set(els, { opacity: 1, y: 0 });
          return;
        }

        // The motion layer may load after the first interaction, while an
        // element is already visible. Leave those and anything already passed
        // in its authored state; only animate content still below the viewport.
        const visible: HTMLElement[] = [];
        const pending: HTMLElement[] = [];
        els.forEach((el) => {
          (el.getBoundingClientRect().top >= window.innerHeight
            ? pending
            : visible
          ).push(el);
        });

        if (visible.length) gsap.set(visible, { opacity: 1, y: 0 });
        if (!pending.length) return;

        gsap.set(pending, { opacity: 0, y: MOTION.rise });

        ScrollTrigger.batch(pending, {
          start: MOTION.start,
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: MOTION.duration,
              ease: MOTION.ease,
              stagger: MOTION.stagger,
              overwrite: true,
              // Drop the inline transform once it lands so the element goes
              // back to being plain laid-out content — otherwise every revealed
              // element keeps a `transform: translate(0,0)` that creates a
              // containing block and quietly breaks any position:fixed or
              // z-index:-1 descendant (the hero underline uses the latter).
              clearProps: "transform",
            }),
        });
      },
    );

    return () => mm.revert();
    },
    // Re-runs per route: this hook is mounted from the marketing layout, which
    // does not remount on client-side navigation between / and /on-demand and
    // /solutions/*. Without the pathname dependency the new page's elements
    // would never join their scroll-trigger batches.
    { dependencies: deps, revertOnUpdate: true },
  );
}
