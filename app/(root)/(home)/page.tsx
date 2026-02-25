"use client";
import { AISection } from "@/app/(root)/(home)/_components/AISection";
import { AwarenessSection } from "@/app/(root)/(home)/_components/AwarenessSection";
import { BuildAndProtect } from "@/app/(root)/(home)/_components/BuildAndProtect";
import { Commitments } from "@/app/(root)/(home)/_components/Commitments";
import { FAQSection } from "@/app/(root)/(home)/_components/FAQSection";
import { FinalCTA } from "@/app/(root)/(home)/_components/FinalCTA";
import { Hero } from "@/app/(root)/(home)/_components/Hero";
import { OnboardingSteps } from "@/app/(root)/(home)/_components/OnboardingSteps";
import { SolutionGrid } from "@/app/(root)/(home)/_components/SolutionGrid";
import dynamic from "next/dynamic";

const MultiTrackPricing = dynamic(
  () =>
    import("@/app/(root)/(home)/_components/MultiTrackPricing").then(
      (m) => m.MultiTrackPricing,
    ),
  { ssr: false },
);
const CustomPlanBuilder = dynamic(
  () =>
    import("@/app/(root)/(home)/_components/CustomPlanBuilder").then(
      (m) => m.CustomPlanBuilder,
    ),
  { ssr: false },
);

const page = () => {
  return (
    <div>
      <Hero />
      <AwarenessSection />
      <SolutionGrid />
      <AISection />
      <MultiTrackPricing />
      <CustomPlanBuilder />
      <BuildAndProtect />
      <Commitments />
      <OnboardingSteps />
      <FAQSection />
      <FinalCTA />
    </div>
  );
};

export default page;
