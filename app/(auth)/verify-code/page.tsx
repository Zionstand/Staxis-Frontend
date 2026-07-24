import type { Metadata } from "next";
import Link from "next/link";
import "../auth.css";
import { fraunces, inter, jetbrainsMono } from "../../fonts";
import { StaxisAuthShell } from "@/components/auth/StaxisAuthShell";
import { StaxisVerifyCodeForm } from "@/components/auth/StaxisVerifyCodeForm";

export const metadata: Metadata = {
  title: "Verify your code · Staxis by ZDT",
  description: "Enter the verification code we sent to your email.",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ email: string }>;

export default async function VerifyCodePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { email } = await searchParams;

  return (
    <div className={`staxis-auth ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <StaxisAuthShell
        title="Check your"
        accent="inbox."
        sub="We sent a 6-digit verification code. Enter it below to continue."
        footer={
          <>
            Wrong address? <Link href="/forgot-password">Start again</Link>
          </>
        }
      >
        <StaxisVerifyCodeForm email={email} />
      </StaxisAuthShell>
    </div>
  );
}
