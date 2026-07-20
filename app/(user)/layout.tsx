"use client";

import React from "react";
import "../staxis-app.css";
import { fraunces, inter, jetbrainsMono } from "../fonts";
import { StaxisShell } from "@/components/staxis-shell/StaxisShell";
import { useAuthGuard } from "@/hooks/use-auth-guard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isReady } = useAuthGuard();

  if (!isReady) return null;

  return (
    <div
      className={`staxis-app ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <StaxisShell variant="client">{children}</StaxisShell>
    </div>
  );
}
