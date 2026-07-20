"use client";

import { useState } from "react";
import { ProfileForm } from "./_components/ProfileForm";
import { CompanyForm } from "./_components/CompanyForm";
import { PasswordForm } from "./_components/PasswordForm";
import "./settings.css";

type Tab = "profile" | "company" | "security";

const TABS: { id: Tab; label: string }[] = [
  { id: "profile", label: "Personal Profile" },
  { id: "company", label: "Company Details" },
  { id: "security", label: "Security" },
];

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("profile");

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Manage your profile, company details, and security</p>
        </div>
      </div>

      <div className="settings-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`settings-tab${tab === t.id ? " active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 640 }}>
        {tab === "profile" && <ProfileForm />}
        {tab === "company" && <CompanyForm />}
        {tab === "security" && <PasswordForm />}
      </div>
    </>
  );
}
