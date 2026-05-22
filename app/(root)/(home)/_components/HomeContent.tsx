import dynamic from "next/dynamic";
import { publicFetch } from "@/lib/api";
import { Hero } from "@/app/(root)/(home)/_components/Hero";
import { AwarenessSection } from "@/app/(root)/(home)/_components/AwarenessSection";
import { SolutionGrid } from "@/app/(root)/(home)/_components/SolutionGrid";

const MultiTrackPricing = dynamic(
  () =>
    import("@/app/(root)/(home)/_components/MultiTrackPricing").then(
      (m) => m.MultiTrackPricing,
    ),
  { ssr: false },
);
const ComparisonTables = dynamic(() =>
  import("@/app/(root)/(home)/_components/ComparisonTables").then(
    (m) => m.ComparisonTables,
  ),
);
const Commitments = dynamic(() =>
  import("@/app/(root)/(home)/_components/Commitments").then(
    (m) => m.Commitments,
  ),
);
const OnboardingSteps = dynamic(() =>
  import("@/app/(root)/(home)/_components/OnboardingSteps").then(
    (m) => m.OnboardingSteps,
  ),
);
const FAQSection = dynamic(() =>
  import("@/app/(root)/(home)/_components/FAQSection").then(
    (m) => m.FAQSection,
  ),
);
const BlogPreview = dynamic(() =>
  import("@/app/(root)/(home)/_components/BlogPreview").then(
    (m) => m.BlogPreview,
  ),
);
const Testimonials = dynamic(() =>
  import("@/app/(root)/(home)/_components/Testimonials").then(
    (m) => m.Testimonials,
  ),
);
const FinalCTA = dynamic(() =>
  import("@/app/(root)/(home)/_components/FinalCTA").then((m) => m.FinalCTA),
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

export async function HomeContent() {
  let tracks: ApiTrack[] = [];
  try {
    tracks = await publicFetch<ApiTrack[]>("/plans");
  } catch {}

  return (
    <div>
      <Hero />
      <AwarenessSection />
      <SolutionGrid tracks={tracks} />
      <MultiTrackPricing tracks={tracks} />
      <ComparisonTables />
      <Commitments />
      <OnboardingSteps />
      <FAQSection />
      <BlogPreview />
      <Testimonials />
      <FinalCTA />
    </div>
  );
}
