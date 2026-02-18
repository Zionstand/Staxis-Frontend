import { AISection } from "@/components/AISection";
import { AwarenessSection } from "@/components/AwarenessSection";
import { Commitments } from "@/components/Commitments";
import { CustomPlanBuilder } from "@/components/CustomPlanBuilder";
import { FAQSection } from "@/components/FAQSection";
import { FinalCTA } from "@/components/FinalCTA";
import { Hero } from "@/components/Hero";
import { OnboardingSteps } from "@/components/OnboardingSteps";
import { PricingGrid } from "@/components/PricingGrid";
import { SolutionGrid } from "@/components/SolutionGrid";
import { Button } from "@/components/ui/button";
import React from "react";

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
