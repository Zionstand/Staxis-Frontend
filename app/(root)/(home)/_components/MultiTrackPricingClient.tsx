"use client";
import dynamic from "next/dynamic";
import type { ApiTrack } from "./HomeContent";

const MultiTrackPricing = dynamic(
  () =>
    import("@/app/(root)/(home)/_components/MultiTrackPricing").then(
      (m) => m.MultiTrackPricing,
    ),
  { ssr: false },
);

export function MultiTrackPricingClient({ tracks }: { tracks: ApiTrack[] }) {
  return <MultiTrackPricing tracks={tracks} />;
}
