import type { Metadata } from "next";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { getSolutionData } from "@/lib/solution-api";
import { SolutionPage } from "@/components/marketing/solution/SolutionPage";
import { aiOperations } from "@/components/marketing/solution/data/ai-operations";
import { WorkflowFlow } from "@/components/marketing/solution/signatures";

const FALLBACK: Metadata = {
  title: "AI Operations and Automations | Staxis by ZDT",
  description:
    "Production AI deployed, integrated, and managed under SLA: chatbots, CRM lead intelligence, workflow automation, with governance. From ₦65,000/mo.",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("solution-ai-operations");
  return buildMetadata(seo, FALLBACK);
}

export default async function AiOperationsPage() {
  // Plans, prices, and the comparison table come from the live catalogue
  // (Track "ai-operations" and its Plan/TrackFeature rows). The constant supplies the
  // editorial copy and stands in wholesale if the backend is unreachable.
  const data = await getSolutionData("ai-operations", aiOperations);
  return <SolutionPage data={data} heroSignature={<WorkflowFlow />} />;
}
