"use client";
import React, { useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const plans = [
  {
    name: "Starter",
    description: "Essential care for small business websites",
    monthlyPrice: 45000,
    features: [
      { text: "Monthly plugin & theme updates", included: true },
      { text: "Monthly automated backups", included: true },
      { text: "Basic security monitoring", included: true },
      { text: "Uptime monitoring", included: true },
      { text: "Monthly health report", included: true },
      { text: "WhatsApp support (48hr response)", included: true },
      { text: "Email Creation & Setup", included: true },
      { text: "Performance optimization", included: false },
      { text: "Priority support", included: false },
    ],
    buttonText: "Get Starter",
    highlight: false,
  },
  {
    name: "Growth",
    description: "For growing businesses that need more care",
    monthlyPrice: 95000,
    features: [
      { text: "Weekly plugin & theme updates", included: true },
      { text: "Weekly automated backups", included: true },
      { text: "Advanced malware & security scans", included: true },
      { text: "Uptime monitoring + alerts", included: true },
      { text: "Monthly health report", included: true },
      { text: "WhatsApp support (24hr response)", included: true },
      { text: "Performance optimization (quarterly)", included: true },
      { text: "Email Creation & Setup", included: true },
      { text: "Priority support", included: false },
    ],
    buttonText: "Get Growth",
    highlight: false,
  },
  {
    name: "Business",
    description: "Premium management for serious businesses",
    monthlyPrice: 180000,
    features: [
      { text: "On-demand plugin & theme updates", included: true },
      { text: "Daily automated backups + offsite", included: true },
      { text: "Full security suite + firewall", included: true },
      { text: "Uptime monitoring + instant alerts", included: true },
      { text: "Bi-weekly health reports", included: true },
      { text: "Priority WhatsApp support (4hr response)", included: true },
      { text: "Performance optimization (monthly)", included: true },
      { text: "Priority support", included: true },
      { text: "Email Creation & Setup", included: true },
    ],
    buttonText: "Get Business",
    highlight: true,
  },
  {
    name: "Enterprise",
    description: "Full-service management for large operations",
    monthlyPrice: 350000,
    features: [
      { text: "Real-time plugin & theme management", included: true },
      { text: "Continuous backup + disaster recovery", included: true },
      { text: "Multiple Domain Services", included: true },
      { text: "Enterprise Security + penetration testing", included: true },
      { text: "24/7 Uptime monitoring + SLA", included: true },
      { text: "Weekly health & performance reports", included: true },
      { text: "Dedicated account manager", included: true },
      { text: "Continuous performance optimization", included: true },
      { text: "Priority VIP support (1hr response)", included: true },
      { text: "AI Chatbot integration", included: true },
      { text: "Custom feature development", included: true },
      { text: "Email Creation & Setup", included: true },
    ],
    buttonText: "Contact us",
    highlight: false,
  },
];

export const PricingGrid = () => {
  const [billingCycle, setBillingCycle] = useState<
    "monthly" | "quarterly" | "annually"
  >("monthly");

  const calculatePrice = (basePrice: number) => {
    if (billingCycle === "monthly") return basePrice.toLocaleString();

    if (billingCycle === "quarterly") {
      // 7.5% discount: (Price * 3 months) * 0.925
      const total = basePrice * 3 * 0.925;
      return total.toLocaleString();
    }

    if (billingCycle === "annually") {
      // 15% discount: (Price * 12 months) * 0.85
      const total = basePrice * 12 * 0.85;
      return total.toLocaleString();
    }
    return basePrice.toLocaleString();
  };

  const getSubtext = () => {
    if (billingCycle === "monthly") return "/month";
    if (billingCycle === "quarterly") return "/quarter";
    return "/year";
  };

  return (
    <section id="pricing" className="py-16 md:py-24 bg-white">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-12">
          <Badge
            variant="outline"
            className="text-primary border-primary/20 mb-4 bg-primary/5 px-4 py-1"
          >
            SIMPLE, TRANSPARENT PRICING
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
            Choose Your <span className="text-primary">Care Plan</span>
          </h2>

          {/* Billing Switcher */}
          <div className="flex flex-col items-center gap-4 mt-8">
            <Tabs
              defaultValue="monthly"
              className="w-[400px]"
              onValueChange={(v) => setBillingCycle(v as any)}
            >
              <TabsList className="grid w-full grid-cols-3 h-12 p-1 bg-slate-100 rounded-full">
                <TabsTrigger value="monthly" className="rounded-full">
                  Monthly
                </TabsTrigger>
                <TabsTrigger value="quarterly" className="rounded-full">
                  Quarterly
                </TabsTrigger>
                <TabsTrigger
                  value="annually"
                  className="rounded-full flex gap-1 items-center"
                >
                  Annually
                  <span className="text-[10px] bg-green-500 text-white px-1.5 py-0.5 rounded-full">
                    -15%
                  </span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <p className="text-slate-500 text-sm">
              {billingCycle === "monthly"
                ? "Billed monthly. Cancel anytime."
                : `You save up to ₦${(350000 * (billingCycle === "quarterly" ? 0.075 : 0.15)).toLocaleString()} on Enterprise with this plan!`}
            </p>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-6">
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

              <div className="mb-6">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <p
                  className={`text-sm leading-relaxed ${plan.highlight ? "text-slate-400" : "text-slate-500"}`}
                >
                  {plan.description}
                </p>
              </div>

              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold tracking-tight">
                    ₦{calculatePrice(plan.monthlyPrice)}
                  </span>
                  <span
                    className={`text-sm font-medium ${plan.highlight ? "text-slate-500" : "text-slate-400"}`}
                  >
                    {getSubtext()}
                  </span>
                </div>
                {billingCycle !== "monthly" && (
                  <span className="text-[10px] text-green-500 font-bold uppercase tracking-wider">
                    Discount Applied
                  </span>
                )}
              </div>

              <div className="space-y-4 mb-10 flex-grow">
                {plan.features.map((feature, fIdx) => (
                  <div key={fIdx} className="flex items-start gap-3 text-sm">
                    {feature.included ? (
                      <Check className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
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
                className={`w-full py-6 rounded-xl font-semibold transition-all ${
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
          All prices in Nigerian Naira (₦).{" "}
          {billingCycle === "monthly"
            ? "Billed monthly."
            : "Total amount billed upfront."}{" "}
          Cancel anytime.
        </p>
      </div>
    </section>
  );
};
