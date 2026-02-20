"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  X,
  CheckCircle2,
  Calendar,
  CreditCard,
  Receipt,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { usePaystackPayment } from "react-paystack";
import { WHATSAPP_LINK } from "@/constants";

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
    paystackIds: {
      monthly: "PLN_mrokmpcm14lyzoq",
      quarterly: "PLN_7qjhn9cmtuk0tle",
      annually: "PLN_ietfy73je47qrnd",
    },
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
    paystackIds: {
      monthly: "PLN_zuinw3nsqv21x6s",
      quarterly: "PLN_xk5qhtk78mlntnz",
      annually: "PLN_2o3n0bqkvvihaw3",
    },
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
    paystackIds: {
      monthly: "PLN_x8rrwpb5n5amq8g",
      quarterly: "PLN_dume6wtq6jiq53h",
      annually: "PLN_2o3n0bqkvvihaw3",
    },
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
    buttonLink: WHATSAPP_LINK,
    highlight: false,
    paystackIds: undefined,
  },
];

type BillingCycle = "monthly" | "quarterly" | "annually";

type SuccessData = {
  name: string;
  email: string;
  plan: (typeof plans)[0];
  billingCycle: BillingCycle;
  amount: string;
  reference: string;
  date: string;
};

type PendingPayment = {
  name: string;
  email: string;
  plan: (typeof plans)[0];
  billingCycle: BillingCycle;
};

const calcAmount = (basePrice: number, cycle: BillingCycle) => {
  if (cycle === "quarterly") return (basePrice * 3 * 0.925).toLocaleString();
  if (cycle === "annually") return (basePrice * 12 * 0.85).toLocaleString();
  return basePrice.toLocaleString();
};

const cycleLabel: Record<BillingCycle, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  annually: "Annually",
};

const cycleSuffix: Record<BillingCycle, string> = {
  monthly: "/month",
  quarterly: "/quarter",
  annually: "/year",
};

// Pure form — collects name + email, then hands off to PaymentProcessor
const CheckoutModal = ({
  plan,
  isOpen,
  onClose,
  onFormComplete,
}: {
  plan: (typeof plans)[0] | null;
  isOpen: boolean;
  onClose: () => void;
  onFormComplete: (name: string, email: string) => void;
}) => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !name) return;
    onFormComplete(name, email);
    handleOpenChange(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setEmail("");
      setName("");
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Subscribe to {plan?.name}</DialogTitle>
          <DialogDescription>
            Enter your details to proceed to the payment page.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="checkout-name">Full Name</Label>
            <Input
              id="checkout-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
              autoComplete="name"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="checkout-email">Email Address</Label>
            <Input
              id="checkout-email"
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
          >
            Continue to Payment
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Headless — holds the Paystack hook and fires only after the Dialog is gone
const PaymentProcessor = ({
  pending,
  onSuccess,
  onDone,
}: {
  pending: PendingPayment | null;
  onSuccess: (data: SuccessData) => void;
  onDone: () => void;
}) => {
  const config = {
    reference: `zdt_${Date.now()}`,
    email: pending?.email ?? "",
    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_KEY ?? "",
    plan: pending?.plan?.paystackIds?.[pending?.billingCycle ?? "monthly"],
    amount: (pending?.plan?.monthlyPrice ?? 0) * 100,
  };

  const initializePayment = usePaystackPayment(config);

  // Always keep a fresh ref so the effect closure never goes stale
  const initRef = useRef(initializePayment);
  initRef.current = initializePayment;

  useEffect(() => {
    if (!pending) return;

    // Wait one tick to guarantee the Dialog overlay has fully unmounted
    // before Paystack renders its own overlay on top
    const timer = setTimeout(() => {
      initRef.current({
        onSuccess: (reference: unknown) => {
          const ref = reference as { reference?: string; trxref?: string };
          onSuccess({
            name: pending.name,
            email: pending.email,
            plan: pending.plan,
            billingCycle: pending.billingCycle,
            amount: calcAmount(pending.plan.monthlyPrice, pending.billingCycle),
            reference: ref?.reference ?? ref?.trxref ?? config.reference,
            date: new Date().toLocaleDateString("en-NG", {
              year: "numeric",
              month: "long",
              day: "numeric",
            }),
          });
          onDone();
        },
        onClose: onDone,
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [pending]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
};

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
      label: "Plan",
      value: data.plan.name,
    },
    {
      icon: <Calendar className="h-4 w-4 text-slate-400" />,
      label: "Billing",
      value: `${cycleLabel[data.billingCycle]} · ₦${data.amount}${cycleSuffix[data.billingCycle]}`,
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
            Welcome aboard, {data.name.split(" ")[0]}! Your{" "}
            <span className="font-semibold text-slate-700">
              {data.plan.name}
            </span>{" "}
            subscription is now active.
          </DialogDescription>
        </div>

        <Separator />

        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-3">
          {rows.map(({ icon, label, value, mono }) => (
            <div
              key={label}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-2 text-sm text-slate-500 shrink-0">
                {icon}
                {label}
              </div>
              <span
                className={`text-sm font-medium text-slate-800 text-right truncate ${mono ? "font-mono text-xs" : ""}`}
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

export const PricingGrid = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [selectedPlan, setSelectedPlan] = useState<(typeof plans)[0] | null>(
    null,
  );
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(
    null,
  );
  const [successData, setSuccessData] = useState<SuccessData | null>(null);

  const calculatePrice = (basePrice: number) => {
    if (billingCycle === "monthly") return basePrice.toLocaleString();
    if (billingCycle === "quarterly")
      return (basePrice * 3 * 0.925).toLocaleString();
    if (billingCycle === "annually")
      return (basePrice * 12 * 0.85).toLocaleString();
    return basePrice.toLocaleString();
  };

  const getSubtext = () => {
    if (billingCycle === "monthly") return "/month";
    if (billingCycle === "quarterly") return "/quarter";
    return "/year";
  };

  const handlePlanClick = (plan: (typeof plans)[0]) => {
    if (!plan.paystackIds) {
      document
        .getElementById("contact")
        ?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setSelectedPlan(plan);
  };

  // Called when the checkout form is submitted:
  // 1. Close the dialog immediately so its overlay is gone
  // 2. Set pendingPayment to trigger PaymentProcessor
  const handleFormComplete = (name: string, email: string) => {
    const plan = selectedPlan!;
    setSelectedPlan(null);
    setPendingPayment({ name, email, plan, billingCycle });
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
                  Quarterly{" "}
                  <span className="text-[10px] bg-green-500 text-white px-1.5 py-0.5 rounded-full">
                    -7.5%
                  </span>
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
                : `You save up to ₦${(
                    plans[plans.length - 1].monthlyPrice *
                    (billingCycle === "quarterly" ? 3 * 0.075 : 12 * 0.15)
                  ).toLocaleString()} on Enterprise with this plan!`}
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
                onClick={() => handlePlanClick(plan)}
                className={`w-full py-6 rounded-xl font-semibold transition-all ${
                  plan.highlight
                    ? "bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20"
                    : "bg-slate-100 hover:bg-primary hover:text-white text-slate-900"
                }`}
              >
                {plan.buttonLink ? (
                  <a target="_blank" href={plan.buttonLink}>
                    {plan.buttonText}
                  </a>
                ) : (
                  plan.buttonText
                )}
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

      {/* Step 1: Collect name + email */}
      <CheckoutModal
        plan={selectedPlan}
        isOpen={selectedPlan !== null}
        onClose={() => setSelectedPlan(null)}
        onFormComplete={handleFormComplete}
      />

      {/* Step 2: Fire Paystack after Dialog is fully gone */}
      <PaymentProcessor
        pending={pendingPayment}
        onSuccess={(data) => setSuccessData(data)}
        onDone={() => setPendingPayment(null)}
      />

      {/* Step 3: Show success */}
      <SuccessModal data={successData} onClose={() => setSuccessData(null)} />
    </section>
  );
};
