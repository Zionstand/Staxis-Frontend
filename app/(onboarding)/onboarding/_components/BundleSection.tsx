"use client";

import { Zap, TrendingDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { bundles } from "@/constants/plans";

export const BundleSection = ({
  selectedBundle,
  onSelect,
}: {
  selectedBundle: string;
  onSelect: (name: string) => void;
}) => {
  return (
    <div className="mt-12 space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-amber-100 p-2 rounded-lg">
          <Zap className="size-5 text-amber-600 fill-amber-600" />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-900">
            Recommended Bundles
          </h3>
          <p className="text-sm text-slate-500">
            Combine Web & IT Care to save up to ₦50,000 monthly.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {bundles.map((bundle) => (
          <Card
            key={bundle.name}
            onClick={() => onSelect(bundle.name)}
            className={cn(
              "cursor-pointer transition-all border-2 rounded-[2rem] overflow-hidden relative",
              selectedBundle === bundle.name
                ? "border-amber-500 bg-amber-50/30 shadow-lg ring-4 ring-amber-100"
                : "border-slate-100 bg-white",
            )}
          >
            {bundle.highlight && (
              <div className="bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest text-center py-1">
                Best Value
              </div>
            )}

            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h4 className="text-lg font-black text-slate-900">
                  {bundle.name}
                </h4>
                <Badge
                  variant="outline"
                  className="border-emerald-200 bg-emerald-50 text-emerald-700 font-bold"
                >
                  Save {bundle.saving}
                </Badge>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Web: {bundle.webPlan}</span>
                  <span className="font-bold text-slate-900">
                    {bundle.webPrice}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                  <span className="text-slate-500">IT: {bundle.itPlan}</span>
                  <span className="font-bold text-slate-900">
                    {bundle.itPrice}
                  </span>
                </div>
              </div>

              <div className="mt-auto">
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">
                  Bundle Price
                </p>
                <h3 className="text-2xl font-black text-slate-900">
                  {bundle.bundlePrice}
                </h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
