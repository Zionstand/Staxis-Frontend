"use client";

/**
 * Single registration point for GSAP and its plugins.
 *
 * Every plugin ships free in the public `gsap` package from 3.13 onward, so
 * there is no Club bundle or private registry to configure — but registration
 * must still happen exactly once, on the client only. Importing this module
 * from a Server Component will fail the build; import it from files that carry
 * "use client" (in practice: the hooks under components/marketing/motion).
 *
 * `useGSAP` is registered alongside the plugins so GSAP can bind its cleanup to
 * React's lifecycle. That hook is the whole reason `@gsap/react` is a
 * dependency: it runs the animation inside a `gsap.context()`, reverts every
 * tween and ScrollTrigger on unmount, and survives React 19 StrictMode's
 * double-invoked effects. Raw useEffect + gsap here would leak ScrollTriggers
 * on every client-side navigation between marketing pages.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * Shared motion tokens. The design language is editorial and restrained — the
 * point of the motion layer is pacing, not spectacle, so easing stays in the
 * `power2/power3.out` family (decelerating, no overshoot) and travel distances
 * are small. Anything springy or bouncy reads as consumer-app and fights
 * DESIGN.md's "warm editorial, not generic SaaS" brief.
 */
export const MOTION = {
  /** Vertical travel for a reveal, in px. Deliberately subtle. */
  rise: 24,
  ease: "power3.out",
  duration: 0.7,
  /** Gap between items revealed as one batch. */
  stagger: 0.09,
  /** ScrollTrigger start — fires a little before the element is fully in view. */
  start: "top 88%",
} as const;

export { gsap, ScrollTrigger, SplitText, useGSAP };
