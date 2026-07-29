import type { Metadata } from "next";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { getSolutionData } from "@/lib/solution-api";
import { SolutionPage } from "@/components/marketing/solution/SolutionPage";
import { businessIt } from "@/components/marketing/solution/data/business-it";

const FALLBACK: Metadata = {
  title: "Business IT Management | Staxis by ZDT",
  description:
    "Managed Microsoft 365, Google Workspace, Zoho, or webmail. User lifecycle, email security, licence optimisation, and helpdesk under SLA. From ₦100,000/mo.",
};

// SEO driven by the admin SEO manager (SeoPage slug "solution-business-it"),
// falling back to the above. Matches the landing page's pattern.
export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("solution-business-it");
  return buildMetadata(seo, FALLBACK);
}

export default async function BusinessItPage() {
  // Plans, prices, and the comparison table come from the live catalogue
  // (Track "business-it" and its Plan/TrackFeature rows). The constant supplies the
  // editorial copy and stands in wholesale if the backend is unreachable.
  const data = await getSolutionData("business-it", businessIt);
  return <SolutionPage data={data} />;
}
