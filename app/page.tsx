"use client";
import { AISection } from "@/components/AISection";
import { AwarenessSection } from "@/components/AwarenessSection";
import { Commitments } from "@/components/Commitments";
import { FAQSection } from "@/components/FAQSection";
import { FinalCTA } from "@/components/FinalCTA";
import { Hero } from "@/components/Hero";
import { OnboardingSteps } from "@/components/OnboardingSteps";
import { SolutionGrid } from "@/components/SolutionGrid";
import dynamic from "next/dynamic";

const PricingGrid = dynamic(
  () => import("@/components/PricingGrid").then((m) => m.PricingGrid),
  { ssr: false }
);
const CustomPlanBuilder = dynamic(
  () => import("@/components/CustomPlanBuilder").then((m) => m.CustomPlanBuilder),
  { ssr: false }
);

const page = () => {
  return (
    <div>
      <Hero />
      <AwarenessSection />
      <SolutionGrid />
      <PricingGrid />
      <CustomPlanBuilder />
      <AISection />
      <Commitments />
      <OnboardingSteps />
      <FAQSection />
      <FinalCTA />
    </div>
  );
};

export default page;
