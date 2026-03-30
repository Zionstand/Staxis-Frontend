import { Badge } from "@/components/ui/badge";
import { Quote } from "lucide-react";

const testimonials = [
  {
    name: "Obitoye Israel",
    role: "CEO, Leadsage Africa",
    quote:
      "Staxis completely transformed how we manage our IT. Before them, every server issue cost us hours of downtime. Now we barely notice problems because they're resolved before we even know about them.",
    initial: "C",
  },
  {
    name: "Stephen Akinteye",
    role: "Operations Manager, Overseas Bridge Academy",
    quote:
      "The team is incredibly responsive. We had a critical data issue on a Friday evening and they had us back up within the hour. The peace of mind alone is worth every naira.",
    initial: "A",
  },
  {
    name: "Opara Evelyn Olufemi",
    role: "Founder, Eveluxe Fragrance",
    quote:
      "We tried managing IT ourselves and it was a nightmare. Switching to Staxis was the best business decision we made this year. Our systems run smoother and our team can focus on what matters.",
    initial: "F",
  },
];

export const Testimonials = () => (
  <section className="pb-16 pt-8 md:pb-24 md:pt-8 bg-white">
    <div className="container">
      <div className="text-center mb-16">
        <Badge
          variant="outline"
          className="text-primary border-primary/20 mb-4 px-4 py-1 bg-primary/5"
        >
          CLIENT STORIES
        </Badge>
        <h2 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">
          Trusted by <span className="text-primary">Nigerian Businesses</span>
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto">
          From startups to established enterprises, businesses across Nigeria
          rely on Staxis to keep their operations running.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {testimonials.map((item, i) => (
          <div
            key={i}
            className="bg-slate-50 p-8 rounded-2xl border border-slate-100 hover:shadow-lg hover:border-primary/20 transition-all duration-300 flex flex-col gap-4"
          >
            <Quote className="w-6 h-6 text-primary/40" />
            <p className="text-slate-600 leading-relaxed flex-1">
              &ldquo;{item.quote}&rdquo;
            </p>
            <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-primary font-bold text-sm">
                  {item.initial}
                </span>
              </div>
              <div>
                <div className="font-semibold text-slate-900 text-sm">
                  {item.name}
                </div>
                <div className="text-slate-400 text-xs">{item.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);
