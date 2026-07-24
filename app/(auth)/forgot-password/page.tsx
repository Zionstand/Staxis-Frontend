import type { Metadata } from "next";
import Link from "next/link";
import "../auth.css";
import { fraunces, inter, jetbrainsMono } from "../../fonts";
import { StaxisAuthShell } from "@/components/auth/StaxisAuthShell";
import { StaxisForgotPasswordForm } from "@/components/auth/StaxisForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset your password · Staxis by ZDT",
  description: "Request a verification code to reset your STAXIS password.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <div className={`staxis-auth ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <StaxisAuthShell
        title="Reset your"
        accent="password."
        sub="Enter the email on your account and we'll send you a verification code."
        footer={
          <>
            Remembered it? <Link href="/auth">Sign in</Link>
          </>
        }
      >
        <StaxisForgotPasswordForm />
      </StaxisAuthShell>
    </div>
  );
}
