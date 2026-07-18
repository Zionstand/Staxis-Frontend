import type { Metadata } from "next";
import { fetchSeo, buildMetadata } from "@/lib/seo";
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

export default function DataAnalyticsPage() {
  return <SolutionPage data={dataAnalytics} heroSignature={<InsightChart />} />;
}
