import { PageHeader } from "@/components/PageHeader";
import React from "react";
import { ProfileForm } from "./_components/ProfileForm";
import { CompanyForm } from "./_components/CompanyForm";

const page = () => {
  return (
    <div>
      <PageHeader back title="Settings" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4 items-start">
        <ProfileForm />
        <CompanyForm />
      </div>
    </div>
  );
};

export default page;
