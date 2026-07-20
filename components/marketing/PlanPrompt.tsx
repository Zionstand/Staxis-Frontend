"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowIcon } from "./ArrowIcon";

/**
 * The "not sure which plan fits?" prompt, in two stages:
 *  1. ~3s after load, a modal opens once per session, covering the screen with a
 *     dismissible (X) invitation to book the free audit.
 *  2. Once the user closes it, the sticky bottom bar takes over and follows them
 *     as they scroll (appears past the hero, hides near the footer) — the same
 *     behaviour the old StickyCta had.
 *
 * Session-scoped via sessionStorage so it shows once per visit, not on every
 * scroll or route change.
 */
const SEEN_KEY = "staxis-plan-modal-seen";
const OPEN_DELAY_MS = 3000;

export function PlanPrompt() {
  const [modalOpen, setModalOpen] = useState(false);
  const [dismissed, setDismissed] = useState(true); // assume seen until we check
  const [stickyVisible, setStickyVisible] = useState(false);

  // Decide whether to schedule the modal (client-only; avoids SSR/hydration
  // divergence since sessionStorage isn't available on the server).
  useEffect(() => {
    const seen =
      typeof window !== "undefined" && sessionStorage.getItem(SEEN_KEY) === "1";
    if (seen) {
      setDismissed(true);
      return;
    }
    setDismissed(false);
    const t = setTimeout(() => setModalOpen(true), OPEN_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  // Sticky bar scroll behaviour — only active once the modal is dismissed.
  useEffect(() => {
    if (!dismissed) return;
    const hero = document.querySelector<HTMLElement>(".hero");
    const footer = document.querySelector<HTMLElement>(".footer");
    const onScroll = () => {
      const heroBottom = hero?.offsetHeight ?? 0;
      const pastHero = window.scrollY > heroBottom * 0.7;
      const nearFooter = footer
        ? window.scrollY + window.innerHeight > footer.offsetTop
        : false;
      setStickyVisible(pastHero && !nearFooter);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [dismissed]);

  // Lock body scroll while the modal is open.
  useEffect(() => {
    if (!modalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [modalOpen]);

  function closeModal() {
    setModalOpen(false);
    setDismissed(true);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* private mode — fine, it just reopens next load */
    }
  }

  return (
    <>
      {modalOpen && (
        <div
          className="plan-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="plan-modal">
            <button
              className="plan-modal-close"
              aria-label="Close"
              onClick={closeModal}
            >
              <svg viewBox="0 0 20 20" fill="none" width="18" height="18">
                <path
                  d="M5 5l10 10M15 5 5 15"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <div className="plan-modal-inner">
              <span className="eyebrow">Not sure which plan fits?</span>
              <h3 className="display-md" id="plan-modal-title">
                Book a free audit.{" "}
                <span className="accent">We&apos;ll tell you.</span>
              </h3>
              <p>
                30 minutes with a senior engineer, then a written audit of your
                current setup — what&apos;s working, what&apos;s exposed, and
                exactly which STAXIS track fixes it. Zero obligation. About half
                of audit recipients don&apos;t sign, and that&apos;s fine.
              </p>
              <div className="plan-modal-ctas">
                <Link
                  href="/audit"
                  className="btn btn-primary"
                  onClick={closeModal}
                >
                  Book my free audit
                  <ArrowIcon />
                </Link>
                <button className="btn btn-ghost on-dark" onClick={closeModal}>
                  Maybe later
                </button>
              </div>
              <div className="plan-modal-note">
                No card. No obligation. 30 minutes.
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`sticky-cta${stickyVisible ? " visible" : ""}`}>
        <span>Not sure which plan fits?</span>
        <Link href="/audit" className="btn btn-primary">
          Book free audit
          <ArrowIcon />
        </Link>
      </div>
    </>
  );
}
