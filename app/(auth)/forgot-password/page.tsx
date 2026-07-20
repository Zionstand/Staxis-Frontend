import type { Metadata } from "next";
import React from "react";
import { ForgotPasswordForm } from "../_components/ForgotPasswordForm";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};
import { FullLogo } from "../_components/Logo";
import Link from "next/link";
import { SmallLogo } from "@/components/Logo";

const page = () => {
  return (
    <div className="space-y-4 max-w-xl">
      <ForgotPasswordForm />
    </div>
  );
};

export default page;
