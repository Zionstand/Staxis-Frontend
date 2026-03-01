import {
  Globe,
  Settings,
  BarChart3,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";
import type { ApiTrack } from "../page";

const TRACK_ICONS = [
  <Globe key="globe" className="w-6 h-6" />,
  <Settings key="settings" className="w-6 h-6" />,
  <BarChart3 key="bar" className="w-6 h-6" />,
];

// Skeleton card shown while API data loads
const SkeletonCard = () => (
  <div className="flex flex-col p-8 rounded-[2rem] border border-slate-100 bg-slate-50/50 animate-pulse">
    <div className="w-14 h-14 rounded-2xl bg-slate-200 mb-6" />
    <div className="h-6 bg-slate-200 rounded w-3/4 mb-3" />
    <div className="h-4 bg-slate-200 rounded w-full mb-1" />
    <div className="h-4 bg-slate-200 rounded w-5/6 mb-8" />
    <div className="h-px bg-slate-200 mb-6" />
    {[...Array(6)].map((_, i) => (
      <div key={i} className="h-4 bg-slate-200 rounded w-full mb-3" />
    ))}
  </div>
);

export const SolutionGrid = ({ tracks }: { tracks: ApiTrack[] }) => (
  <section id="services" className="py-24 bg-white text-slate-900">
    <div className="container mx-auto px-4">
      <div className="text-center mb-16">
        <Badge
          variant="outline"
          className="bg-primary/5 text-primary border-primary/20 mb-4 px-4 py-1"
        >
          SERVICE TRACKS
        </Badge>
        <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight text-slate-900">
          Comprehensive <span className="text-primary">Digital Management</span>
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg leading-relaxed">
          Select the track that best fits your business operation needs. Expert
          support for every layer of your digital stack.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {tracks.length === 0
          ? [...Array(3)].map((_, i) => <SkeletonCard key={i} />)
          : tracks.map((track, i) => (
              <div
                key={track.id}
                className="flex flex-col p-8 rounded-[2rem] border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-primary/20 hover:shadow-[0_20px_50px_rgba(136,8,8,0.08)] transition-all duration-500 group relative"
              >
                <div className="mb-8">
                  <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center mb-6 text-primary border border-slate-100 shadow-sm group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all duration-300">
                    {TRACK_ICONS[i] ?? <Globe className="w-6 h-6" />}
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-slate-900 group-hover:text-primary transition-colors">
                    {track.title}
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {track.subtitle}
                  </p>
                </div>

                <div className="flex-grow">
                  <div className="h-px w-full bg-slate-200 mb-6" />
                  <ul className="space-y-4 mb-10">
                    {(track.plans[0]?.features ?? [])
                      .slice(0, 6)
                      .map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm text-slate-600"
                        >
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span className="group-hover:text-slate-900 transition-colors">
                            {item}
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>

                <Button
                  className="w-full h-12 bg-slate-900 hover:bg-primary text-white font-bold rounded-xl transition-all duration-300 shadow-md hover:shadow-primary/20"
                  asChild
                >
                  <a href="#pricing">
                    Explore Plans <ArrowRight className="ml-2 w-4 h-4" />
                  </a>
                </Button>
              </div>
            ))}
      </div>
    </div>
  </section>
);
