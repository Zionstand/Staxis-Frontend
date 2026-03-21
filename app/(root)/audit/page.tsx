import type { Metadata } from "next";
import { AuditPage } from "./_components/AuditPage";

export const metadata: Metadata = {
  title: "Free Business Systems Audit | Staxis by ZDT",
  description:
    "Not sure which services your business needs? Complete our free audit and we'll tell you exactly what gaps exist and which STAXIS services will fix them.",
};

export default function AuditRoute() {
  return <AuditPage />;
}
