import React from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const plans = [
  {
    name: "Starter",
    description: "Essential care for small business websites",
    price: "45,000",
    features: [
      { text: "Monthly plugin & theme updates", included: true },
      { text: "Weekly automated backups", included: true },
      { text: "Basic security monitoring", included: true },
      { text: "Uptime monitoring", included: true },
      { text: "Monthly health report", included: true },
      { text: "WhatsApp support (48hr response)", included: true },
      { text: "Performance optimization", included: false },
      { text: "Priority support", included: false },
    ],
    buttonText: "Get Starter",
    highlight: false,
  },
  {
    name: "Growth",
    description: "For growing businesses that need more care",
    price: "95,000",
    features: [
      { text: "Weekly plugin & theme updates", included: true },
      { text: "Daily automated backups", included: true },
      { text: "Advanced malware & security scans", included: true },
      { text: "Uptime monitoring + alerts", included: true },
      { text: "Monthly health report", included: true },
      { text: "WhatsApp support (24hr response)", included: true },
      { text: "Performance optimization (quarterly)", included: true },
      { text: "Priority support", included: false },
    ],
    buttonText: "Get Growth",
    highlight: false,
  },
  {
    name: "Business",
    description: "Premium management for serious businesses",
    price: "180,000",
    features: [
      { text: "On-demand plugin & theme updates", included: true },
      { text: "Daily automated backups + offsite", included: true },
      { text: "Full security suite + firewall", included: true },
      { text: "Uptime monitoring + instant alerts", included: true },
      { text: "Bi-weekly health reports", included: true },
      { text: "Priority WhatsApp support (4hr response)", included: true },
      { text: "Performance optimization (monthly)", included: true },
      { text: "Priority support", included: true },
    ],
    buttonText: "Get Business",
    highlight: true,
  },
];

export const PricingGrid = () => {
  return (
    <section id="pricing" className="py-16 md:py-24 bg-white">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge
            variant="outline"
            className="text-primary border-primary/20 mb-4 bg-primary/5 px-4 py-1"
          >
            SIMPLE, TRANSPARENT PRICING
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
            Choose Your <span className="text-primary">Protection Level</span>
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto">
            All plans include our core Website Care+ services. Upgrade or
            downgrade anytime. No lock-in.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`relative flex flex-col p-8 rounded-3xl transition-all duration-500 ${
                plan.highlight
                  ? "bg-[#0a0505] text-white scale-105 shadow-[0_20px_50px_rgba(136,8,8,0.15)] ring-1 ring-primary z-10"
                  : "bg-white text-slate-900 border border-slate-200 hover:border-primary/30"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-white border-none px-4 py-1 shadow-lg shadow-primary/20">
                    MOST POPULAR
                  </Badge>
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <p
                  className={`text-sm leading-relaxed ${
                    plan.highlight ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {plan.description}
                </p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight">
                    ₦{plan.price}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      plan.highlight ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    /month
                  </span>
                </div>
              </div>

              <div className="space-y-4 mb-10 flex-grow">
                {plan.features.map((feature, fIdx) => (
                  <div key={fIdx} className="flex items-start gap-3 text-sm">
                    {feature.included ? (
                      <Check
                        className={`h-4 w-4 shrink-0 mt-0.5 ${
                          plan.highlight ? "text-primary" : "text-primary"
                        }`}
                      />
                    ) : (
                      <X className="h-4 w-4 shrink-0 mt-0.5 text-slate-300" />
                    )}
                    <span
                      className={
                        feature.included
                          ? plan.highlight
                            ? "text-slate-200"
                            : "text-slate-700"
                          : "text-slate-400 opacity-50"
                      }
                    >
                      {feature.text}
                    </span>
                  </div>
                ))}
              </div>

              <Button
                variant={plan.highlight ? "default" : "secondary"}
                className={`w-full ${
                  plan.highlight
                    ? "bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20"
                    : "bg-slate-100 hover:bg-primary hover:text-white text-slate-900"
                }`}
              >
                {plan.buttonText}
              </Button>
            </div>
          ))}
        </div>

        <p className="text-center text-slate-400 text-xs mt-12 font-medium">
          All prices in Nigerian Naira (₦). Plans are billed monthly. Cancel
          anytime.
        </p>
      </div>
    </section>
  );
};
