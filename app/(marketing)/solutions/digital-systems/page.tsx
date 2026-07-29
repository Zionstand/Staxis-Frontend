import type { Metadata } from "next";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { getSolutionData } from "@/lib/solution-api";
import { SolutionPage } from "@/components/marketing/solution/SolutionPage";
import { digitalSystems } from "@/components/marketing/solution/data/digital-systems";
import { UptimeGauge } from "@/components/marketing/solution/signatures";

const FALLBACK: Metadata = {
  title: "Digital Systems Management | Staxis by ZDT",
  description:
    "Security patching, vulnerability scanning, WAF, backup verification, uptime monitoring, SSL, and DNS under SLA. From ₦65,000/mo.",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("solution-digital-systems");
  return buildMetadata(seo, FALLBACK);
}

export default async function DigitalSystemsPage() {
  // Plans, prices, and the comparison table come from the live catalogue
  // (Track "digital-systems" and its Plan/TrackFeature rows). The constant supplies the
  // editorial copy and stands in wholesale if the backend is unreachable.
  const data = await getSolutionData("digital-systems", digitalSystems);
  return <SolutionPage data={data} heroSignature={<UptimeGauge />} />;
}
