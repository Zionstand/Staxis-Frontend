import { Badge } from "../../../../components/ui/badge";

const steps = [
  {
    num: "01",
    title: "Choose a Plan",
    desc: "Select the tier that fits your business or build a custom plan in minutes.",
  },
  {
    num: "02",
    title: "Onboarding Call",
    desc: "We connect to your site and perform a full initial security and speed audit.",
  },
  {
    num: "03",
    title: "Optimization",
    desc: "We implement critical patches and set up daily off-site cloud backups.",
  },
  {
    num: "04",
    title: "Peace of Mind",
    desc: "Relax knowing your digital assets are protected 24/7 by our expert team.",
  },
];

export const OnboardingSteps = () => (
  <section
    id="how-it-works"
    className="py-16 md:py-24 bg-white relative overflow-hidden"
  >
    {/* Subtle background decorative element */}
    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] rounded-full -mr-32 -mt-32" />

    <div className="container relative z-10">
      <div className="text-center mb-10">
        <Badge
          variant="outline"
          className="bg-primary/5 text-primary border-primary/20 px-4 py-1"
        >
          ONBOARDING PROCESS
        </Badge>
        <h2 className="text-3xl text-black md:text-5xl font-bold mt-4 tracking-tight">
          From Zero to{" "}
          <span className="text-primary font-black drop-shadow-sm">
            Fully Protected
          </span>{" "}
          <br />
          in 48 Hours
        </h2>
        <p className="text-slate-500 mt-4 max-w-lg mx-auto">
          A streamlined transition to professional website management.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        {/* Optional: Add a vertical line for desktop to connect steps */}
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-slate-100 -translate-x-1/2" />

        {steps.map((step, i) => (
          <div
            key={i}
            className="group relative p-10 rounded-3xl border border-slate-100 bg-white hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 flex gap-6"
          >
            {/* Background Number Overlay */}
            <div className="absolute top-4 right-8 text-7xl font-black text-slate-50 group-hover:text-primary/5 transition-colors select-none">
              {step.num}
            </div>

            <div className="relative z-10 flex flex-col md:flex-row gap-4">
              <div className="text-4xl font-black text-slate-200 group-hover:text-primary transition-colors shrink-0">
                {step.num}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">
                  {step.title}
                </h3>
                <p className="text-slate-500 leading-relaxed text-sm">
                  {step.desc}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);
