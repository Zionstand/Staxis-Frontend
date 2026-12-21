"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ProfileForm } from "./_components/ProfileForm";
import { CompanyForm, type SavedCompany } from "./_components/CompanyForm";
import { useRouter, useSearchParams } from "next/navigation";
import "./onboarding.css";
import { Logo } from "@/components/Logo";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";

const PlanForm = dynamic(
  () => import("./_components/PlanForm").then((m) => m.PlanForm),
  {
    ssr: false,
  },
);

const STEPS = [
  {
    n: 1,
    label: "Your details",
    sub: "Who we'll work with",
    intro: "Two quick questions about you. It takes under a minute.",
  },
  {
    n: 2,
    label: "Your organisation",
    sub: "What we'll look after",
    intro:
      "The basics about your organisation. You can add the rest later in Settings.",
  },
  {
    n: 3,
    label: "Plan and payment",
    sub: "Choose what we manage",
    intro:
      "Pick a plan, see exactly what you'll pay, then pay by card or ask for an invoice.",
  },
];

const clampStep = (n: number) => Math.min(Math.max(n, 1), STEPS.length);

function OnboardingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlStep = Number(searchParams.get("step"));
  const [step, setStepState] = useState(
    Number.isFinite(urlStep) && urlStep > 0 ? clampStep(urlStep) : 1,
  );
  const [company, setCompany] = useState<SavedCompany | null>(null);
  // Resume only when the URL doesn't already say where to be.
  const [resolving, setResolving] = useState(!searchParams.get("step"));
  const totalSteps = STEPS.length;

  // The step lives in the URL, so a refresh or a return from Paystack lands the
  // client back where they were instead of on step 1.
  const setStep = useCallback(
    (n: number) => {
      const next = clampStep(n);
      setStepState(next);
      const params = new URLSearchParams(window.location.search);
      params.set("step", String(next));
      router.replace(`/onboarding?${params.toString()}`, { scroll: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [router],
  );

  // Load what is already saved: it prefills the company form, and someone who
  // already saved their organisation goes straight to the plans.
  useEffect(() => {
    let cancelled = false;
    api
      .get<{ company?: SavedCompany | null }>("/user/me")
      .then(({ data }) => {
        if (cancelled || !data?.company) return;
        setCompany(data.company);
        if (!searchParams.get("step")) setStep(3);
      })
      .catch(() => {
        // Not fatal: the client just starts from step 1.
      })
      .finally(() => {
        if (!cancelled) setResolving(false);
      });
    return () => {
      cancelled = true;
    };
    // Run once on mount; later URL changes come from setStep itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);
  const handleFinish = () => router.push("/dashboard");

  const current = STEPS[step - 1];

  return (
    <div className="onboarding-page">
      {/* Top bar */}
      <header className="ob-top">
        <Logo />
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
          <p className="ob-sub">{current.intro}</p>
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
          {resolving ? (
            <div className="ob-loading">
              <Loader text="Loading your details..." />
            </div>
          ) : (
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
                  <CompanyForm
                    initial={company}
                    onNext={(saved) => {
                      setCompany(saved);
                      nextStep();
                    }}
                    onBack={prevStep}
                  />
                ) : (
                  <PlanForm onFinish={handleFinish} onBack={prevStep} />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <p className="ob-foot">
          Need a hand? <Link href="/contact">Talk to us</Link> and we&apos;ll
          walk you through it.
        </p>
      </main>
    </div>
  );
}

// useSearchParams needs a Suspense boundary for the static build.
export default function OnboardingPage() {
  return (
    <Suspense fallback={null}>
      <OnboardingFlow />
    </Suspense>
  );
}
