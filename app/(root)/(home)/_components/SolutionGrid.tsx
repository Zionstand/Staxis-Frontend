import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import type { ApiTrack } from "./HomeContent";

const PILLARS = [
  {
    label: "PILLAR 1",
    title: "STAXIS Infrastructure",
    description:
      "The operational foundation. We manage the technology systems your business depends on ensuring they are secure, available, performant, and properly governed. This is the layer that prevents incidents before they happen.",
  },
  {
    label: "PILLAR 2",
    title: "STAXIS Intelligence",
    description:
      "The strategic layer above infrastructure. We connect your data sources, build your analytics infrastructure, and deliver monthly intelligence that your leadership team can act on.",
  },
];

const ServiceCardSkeleton = () => (
  <div className="bg-slate-100 rounded-xl p-6 border border-slate-200 animate-pulse">
    <div className="h-5 bg-slate-200 rounded w-2/3 mb-3" />
    <div className="h-3 bg-slate-200 rounded w-full mb-1" />
    <div className="h-3 bg-slate-200 rounded w-4/5" />
  </div>
);

export const SolutionGrid = ({ tracks }: { tracks: ApiTrack[] }) => {
  const pillar1Tracks = tracks.slice(0, 2);
  const pillar2Tracks = tracks.slice(2, 4);
  const trackGroups = [pillar1Tracks, pillar2Tracks];
  const isLoading = tracks.length === 0;

  return (
    <section id="services" className="py-16 bg-slate-50 text-black md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <Badge
            variant="outline"
            className="bg-primary/5 text-primary border-primary/20 mb-4 px-4 py-1"
          >
            The STAXIS Architecture
          </Badge>
          <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
            Two pillars. <span className="text-primary">Four services.</span>{" "}
            One platform.
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg leading-relaxed">
            STAXIS is structured in two layers an Infrastructure Layer that
            keeps your systems operational, secured, and governed, and an
            Intelligence Layer that turns your operational data into business
            decisions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {PILLARS.map((pillar, i) => (
            <Card key={pillar.label}>
              <CardHeader className="border-b">
                <p className="text-[9px] font-semibold tracking-[0.2em] text-primary uppercase">
                  {pillar.label}
                </p>
                <CardTitle>{pillar.title}</CardTitle>
                <CardDescription>{pillar.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {isLoading ? (
                  <>
                    <ServiceCardSkeleton />
                    <ServiceCardSkeleton />
                  </>
                ) : (
                  trackGroups[i].map((track) => (
                    <div
                      key={track.id}
                      className="bg-slate-50 dark:bg-slate-950 rounded-xl p-6 border border-slate-200 dark:border-slate-700 hover:border-primary/20 hover:bg-white hover:shadow-sm transition-all duration-300"
                    >
                      <h4 className="font-bold mb-2">{track.title}</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {track.subtitle}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
