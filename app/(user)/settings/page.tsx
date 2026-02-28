"use client";

import { PageHeader } from "@/components/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileForm } from "./_components/ProfileForm";
import { CompanyForm } from "./_components/CompanyForm";
import { PasswordForm } from "./_components/PasswordForm";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader back title="Settings" />
      <Tabs defaultValue="profile" className="mt-4 w-full">
        <TabsList className="w-full">
          <TabsTrigger value="profile">Personal Profile</TabsTrigger>
          <TabsTrigger value="company">Company Details</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4">
          <ProfileForm />
        </TabsContent>

        <TabsContent value="company" className="mt-4">
          <CompanyForm />
        </TabsContent>

        <TabsContent value="security" className="mt-4">
          <PasswordForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
