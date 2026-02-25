import React from "react";
import { ForgotPasswordForm } from "../_components/ForgotPasswordForm";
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
