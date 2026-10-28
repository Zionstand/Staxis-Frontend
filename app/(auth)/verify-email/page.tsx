import type { Metadata } from "next";
import "../auth.css";
import { fraunces, inter, jetbrainsMono } from "../../fonts";
import { StaxisAuthShell } from "@/components/auth/StaxisAuthShell";
import { StaxisVerifyEmail } from "@/components/auth/StaxisVerifyEmail";

export const metadata: Metadata = {
  title: "Verify your email · Staxis by ZDT",
  description: "Confirm your email address.",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ token?: string }>;

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { token } = await searchParams;

  return (
    <div className={`staxis-auth ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <StaxisAuthShell
        title="Verify your"
        accent="email."
        sub="One step to confirm this address belongs to you."
        footer={<>Questions? Contact support from your dashboard.</>}
      >
        <StaxisVerifyEmail token={token} />
      </StaxisAuthShell>
    </div>
  );
}
