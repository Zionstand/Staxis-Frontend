import type { Metadata } from "next";
import { AuditPage } from "./_components/AuditPage";

const BASE_URL = "https://staxis.zionstand.com";

export const metadata: Metadata = {
  title: "Free Business Systems Audit | Staxis by ZDT",
  description:
    "Not sure which services your business needs? Complete our free audit and we'll tell you exactly what gaps exist and which Staxis services will fix them.",
  alternates: {
    canonical: `${BASE_URL}/audit`,
  },
  openGraph: {
    title: "Free Business Systems Audit | Staxis by ZDT",
    description:
      "Not sure which services your business needs? Complete our free audit and we'll tell you exactly what gaps exist and which Staxis services will fix them.",
    url: `${BASE_URL}/audit`,
    images: [{ url: "/assets/images/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Business Systems Audit | Staxis by ZDT",
    description:
      "Not sure which services your business needs? Complete our free audit and we'll tell you exactly what gaps exist and which Staxis services will fix them.",
    images: ["/assets/images/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function AuditRoute() {
  return <AuditPage />;
}
