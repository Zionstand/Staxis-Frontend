import type { Metadata } from "next";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { HomeContent } from "./_components/HomeContent";

const BASE_URL = "https://staxis.zionstand.com";

const FALLBACK: Metadata = {
  title: "Staxis by ZDT | Managed Digital Support for Nigerian Businesses",
  description:
    "Staxis by Zionstand Digital Technologies is a managed digital-support platform for Nigerian businesses — website care, IT infrastructure support, and data intelligence.",
  keywords: [
    "Staxis",
    "Zionstand Digital Technologies",
    "ZDT",
    "managed IT support Nigeria",
    "website care Nigeria",
    "digital support Nigeria",
    "IT infrastructure support",
    "data intelligence Nigeria",
  ],
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    type: "website",
    url: BASE_URL,
    siteName: "Staxis by Zionstand Digital Technologies",
    images: [{ url: "/assets/images/og-image.png", width: 1200, height: 630 }],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("home");
  return buildMetadata(seo, FALLBACK, BASE_URL);
}

export default function HomePage() {
  return <HomeContent />;
}
