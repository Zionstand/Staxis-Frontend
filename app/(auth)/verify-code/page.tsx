import type { Metadata } from "next";
import React from "react";
import { VerifyCodeForm } from "../_components/VerifyCodeForm";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};
import { FullLogo } from "../_components/Logo";

type SearchParams = Promise<{
  email: string;
}>;

const page = async ({ searchParams }: { searchParams: SearchParams }) => {
  const { email } = await searchParams;
  return (
    <div className="space-y-4 max-w-xl w-full">
      <VerifyCodeForm email={email} />
    </div>
  );
};

export default page;
