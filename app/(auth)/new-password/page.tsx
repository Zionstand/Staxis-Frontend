import type { Metadata } from "next";
import Link from "next/link";
import "../auth.css";
import { fraunces, inter, jetbrainsMono } from "../../fonts";
import { StaxisAuthShell } from "@/components/auth/StaxisAuthShell";
import { StaxisNewPasswordForm } from "@/components/auth/StaxisNewPasswordForm";

export const metadata: Metadata = {
  title: "Set a new password · Staxis by ZDT",
  description: "Choose a new password for your STAXIS account.",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ email: string; otp: string }>;

export default async function NewPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { email, otp } = await searchParams;

  return (
    <div className={`staxis-auth ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <StaxisAuthShell
        title="Set a new"
        accent="password."
        sub="Choose something strong. You'll use it to sign in from now on."
        footer={
          <>
            Changed your mind? <Link href="/auth">Back to sign in</Link>
          </>
        }
      >
        <StaxisNewPasswordForm email={email} otp={otp} />
      </StaxisAuthShell>
    </div>
  );
}
