import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ShieldAlert, ZapOff, Settings2 } from "lucide-react";

const problems = [
  {
    title: "Website Downtime",
    description:
      "Every minute your site is down, you're losing customers, revenue, and trust. Most businesses don't even know their site is offline until clients complain.",
    stat: "₦2M+",
    statDesc: "avg. annual loss from downtime",
    icon: <AlertTriangle className="text-red-500 h-6 w-6" />,
  },
  {
    title: "Security Vulnerabilities",
    description:
      "Unpatched plugins, weak passwords, and outdated themes are an open invitation for hackers. A single breach can wipe out years of work overnight.",
    stat: "43%",
    statDesc: "of attacks target small businesses",
    icon: <ShieldAlert className="text-red-500 h-6 w-6" />,
  },
  {
    title: "Slow Site Speed",
    description:
      "A 1-second delay causes a 7% drop in conversions. Slow websites rank lower on Google and push away impatient users before they even see your offer.",
    stat: "53%",
    statDesc: "of users abandon sites > 3s load",
    icon: <ZapOff className="text-red-500 h-6 w-6" />,
  },
  {
    title: "No Ongoing Maintenance",
    description:
      "Websites aren't set-and-forget. Without regular updates, backups, and audits, your digital asset deteriorates — quietly, invisibly, expensively.",
    stat: "60%",
    statDesc: "of hacked sites had no maintenance plan",
    icon: <Settings2 className="text-red-500 h-6 w-6" />,
  },
];

export const AwarenessSection = () => {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <Badge
            variant="outline"
            className="text-red-500 border-red-200 bg-red-50 mb-4 px-4 py-1"
          >
            <AlertTriangle className="w-3 h-3 mr-2" />
            IS YOUR WEBSITE AT RISK?
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
            Your Website Is Silently{" "}
            <span className="text-red-500 underline decoration-red-200 decoration-wavy underline-offset-8">
              Losing
            </span>{" "}
            <br />
            <span className="text-red-500">You Business</span>
          </h2>
          <p className="text-slate-500 text-lg">
            Most business owners only find out something is wrong when a client
            calls to say the website is down — or worse, when a hacker has
            already done the damage. And most have no idea what their data is
            telling them. Don't wait for a crisis.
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
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-red-600">
                      {item.stat}
                    </span>
                    <span className="text-sm text-slate-400 font-medium">
                      {item.statDesc}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
