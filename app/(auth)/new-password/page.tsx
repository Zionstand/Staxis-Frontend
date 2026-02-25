import React from "react";
import { NewPasswordForm } from "../_components/NewPasswordForm";
import { FullLogo } from "../_components/Logo";

type SearchParams = Promise<{
  email: string;
  otp: string;
}>;

const page = async ({ searchParams }: { searchParams: SearchParams }) => {
  const { email, otp } = await searchParams;

  return (
    <div className="space-y-4 max-w-xl w-full">
      <NewPasswordForm email={email} otp={otp} />
    </div>
  );
};

export default page;
