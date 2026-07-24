import type { Metadata } from "next";
import Link from "next/link";
import "../../auth.css";
import { fraunces, inter, jetbrainsMono } from "../../../fonts";
import { StaxisAuthShell } from "@/components/auth/StaxisAuthShell";
import { maskEmail } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Password updated · Staxis by ZDT",
  description: "Your STAXIS password has been changed successfully.",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ email: string }>;

export default async function NewPasswordSuccessPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { email } = await searchParams;

  return (
    <div className={`staxis-auth ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <StaxisAuthShell
        title="Password"
        accent="updated."
        sub={
          email ? (
            <>
              The password for <b>{maskEmail(email)}</b> has been changed. You can
              sign in with it now.
            </>
          ) : (
            "Your password has been changed. You can sign in with it now."
          )
        }
      >
        {/* Confirmation panel */}
        <div
          style={{
            display: "flex",
            gap: 14,
            padding: "18px 20px",
            border: "1px solid var(--line-strong)",
            borderRadius: "var(--r-md)",
            background: "var(--bg-card)",
            marginBottom: 24,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "#E4F3EA",
              color: "#1F7A4A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              fontSize: 16,
            }}
          >
            ✓
          </span>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>All set</div>
            <p style={{ fontSize: 13, color: "var(--text-2)", marginTop: 2, lineHeight: 1.5 }}>
              For your security, you&apos;ve been signed out everywhere else. If you
              didn&apos;t make this change, contact us immediately.
            </p>
          </div>
        </div>

        <Link href="/auth" className="submit-btn" style={{ textDecoration: "none" }}>
          Continue to sign in
        </Link>

        <p
          style={{
            marginTop: 16,
            fontSize: 12.5,
            color: "var(--text-3)",
            textAlign: "center",
          }}
        >
          Didn&apos;t request this?{" "}
          <Link href="/contact" style={{ color: "var(--signal)", fontWeight: 500 }}>
            Tell us right away
          </Link>
        </p>
      </StaxisAuthShell>
    </div>
  );
}
