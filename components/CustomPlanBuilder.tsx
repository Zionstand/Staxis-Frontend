"use client";
import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

const BASE_PLANS = [
  { id: "starter", name: "Starter", price: 45000 },
  { id: "growth", name: "Growth", price: 95000 },
  { id: "business", name: "Business", price: 180000 },
];

const ADDONS = [
  { id: "chatbot", name: "AI Customer Chatbot", price: 35000 },
  { id: "seo", name: "AI SEO Intelligence", price: 25000 },
  { id: "automation", name: "Smart Automation", price: 20000 },
];

export const CustomPlanBuilder = () => {
  const [selectedBase, setSelectedBase] = useState(BASE_PLANS[2]);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const total =
    selectedBase.price +
    ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
      (acc, curr) => acc + curr.price,
      0,
    );

  return (
    <section className="py-16 md:py-24 bg-slate-50">
      <div className="container">
        <h2 className="text-4xl font-bold text-center mb-12 tracking-tight">
          Build Your <span className="text-primary">Custom Plan</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: SELECTIONS */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">
                  1
                </span>
                Choose Your Base Plan
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {BASE_PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedBase(plan)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedBase.id === plan.id
                        ? "border-primary bg-white shadow-md ring-1 ring-primary/20"
                        : "border-slate-200 bg-transparent hover:border-slate-300"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold">{plan.name}</span>
                      {selectedBase.id === plan.id && (
                        <div className="w-4 h-4 bg-primary rounded-full shadow-[0_0_10px_rgba(136,8,8,0.3)]" />
                      )}
                    </div>
                    <div className="text-primary font-bold">
                      ₦{plan.price.toLocaleString()}/mo
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">
                  2
                </span>
                Add Optional Extras
              </h3>
              <div className="space-y-3">
                {ADDONS.map((addon) => (
                  <div
                    key={addon.id}
                    className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-primary/20 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        id={addon.id}
                        className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                        onCheckedChange={(checked) => {
                          setSelectedAddons((prev) =>
                            checked
                              ? [...prev, addon.id]
                              : prev.filter((a) => a !== addon.id),
                          );
                        }}
                      />
                      <label
                        htmlFor={addon.id}
                        className="font-medium cursor-pointer"
                      >
                        {addon.name}
                      </label>
                    </div>
                    <span className="text-slate-500 text-sm font-bold">
                      +₦{addon.price.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: ESTIMATE STICKY BOX */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 p-8 border-primary/10 shadow-2xl shadow-primary/5 bg-white overflow-hidden rounded-3xl">
              {/* Top Accent Bar */}
              <div className="absolute top-0 left-0 w-full h-2 bg-primary" />

              <div className="text-primary text-xs font-bold uppercase tracking-widest mb-6">
                Your Estimate
              </div>

              <div className="mb-8 space-y-1">
                <div className="text-slate-900 text-xl font-bold">
                  {selectedBase.name} Plan
                </div>
                <div className="text-slate-500 text-sm italic">
                  Base subscription + {selectedAddons.length} add-ons
                </div>
              </div>

              <div className="space-y-4 mb-8 pt-4 border-t border-slate-100">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Base Price</span>
                  <span>₦{selectedBase.price.toLocaleString()}</span>
                </div>
                {selectedAddons.length > 0 && (
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Add-ons</span>
                    <span>
                      +₦
                      {ADDONS.filter((a) => selectedAddons.includes(a.id))
                        .reduce((sum, a) => sum + a.price, 0)
                        .toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              <div className="text-xs text-slate-400 uppercase font-bold mb-1">
                Monthly Total
              </div>
              <div className="text-5xl font-black text-slate-900 mb-8 tracking-tighter">
                ₦{total.toLocaleString()}
              </div>

              <Button className="w-full">Subscribe via WhatsApp</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
