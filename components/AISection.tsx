import { Bot, Search, Cpu, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const aiFeatures = [
  {
    number: "01",
    title: "AI Customer Chatbot",
    desc: "Deploy an intelligent chatbot that answers customer queries 24/7, qualifies leads, and books appointments.",
    benefit: "Reduce support workload by 70%",
    icon: <Bot className="w-6 h-6 text-primary" />,
  },
  {
    number: "02",
    title: "AI SEO Intelligence",
    desc: "Automated keyword research, content suggestions, and technical SEO audits to stay ahead of algorithms.",
    benefit: "3x organic traffic growth",
    icon: <Search className="w-6 h-6 text-primary" />,
  },
  {
    number: "03",
    title: "Smart Automation",
    desc: "Connect your website to your CRM and email tools. Automate follow-ups and lead routing workflows.",
    benefit: "Save 20+ hours per month",
    icon: <Cpu className="w-6 h-6 text-primary" />,
  },
];

export const AISection = () => (
  <section id="ai" className="py-16 md:py-24 bg-[#020817] overflow-hidden">
    <div className="container">
      <div className="text-center mb-10">
        <Badge className="bg-primary/10 border-primary/20 mb-4 px-4 py-1">
          ✨ AI Add-On — Supercharge Your Website
        </Badge>
        <h2 className="text-4xl font-bold text-white mb-6 tracking-tight">
          Bring AI to Your{" "}
          <span className="text-primary drop-shadow-[0_0_15px_rgba(136,8,8,0.4)]">
            Business Website
          </span>
        </h2>
        <p className="text-slate-400 max-w-xl mx-auto">
          Available as an add-on to any care plan. Let AI work for your business
          while you sleep.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {aiFeatures.map((f, i) => (
          <div
            key={i}
            className="group relative p-8 rounded-3xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm overflow-hidden hover:border-primary/30 transition-all duration-500"
          >
            {/* Background Number - Updated to Primary Red hint */}
            <span className="absolute top-4 right-8 text-8xl font-black text-white/5 select-none transition-colors group-hover:text-white/60">
              {f.number}
            </span>

            <div className="relative z-10">
              {/* Glowing Icon Container */}
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 border border-primary/20 shadow-[0_0_15px_rgba(136,8,8,0.2)] group-hover:text-white transition-all duration-300">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-4 group-hover:text-primary transition-colors">
                {f.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                {f.desc}
              </p>
              <Badge
                variant="secondary"
                className="bg-primary/5 text-primary border-primary/20 py-1"
              >
                {f.benefit}
              </Badge>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Call to Action Box - Updated to Wine Theme */}
      <div className="max-w-3xl mx-auto pt-10 rounded-3xl border border-primary/20 bg-primary/5 text-center relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/10 blur-3xl rounded-full" />

        <h3 className="text-2xl font-bold text-white mb-2.5 relative z-10">
          Ready to Unlock AI for Your Website?
        </h3>
        <p className="text-slate-400 mb-8 relative z-10">
          Add AI capabilities to any existing care plan. Pricing varies by
          scope.
        </p>
        <Button
          size="lg"
          className="bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(136,8,8,0.4)] relative z-10 h-12 px-8"
        >
          Request AI Consultation <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  </section>
);
