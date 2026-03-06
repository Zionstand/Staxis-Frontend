"use client";
import React, { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  CheckCircle2,
  CreditCard,
  Receipt,
  Calendar,
  Package,
} from "lucide-react";
import { usePaystackPayment } from "react-paystack";
import type { ApiPlan, ApiTrack } from "./HomeContent";

const ADDONS = [
  { id: "chatbot", name: "AI Customer Chatbot", price: 35000 },
  { id: "seo", name: "AI SEO Intelligence", price: 25000 },
  { id: "automation", name: "Smart Automation", price: 20000 },
];

type SelectedAddon = { name: string; price: number };

type SuccessData = {
  name: string;
  email: string;
  basePlan: string;
  addons: SelectedAddon[];
  total: number;
  reference: string;
  date: string;
};

// Checkout modal — collects name + email then fires Paystack one-time payment
const CheckoutModal = ({
  total,
  basePlan,
  basePlanPrice,
  addons,
  isOpen,
  onClose,
  onPaymentSuccess,
}: {
  total: number;
  basePlan: string;
  basePlanPrice: number;
  addons: SelectedAddon[];
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (data: SuccessData) => void;
}) => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const config = {
    reference: `zdt_custom_${new Date().getTime()}`,
    email,
    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    amount: total * 100, // kobo
    currency: "NGN",
  };

  const initializePayment = usePaystackPayment(config);

  const handleSuccess = (reference: unknown) => {
    const ref = reference as { reference?: string; trxref?: string };
    setIsLoading(false);
    onClose();
    onPaymentSuccess({
      name,
      email,
      basePlan,
      addons,
      total,
      reference: ref?.reference ?? ref?.trxref ?? config.reference,
      date: new Date().toLocaleDateString("en-NG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !name) return;
    setIsLoading(true);
    handleOpenChange(false);
    initializePayment({
      onSuccess: handleSuccess,
      onClose: () => setIsLoading(false),
    });
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setEmail("");
      setName("");
      setIsLoading(false);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Your Order</DialogTitle>
          <DialogDescription>
            Enter your details to proceed to the payment page.
          </DialogDescription>
        </DialogHeader>

        {/* Order summary inside modal */}
        <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>{basePlan} Plan</span>
            <span className="font-medium">
              ₦{basePlanPrice.toLocaleString()}
            </span>
          </div>
          {addons.map((a) => (
            <div key={a.name} className="flex justify-between text-slate-500">
              <span>{a.name}</span>
              <span>+₦{a.price.toLocaleString()}</span>
            </div>
          ))}
          <Separator className="my-1" />
          <div className="flex justify-between font-bold text-slate-900">
            <span>Total</span>
            <span>₦{total.toLocaleString()}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="custom-name">Full Name</Label>
            <Input
              id="custom-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
              autoComplete="name"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="custom-email">Email Address</Label>
            <Input
              id="custom-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              required
              autoComplete="email"
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-primary hover:bg-primary/90"
            disabled={isLoading}
          >
            {isLoading
              ? "Opening payment..."
              : `Pay ₦${total.toLocaleString()}`}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Success modal — shown after Paystack confirms payment
const SuccessModal = ({
  data,
  onClose,
}: {
  data: SuccessData | null;
  onClose: () => void;
}) => {
  if (!data) return null;

  const rows = [
    {
      icon: <CreditCard className="h-4 w-4 text-slate-400" />,
      label: "Base Plan",
      value: data.basePlan,
    },
    ...(data.addons.length > 0
      ? [
          {
            icon: <Package className="h-4 w-4 text-slate-400" />,
            label: "Add-ons",
            value: data.addons.map((a) => a.name).join(", "),
          },
        ]
      : []),
    {
      icon: <CreditCard className="h-4 w-4 text-slate-400" />,
      label: "Total Paid",
      value: `₦${data.total.toLocaleString()}`,
    },
    {
      icon: <Receipt className="h-4 w-4 text-slate-400" />,
      label: "Reference",
      value: data.reference,
      mono: true,
    },
    {
      icon: <Calendar className="h-4 w-4 text-slate-400" />,
      label: "Date",
      value: data.date,
    },
  ];

  return (
    <Dialog open={data !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <div className="flex flex-col items-center text-center pt-4 pb-2">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-50 mb-4">
            <CheckCircle2
              className="h-9 w-9 text-green-500"
              strokeWidth={1.5}
            />
          </div>
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Payment Successful!
          </DialogTitle>
          <DialogDescription className="mt-1 text-slate-500">
            Welcome, {data.name.split(" ")[0]}! Your custom plan is now active.
          </DialogDescription>
        </div>

        <Separator />

        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-3">
          {rows.map(({ icon, label, value, mono }) => (
            <div key={label} className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-500 shrink-0">
                {icon}
                {label}
              </div>
              <span
                className={`text-sm font-medium text-slate-800 text-right ${mono ? "font-mono text-xs break-all" : ""}`}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        <p className="text-xs text-center text-slate-400">
          A confirmation will be sent to{" "}
          <span className="font-medium text-slate-600">{data.email}</span>
        </p>

        <Button
          onClick={onClose}
          className="w-full bg-primary hover:bg-primary/90 mt-1"
        >
          Done
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export const CustomPlanBuilder = ({ tracks }: { tracks: ApiTrack[] }) => {
  const basePlans: ApiPlan[] = tracks[0]?.plans ?? [];

  const [selectedBase, setSelectedBase] = useState<ApiPlan | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [successData, setSuccessData] = useState<SuccessData | null>(null);

  // Default to the last (highest-tier) plan once tracks load
  useEffect(() => {
    if (basePlans.length > 0 && !selectedBase) {
      setSelectedBase(basePlans[basePlans.length - 1]);
    }
  }, [basePlans, selectedBase]);

  const activeAddons = ADDONS.filter((a) => selectedAddons.includes(a.id));

  const total =
    (selectedBase?.price ?? 0) +
    activeAddons.reduce((acc, curr) => acc + curr.price, 0);

  return (
    <section className="py-16 md:py-24 bg-slate-50 dark:text-black">
      <div className="container">
        <h2 className="text-4xl font-bold text-center dark:text-black mb-12 tracking-tight">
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

              {basePlans.length === 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border-2 border-slate-200 bg-slate-100 animate-pulse h-16"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {basePlans.map((plan) => (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedBase(plan)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedBase?.id === plan.id
                          ? "border-primary bg-white shadow-md ring-1 ring-primary/20"
                          : "border-slate-200 bg-transparent hover:border-slate-300"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold">{plan.name}</span>
                        {selectedBase?.id === plan.id && (
                          <div className="w-4 h-4 bg-primary rounded-full shadow-[0_0_10px_rgba(136,8,8,0.3)]" />
                        )}
                      </div>
                      <div className="text-primary font-bold">
                        ₦{plan.price.toLocaleString()}/mo
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
                        checked={selectedAddons.includes(addon.id)}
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
              <div className="absolute top-0 left-0 w-full h-2 bg-primary" />

              <div className="text-primary text-xs font-bold uppercase tracking-widest mb-6">
                Your Estimate
              </div>

              <div className="mb-8 space-y-1">
                <div className="text-slate-900 text-xl font-bold">
                  {selectedBase?.name ?? "—"} Plan
                </div>
                <div className="text-slate-500 text-sm italic">
                  Base subscription + {selectedAddons.length} add-on
                  {selectedAddons.length !== 1 ? "s" : ""}
                </div>
              </div>

              <div className="space-y-4 mb-8 pt-4 border-t border-slate-100">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Base Price</span>
                  <span>₦{(selectedBase?.price ?? 0).toLocaleString()}</span>
                </div>
                {activeAddons.length > 0 && (
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Add-ons</span>
                    <span>
                      +₦
                      {activeAddons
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

              <Button
                className="w-full bg-primary hover:bg-primary/90"
                onClick={() => setCheckoutOpen(true)}
                disabled={!selectedBase}
              >
                Proceed to Payment
              </Button>
            </div>
          </div>
        </div>
      </div>

      <CheckoutModal
        total={total}
        basePlan={selectedBase?.name ?? ""}
        basePlanPrice={selectedBase?.price ?? 0}
        addons={activeAddons}
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onPaymentSuccess={(data) => {
          setCheckoutOpen(false);
          setSuccessData(data);
        }}
      />

      <SuccessModal data={successData} onClose={() => setSuccessData(null)} />
    </section>
  );
};
