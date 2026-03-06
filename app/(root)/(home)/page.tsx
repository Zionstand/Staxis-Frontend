import type { Metadata } from "next";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { HomeContent } from "./_components/HomeContent";

const FALLBACK: Metadata = {
  title: "Staxis by ZDT | Zionstand Digital Technologies",
  description:
    "In a world where digital transformation is no longer optional, we empower organizations to thrive in the digital age.",
  keywords: [
    "Zionstand Digital Technologies",
    "managed IT support",
    "website care",
    "digital support Nigeria",
    "ZDT",
    "Staxis",
  ],
  openGraph: {
    type: "website",
    url: "https://staxis.zionstand.com",
    siteName: "Zionstand Digital Technologies",
    images: [{ url: "/assets/images/og-image.png", width: 1200, height: 630 }],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("home");
  return buildMetadata(seo, FALLBACK);
}

export default function HomePage() {
  return <HomeContent />;
}
