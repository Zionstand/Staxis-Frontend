import {
  Clock,
  RotateCcw,
  Activity,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const commitments = [
  {
    icon: <Clock className="w-6 h-6" />,
    title: "< 2 Hours",
    subtitle: "Critical Issue Response",
    desc: "System down, breach detected, or business-critical failure? Our team responds within 2 hours.",
    tag: "Business & Enterprise",
  },
  {
    icon: <RotateCcw className="w-6 h-6" />,
    title: "< 4 Hours",
    subtitle: "System Restoration Time",
    desc: "Full environment restoration from verified backup in the event of failure or data loss.",
    tag: "All Plans",
  },
  {
    icon: <Activity className="w-6 h-6" />,
    title: "99.9%",
    subtitle: "Uptime Target",
    desc: "We monitor your infrastructure around the clock and intervene before issues become outages.",
    tag: "All Plans",
  },
  {
    icon: <ShieldCheck className="w-6 h-6" />,
    title: "30-Day",
    subtitle: "Satisfaction Guarantee",
    desc: "Not satisfied in your first 30 days? We'll make it right or refund.",
    tag: "All Plans",
  },
];

export const Commitments = () => (
  <section className="py-16 md:py-24 bg-slate-50">
    <div className="container">
      <div className="text-center mb-16">
        <Badge
          variant="outline"
          className="text-primary border-primary/20 mb-4 px-4 py-1 bg-primary/5"
        >
          SLA & GUARANTEES
        </Badge>
        <h2 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">
          Our Commitments to <span className="text-primary">Your Business</span>
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto">
          We back our services with clear agreements and a satisfaction
          guarantee.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 mb-8">
        {commitments.map((item, i) => (
          <div
            key={i}
            className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 text-center flex flex-col items-center group"
          >
            <div className="text-primary mb-6 transition-transform group-hover:scale-110">
              {item.icon}
            </div>
            <div className="text-3xl font-black text-primary mb-1 tracking-tighter">
              {item.title}
            </div>
            <div className="font-bold text-slate-900 mb-3">{item.subtitle}</div>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
              {item.desc}
            </p>
            <Badge
              variant="secondary"
              className="bg-slate-100 text-slate-400 font-normal text-[10px] rounded-full"
            >
              {item.tag}
            </Badge>
          </div>
        ))}
      </div>

      {/* Wine-Tinted Dark Footer Bar */}
      <div className="bg-primary rounded-3xl p-8 md:p-12 text-white relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full -mr-32 -mt-32" />

        <h3 className="text-center font-bold text-xl mb-10 relative z-10">
          Our Non-Negotiable Standards
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12 max-w-3xl mx-auto relative z-10">
          {[
            "No hidden fees ever",
            "Your data is always yours",
            "Dedicated WhatsApp support",
            "Monthly transparent reporting",
          ].map((text, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="text-white size-4" />
              </div>
              <span className="text-slate-200 font-medium">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);
