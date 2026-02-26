"use client";

import { useState } from "react";
import { Check, CheckCircle2, ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Plan, tracks } from "@/constants/plans";
import { BundleSection } from "./BundleSection";

export const PlanForm = ({
  onFinish,
  onBack,
}: {
  onFinish: (planId: string) => void;
  onBack: () => void;
}) => {
  // Track 0 is Website Management by default
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [selectedPlanName, setSelectedPlanName] = useState("");

  const activeTrack = tracks[activeTrackIndex];

  return (
    <Card className="border-none p-0 pt-4 shadow-none">
      <CardHeader className="text-center">
        <CardTitle>Choose Your Care Level</CardTitle>
        <CardDescription>
          Select a track and a plan that fits your business stage.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {tracks.map((track, idx) => (
            <Button
              key={idx}
              variant={activeTrackIndex === idx ? "default" : "outline"}
              onClick={() => setActiveTrackIndex(idx)}
            >
              Track {idx + 1}
            </Button>
          ))}
        </div>

        {/* Active Track Header */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-start gap-1">
              {activeTrack.title}
              <Badge className={cn(activeTrack.trackColor)}>
                {activeTrack.trackLabel}
              </Badge>
            </CardTitle>
            <CardDescription> {activeTrack.subtitle}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {activeTrack.plans.map((plan: Plan) => (
              <Card
                key={plan.name}
                onClick={() => setSelectedPlanName(plan.name)}
                className={cn(
                  "cursor-pointer relative transition-all duration-300 ",
                  selectedPlanName === plan.name ? "border-primary" : "",
                )}
              >
                {/* {plan.highlight && (
                  <div className="bg-[#880808] text-white text-[10px] font-black uppercase tracking-widest text-center py-1">
                    Most Popular
                  </div>
                )} */}

                <CardHeader className="border-b">
                  <div className="flex justify-between items-start">
                    <CardTitle>{plan.name}</CardTitle>
                    {selectedPlanName === plan.name && (
                      <div className="bg-[#880808] rounded-full p-1">
                        <Check className="size-3 text-white" />
                      </div>
                    )}
                  </div>
                  <CardDescription className="text-xs">
                    {plan.forLabel}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col">
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-slate-900">
                      ₦{plan.price.toLocaleString()}
                      <span className="text-sm font-normal text-slate-400">
                        /mo
                      </span>
                    </h3>
                    {plan.setupFee && (
                      <p className="text-xs font-bold text-rose-600 mt-1 italic">
                        + ₦{plan.setupFee.toLocaleString()} setup fee
                      </p>
                    )}
                    <p className="text-[10px] text-slate-500 mt-2 font-medium">
                      {plan.responseTime}
                    </p>
                  </div>

                  <div className="space-y-3 mb-8">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                      Included Features
                    </p>
                    {plan.features.map((f, i) => (
                      <div
                        key={i}
                        className="flex gap-2 text-xs text-slate-600 font-medium leading-tight"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#880808] shrink-0" />
                        {f}
                      </div>
                    ))}
                    {/* {plan.features.length > 6 && (
                      <p className="text-[10px] text-slate-400 italic">
                        +{plan.features.length - 6} more features...
                      </p>
                    )} */}
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>

        <BundleSection onSelect={() => {}} selectedBundle="" />

        {/* Navigation Footer */}
        <div className="flex items-center justify-between pt-10 border-t border-slate-100">
          <Button variant="secondary" onClick={onBack}>
            Back to Company Info
          </Button>
          <Button
            disabled={!selectedPlanName}
            onClick={() => onFinish(selectedPlanName)}
          >
            Complete Setup
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
