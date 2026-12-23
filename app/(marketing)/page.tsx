import type { Metadata } from "next";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { publicFetch } from "@/lib/api";
import { ServiceCategory } from "@/lib/ondemand";
import { Hero } from "@/components/marketing/Hero";
import { SuiteStrip } from "@/components/marketing/SuiteStrip";
import { Paths } from "@/components/marketing/Paths";
import { Cost } from "@/components/marketing/Cost";
import { TrustStrip } from "@/components/marketing/TrustStrip";
import { Stats } from "@/components/marketing/Stats";
import { Solutions } from "@/components/marketing/Solutions";
import { OnDemand } from "@/components/marketing/OnDemand";
import { AddOns } from "@/components/marketing/AddOns";
import { LogoMarquee } from "@/components/marketing/LogoMarquee";
import { Testimonial } from "@/components/marketing/Testimonial";
import { Onboarding } from "@/components/marketing/Onboarding";
import { Sla } from "@/components/marketing/Sla";
import { Faq } from "@/components/marketing/Faq";
import { Cta } from "@/components/marketing/Cta";
import { PlanPrompt } from "@/components/marketing/PlanPrompt";

const BASE_URL = "https://staxis.zionstand.com";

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
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    type: "website",
    url: BASE_URL,
    siteName: "Zionstand Digital Technologies",
    // images: [{ url: "/assets/images/og-image.png", width: 1200, height: 630 }],
  },
};

// Unchanged from the previous home page: title/description/OG are still driven
// by the admin SEO manager (SeoPage slug "home"), with these as the fallback.
// The redesign replaces the visual layer only.
export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("home");
  return buildMetadata(seo, FALLBACK, BASE_URL);
}

export default async function HomePage() {
  // Same catalogue the /on-demand page and the dashboard storefront read.
  const catalogue = await publicFetch<ServiceCategory[]>(
    "/services/catalogue",
    { tags: ["plans", "services"], revalidate: 600 },
  ).catch(() => [] as ServiceCategory[]);

  return (
    <>
      <Hero />
      {/* Section order per the founder: the "Governed by" trust strip and the
          provider-suite logos sit directly below the hero (below the live ops
          feed), both now carrying logos; then paths + cost near the top; stats
          follows, and the rest keeps the reference's order. */}
      <TrustStrip />
      <SuiteStrip />
      <Paths />
      <Cost />
      <Stats />
      <Solutions />
      <OnDemand catalogue={catalogue} />
      <AddOns />
      <LogoMarquee />
      <Testimonial />
      <Onboarding />
      <Sla />
      <Faq />
      <Cta />
      <PlanPrompt />
    </>
  );
}
