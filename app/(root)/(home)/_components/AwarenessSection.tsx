import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ShieldAlert, ZapOff, Settings2 } from "lucide-react";

const problems = [
  {
    title: "Unmanaged Business IT",
    description:
      "Microsoft 365 environments running with default configurations, shared admin credentials, no security baseline, and no governance. A breach waiting to happen.",
    // stat: "₦2M+",
    // statDesc: "avg. annual loss from downtime",
    icon: <AlertTriangle className="text-primary h-6 w-6" />,
  },
  {
    title: "Unmonitored Digital Infrastructure",
    description:
      "Business systems exposed to automated threats, running on outdated software, with backups that have never been tested for restoration. Continuity is an assumption, not a guarantee.",
    // stat: "43%",
    // statDesc: "of attacks target small businesses",
    icon: <ShieldAlert className="text-primary h-6 w-6" />,
  },
  {
    title: "Data Collected, Never Used",
    description:
      "Analytics platforms installed, CRM data accumulating, business intelligence tools connected all generating data that nobody reads, interprets, or acts on.",
    // stat: "53%",
    // statDesc: "of users abandon sites > 3s load",
    icon: <ZapOff className="text-primary h-6 w-6" />,
  },
  {
    title: "The Real Cost of Doing Nothing",
    description:
      "A single security incident costs more than 12 months of STAXIS. Unplanned downtime, data loss, regulatory penalties, and reputational damage are the cost of unmanaged infrastructure.",
    // stat: "60%",
    // statDesc: "of hacked sites had no maintenance plan",
    icon: <Settings2 className="text-primary h-6 w-6" />,
  },
  // {
  //   title: "The Hiring Problem",
  //   description:
  //     "A mid-level IT Manager in Lagos costs ₦400k – ₦700k/month before benefits. A Data Analyst costs ₦200k – ₦400k. That is ₦600k – ₦1.1M monthly without tooling, management overhead, or coverage gaps.",
  //   // stat: "60%",
  //   // statDesc: "of hacked sites had no maintenance plan",
  //   icon: <Settings2 className="text-primary h-6 w-6" />,
  // },
  // {
  //   title: "STAXIS Changes the Equation",
  //   description:
  //     "Starting at ₦55,000/month, STAXIS delivers the full capability of an IT operations and data intelligence function with ZDT's team, tooling, and SLA framework behind every commitment.",
  //   // stat: "60%",
  //   // statDesc: "of hacked sites had no maintenance plan",
  //   icon: <Settings2 className="text-primary h-6 w-6" />,
  // },
];

export const AwarenessSection = () => {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container">
        {/* Header Section */}
        <div className="text-center mx-auto mb-10">
          <Badge
            variant="outline"
            className="text-primary uppercase border-red-200 bg-red-50 mb-4 px-4 py-1"
          >
            <AlertTriangle className="w-3 h-3" />
            The problem we solve
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
            Organizations are running enterprise-grade systems{" "}
            <span className="text-primary underline decoration-red-200 decoration-wavy underline-offset-8">
              without
            </span>{" "}
            <br />
            <span className="text-primary"> enterprise-grade management</span>
          </h2>
          <p className="text-slate-500 text-lg">
            The technology your business depends on your cloud infrastructure,
            your business email, your data is accumulating risk every day it
            goes unmanaged. STAXIS exists to close that gap.
          </p>
        </div>

        {/* Problem Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-3">
          {problems.map((item, index) => (
            <div
              key={index}
              className="group relative p-8 rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex flex-col md:flex-row items-start gap-4">
                <div className="p-3 rounded-xl bg-red-50 group-hover:bg-red-100 transition-colors">
                  {item.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed mb-6">
                    {item.description}
                  </p>
                  {/* <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-red-600">
                      {item.stat}
                    </span>
                    <span className="text-sm text-slate-400 font-medium">
                      {item.statDesc}
                    </span>
                  </div> */}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
