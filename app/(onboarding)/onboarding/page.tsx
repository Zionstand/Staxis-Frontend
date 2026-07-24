"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ProfileForm } from "./_components/ProfileForm";
import { CompanyForm } from "./_components/CompanyForm";
import { useRouter } from "next/navigation";
import "./onboarding.css";
import { Logo } from "@/components/Logo";

const PlanForm = dynamic(
  () => import("./_components/PlanForm").then((m) => m.PlanForm),
  {
    ssr: false,
  },
);

const STEPS = [
  { n: 1, label: "Your profile", sub: "Who you are" },
  { n: 2, label: "Business info", sub: "Your company" },
  { n: 3, label: "Choose plans", sub: "What we'll manage" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const totalSteps = STEPS.length;

  const nextStep = () => setStep((s) => Math.min(s + 1, totalSteps));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));
  const handleFinish = () => router.push("/dashboard");

  const current = STEPS[step - 1];

  return (
    <div className="onboarding-page">
      {/* Top bar */}
      <header className="ob-top">
        <Link href={"/"} className="flex items-center">
          <Logo type="red" />
        </Link>
        <span className="ob-step-count">
          Step {step} of {totalSteps}
        </span>
      </header>

      <main className="ob-main">
        {/* Header + stepper */}
        <div className="ob-head">
          <span className="ob-eyebrow">Getting set up</span>
          <h1 className="ob-title">
            {current.label}. <span className="accent">{current.sub}.</span>
          </h1>
          <p className="ob-sub">
            A few details so we can configure the right service for you. You can
            change any of this later in Settings.
          </p>
        </div>

        <ol className="ob-steps">
          {STEPS.map((s) => {
            const state =
              s.n < step ? "done" : s.n === step ? "active" : "todo";
            return (
              <li key={s.n} className={`ob-step ${state}`}>
                <span className="ob-step-num">{s.n < step ? "✓" : s.n}</span>
                <span className="ob-step-label">{s.label}</span>
              </li>
            );
          })}
        </ol>

        {/* Step body */}
        <div className="ob-panel">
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

        <p className="ob-foot">
          Need a hand? <Link href="/contact">Talk to us</Link> — we&apos;ll walk
          you through it.
        </p>
      </main>
    </div>
  );
}
