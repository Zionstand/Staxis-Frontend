"use client";

import "@/styles/tiptap.css";
import React from "react";
import "../staxis-app.css";
import "./admin.css";
import { StaxisShell } from "@/components/staxis-shell/StaxisShell";
import { AppLoading } from "@/components/staxis-shell/AppLoading";
import { useAuthGuard } from "@/hooks/use-auth-guard";

// NOTE: the STAXIS font variables are applied to <body> in the root layout
// (app/layout.tsx). Do NOT import `next/font` here — this is a Client Component
// (useAuthGuard), and next/font in a client bundle fails the build with
// "Font loader calls must be assigned to a const".
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isReady } = useAuthGuard();

  // Was `return null`, which showed a blank white page for the whole wait.
  if (!isReady) return <AppLoading />;

  return (
    <div className="staxis-app">
      <StaxisShell variant="admin">{children}</StaxisShell>
    </div>
  );
}
