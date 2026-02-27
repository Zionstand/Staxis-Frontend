"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { ProfileForm } from "./_components/ProfileForm";
import { CompanyForm } from "./_components/CompanyForm";
import { useRouter } from "next/navigation";

const PlanForm = dynamic(() => import("./_components/PlanForm").then((m) => m.PlanForm), {
  ssr: false,
});

const STEP_LABELS = ["Your Profile", "Business Info", "Choose Plans"];

const OnboardingPage = () => {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const totalSteps = 3;

  const nextStep = () => setStep((s) => Math.min(s + 1, totalSteps));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const handleFinish = () => {
    router.push("/dashboard");
  };

  return (
    <div className="flex flex-col items-center justify-center container py-16">
      {/* Progress Bar */}
      <div className="w-full max-w-xl mb-2 flex gap-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-500 ${
              step >= i ? "bg-primary" : "bg-accent"
            }`}
          />
        ))}
      </div>

      {/* Step label */}
      <div className="w-full max-w-xl mb-8 flex justify-between px-0.5">
        {STEP_LABELS.map((label, i) => (
          <span
            key={i}
            className={`text-[11px] font-semibold transition-colors ${
              step === i + 1 ? "text-primary" : "text-slate-400"
            }`}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {step === 1 ? (
              <ProfileForm onNext={nextStep} />
            ) : step === 2 ? (
              <CompanyForm onNext={nextStep} onBack={prevStep} />
            ) : (
              <PlanForm onFinish={handleFinish} onBack={prevStep} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default OnboardingPage;
