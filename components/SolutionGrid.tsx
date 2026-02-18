import {
  RefreshCcw,
  ShieldCheck,
  Gauge,
  Database,
  Headset,
  FileText,
} from "lucide-react";
import { Badge } from "./ui/badge";

const features = [
  {
    title: "Regular Updates",
    desc: "WordPress core, plugins, and themes kept current.",
    icon: <RefreshCcw className="w-6 h-6" />,
  },
  {
    title: "Security Monitoring",
    desc: "24/7 malware scanning and firewall management.",
    icon: <ShieldCheck className="w-6 h-6" />,
  },
  {
    title: "Performance Optimization",
    desc: "Speed audits and CDN management for fast loads.",
    icon: <Gauge className="w-6 h-6" />,
  },
  {
    title: "Daily Backups",
    desc: "Automatic backups stored off-site with 4hr recovery.",
    icon: <Database className="w-6 h-6" />,
  },
  {
    title: "WhatsApp Support",
    desc: "Direct access for request changes and updates.",
    icon: <Headset className="w-6 h-6" />,
  },
  {
    title: "Monthly Reports",
    desc: "Transparent reports covering uptime and speed.",
    icon: <FileText className="w-6 h-6" />,
  },
];

export const SolutionGrid = () => (
  <section id="services" className="py-24 bg-[#020817] text-white">
    <div className="container">
      <div className="text-center mb-10">
        {/* Updated Badge with Primary Wine color */}
        <Badge
          variant="outline"
          className="bg-primary/10 text-primary border-primary/20 mb-4 px-4 py-1"
        >
          THE SOLUTION
        </Badge>
        <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">
          Website Care+™ Is Your{" "}
          <span className="text-primary drop-shadow-[0_0_15px_rgba(136,8,8,0.3)]">
            Always-On
          </span>{" "}
          Web Team
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto">
          A structured, subscription-based service that handles every aspect of
          your website.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((f, i) => (
          <div
            key={i}
            className="p-8 rounded-2xl border border-slate-800 bg-slate-900/10 hover:border-primary/40 hover:bg-slate-900/30 transition-all duration-300 group relative overflow-hidden"
          >
            {/* Subtle hover gradient flare */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-[0_0_15px_rgba(136,8,8,0.1)]">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                {f.title}
              </h3>
              <p className="text-slate-400 leading-relaxed text-sm">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);
