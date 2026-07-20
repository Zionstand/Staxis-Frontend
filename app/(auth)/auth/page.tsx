import type { Metadata } from "next";
import { Suspense } from "react";
import "../auth.css";
import { fraunces, inter, jetbrainsMono } from "../../fonts";
import { StaxisAuth } from "@/components/auth/StaxisAuth";

export const metadata: Metadata = {
  title: "Sign in · Staxis by ZDT",
  description:
    "Sign in to your STAXIS account, or create one. Manage your infrastructure, tickets, billing, and reports.",
  robots: { index: false, follow: false },
};

export default function AuthPage() {
  return (
    <div
      className={`staxis-auth ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      {/* Suspense: StaxisAuth reads ?view= via useSearchParams. */}
      <Suspense>
        <StaxisAuth />
      </Suspense>
    </div>
  );
}
