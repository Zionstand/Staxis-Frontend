"use client";

import { useEffect, useState } from "react";
import "./app-loading.css";

/**
 * Full-screen loading state for the authenticated shells.
 *
 * Both dashboard layouts render `null` until `useAuthGuard` reports ready,
 * which meant signing in showed a blank white page for however long the
 * backend took to answer. This replaces that with a branded state.
 *
 * The reassurance line only appears after 3.5s: on a warm backend the whole
 * thing is a brief flash and extra copy would be noise, but on a cold start
 * (Neon scales its compute to zero when idle) a silent wait reads as broken.
 */
export function AppLoading({
  label = "Signing you in",
}: {
  label?: string;
}) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 3500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="staxis-app">
      <div className="app-loading" role="status" aria-live="polite">
        <div className="app-loading-brand">
          <span className="brand-mark" />
          <span className="app-loading-name">STAXIS</span>
        </div>

        <div className="app-loading-bar">
          <span />
        </div>

        <p className="app-loading-label">{label}</p>

        <p className={`app-loading-hint${slow ? " show" : ""}`}>
          Still working — the first request after a quiet spell takes a few
          seconds to wake up.
        </p>
      </div>
    </div>
  );
}
