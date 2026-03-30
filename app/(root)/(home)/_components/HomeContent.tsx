"use client";

import { useEffect, useState } from "react";
import { AISection } from "@/app/(root)/(home)/_components/AISection";
import { AwarenessSection } from "@/app/(root)/(home)/_components/AwarenessSection";
import { BuildAndProtect } from "@/app/(root)/(home)/_components/BuildAndProtect";
import { Commitments } from "@/app/(root)/(home)/_components/Commitments";
import { FAQSection } from "@/app/(root)/(home)/_components/FAQSection";
import { FinalCTA } from "@/app/(root)/(home)/_components/FinalCTA";
import { BlogPreview } from "@/app/(root)/(home)/_components/BlogPreview";
import { Testimonials } from "@/app/(root)/(home)/_components/Testimonials";
import { Hero } from "@/app/(root)/(home)/_components/Hero";
import { OnboardingSteps } from "@/app/(root)/(home)/_components/OnboardingSteps";
import { SolutionGrid } from "@/app/(root)/(home)/_components/SolutionGrid";
import { ComparisonTables } from "@/app/(root)/(home)/_components/ComparisonTables";
import dynamic from "next/dynamic";
import api from "@/lib/api";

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

export interface ApiPlan {
  id: string;
  name: string;
  price: number;
  setupFee?: number | null;
  forLabel: string;
  features: string[];
  highlight: boolean;
  isCustom: boolean;
  responseTime: string;
  paystackMonthlyId?: string | null;
  order: number;
  isActive: boolean;
}

export interface ApiTrack {
  id: string;
  label: string;
  color: string;
  title: string;
  subtitle: string;
  order: number;
  plans: ApiPlan[];
}

export function HomeContent() {
  const [tracks, setTracks] = useState<ApiTrack[]>([]);

  useEffect(() => {
    api
      .get("/plans")
      .then((res) => setTracks(res.data))
      .catch(() => {});
  }, []);

  return (
    <div>
      <Hero />
      <AwarenessSection />
      <SolutionGrid tracks={tracks} />
      {/* <AISection /> */}
      <MultiTrackPricing tracks={tracks} />
      <ComparisonTables />
      {/* <CustomPlanBuilder tracks={tracks} /> */}
      {/* <BuildAndProtect /> */}
      <Commitments />
      <OnboardingSteps />
      <FAQSection />
      <BlogPreview />
      <Testimonials />
      <FinalCTA />
    </div>
  );
}
