import React from "react";
import { fraunces, inter, jetbrainsMono } from "../fonts";

/**
 * Onboarding is a focused, full-screen flow — it deliberately has no site
 * header/footer so nothing competes with finishing setup. (It previously used
 * the old marketing Header/Footer.) The page supplies its own top bar.
 */
export default function OnboardingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={`${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      {children}
    </div>
  );
}
