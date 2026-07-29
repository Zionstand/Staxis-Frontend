import type { Metadata } from "next";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { getSolutionData } from "@/lib/solution-api";
import { SolutionPage } from "@/components/marketing/solution/SolutionPage";
import { dataAnalytics } from "@/components/marketing/solution/data/data-analytics";
import { InsightChart } from "@/components/marketing/solution/signatures";

const FALLBACK: Metadata = {
  title: "Data and Analytics | Staxis by ZDT",
  description:
    "Managed analytics dashboards and monthly intelligence that tell you what happened, what it means, and what to do. From ₦90,000/mo.",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("solution-data-analytics");
  return buildMetadata(seo, FALLBACK);
}

export default async function DataAnalyticsPage() {
  // Plans, prices, and the comparison table come from the live catalogue
  // (Track "data-analytics" and its Plan/TrackFeature rows). The constant supplies the
  // editorial copy and stands in wholesale if the backend is unreachable.
  const data = await getSolutionData("data-analytics", dataAnalytics);
  return <SolutionPage data={data} heroSignature={<InsightChart />} />;
}
