"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { env } from "@/lib/env";
import { Loader } from "@/components/Loader";
import { useAuth } from "@/store/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ClipboardCheck, ArrowLeft } from "lucide-react";
import {
  IconAlertTriangle,
  IconShieldCheck,
  IconChartBar,
} from "@tabler/icons-react";
import Link from "next/link";

// ─── Types ──────────────────────────────────────────────────────────────────

interface AuditOption {
  id: string;
  text: string;
  score: number;
}

interface AuditQuestion {
  id: string;
  text: string;
  riskLevel: string;
  options: AuditOption[];
}

interface AuditTrack {
  id: string;
  label: string;
  color: string;
  title: string;
  subtitle: string;
  maxScore: number;
  questions: AuditQuestion[];
}

interface FlatQuestion extends AuditQuestion {
  trackId: string;
  trackLabel: string;
  trackTitle: string;
}

interface LeadData {
  name: string;
  email: string;
  company?: string;
  teamSize?: string;
}

interface SubmitResult {
  submissionId: string;
  totalScore: number;
  maxScore: number;
  scorePct: number;
  trackScores: Record<string, { earned: number; max: number; pct: number }>;
  recommendations: Array<{
    track: { id: string; title: string; label: string; color: string };
    plan: { id: string; name: string; price: number } | null;
    scorePct: number;
    label: string;
  }>;
}

// ─── Band config ─────────────────────────────────────────────────────────────

const BAND_CONFIG = {
  critical: {
    label: "Critical — Immediate Action Required",
    description:
      "Your business has serious technology gaps that need urgent attention. These aren't theoretical risks — they are active exposures.",
    color: "text-red-600",
    bg: "bg-red-50 border-red-200",
    icon: IconAlertTriangle,
  },
  risk: {
    label: "At Risk — Significant Gaps Present",
    description:
      "Your business has meaningful unmanaged risk across one or more areas. A structured approach would materially reduce your exposure within 30 days.",
    color: "text-amber-600",
    bg: "bg-amber-50 border-amber-200",
    icon: IconAlertTriangle,
  },
  developing: {
    label: "Developing — Foundational Gaps Remain",
    description:
      "You have some systems in place, but important gaps remain. Targeted action in these areas would significantly improve your resilience.",
    color: "text-blue-600",
    bg: "bg-blue-50 border-blue-200",
    icon: IconChartBar,
  },
  managed: {
    label: "Managed — Continue Strengthening",
    description:
      "You have a well-managed technology environment. The remaining gaps are areas for continued strengthening.",
    color: "text-green-600",
    bg: "bg-green-50 border-green-200",
    icon: IconShieldCheck,
  },
};

function getBand(pct: number) {
  if (pct <= 39) return "critical";
  if (pct <= 59) return "risk";
  if (pct <= 79) return "developing";
  return "managed";
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function AuditPage() {
  const router = useRouter();
  const { user, _hasHydrated } = useAuth();

  const [step, setStep] = useState<"intro" | "questions" | "lead" | "results">(
    "intro",
  );
  const [tracks, setTracks] = useState<AuditTrack[]>([]);
  const [flatQuestions, setFlatQuestions] = useState<FlatQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [pendingOption, setPendingOption] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [leadData, setLeadData] = useState<LeadData | null>(null);

  // Lead form fields (only used when not logged in)
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");

  useEffect(() => {
    fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/audit/questions/public`)
      .then((r) => r.json())
      .then((data: AuditTrack[]) => {
        setTracks(data);
        const flat: FlatQuestion[] = [];
        for (const track of data) {
          for (const q of track.questions) {
            flat.push({
              ...q,
              trackId: track.id,
              trackLabel: track.label,
              trackTitle: track.title,
            });
          }
        }
        setFlatQuestions(flat);
      })
      .catch(() => toast.error("Failed to load audit questions"))
      .finally(() => setLoadingQuestions(false));
  }, []);

  const totalQuestions = flatQuestions.length;
  const currentQuestion = flatQuestions[currentIndex];
  // Progress shows how many are done (0% at Q1, 100% when all answered)
  const progressPct =
    totalQuestions > 0 ? Math.round((currentIndex / totalQuestions) * 100) : 0;

  function handleSelectOption(
    questionId: string,
    optionId: string,
    currentAnswers: Record<string, string>,
  ) {
    if (pendingOption) return; // prevent double-tap during advance animation
    setPendingOption(optionId);

    const newAnswers = { ...currentAnswers, [questionId]: optionId };
    setAnswers(newAnswers);

    setTimeout(() => {
      setPendingOption(null);
      if (currentIndex < totalQuestions - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        // Last question answered
        if (_hasHydrated && user) {
          // Logged in — skip lead capture, submit immediately
          const name = [user.firstName, user.lastName]
            .filter(Boolean)
            .join(" ");
          submitAudit(newAnswers, {
            name: name || user.email,
            email: user.email,
          });
        } else {
          setStep("lead");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    }, 380);
  }

  function handleBack() {
    if (step === "questions") {
      if (currentIndex === 0) {
        setStep("intro");
      } else {
        setCurrentIndex((prev) => prev - 1);
      }
    } else if (step === "lead") {
      setStep("questions");
      setCurrentIndex(totalQuestions - 1);
    }
  }

  function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!leadName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!leadEmail.trim()) {
      toast.error("Please enter your email");
      return;
    }
    submitAudit(answers, { name: leadName.trim(), email: leadEmail.trim() });
  }

  async function submitAudit(
    answersToSubmit: Record<string, string>,
    lead: LeadData,
  ) {
    setLeadData(lead);
    setSubmitting(true);
    try {
      const payload = {
        name: lead.name,
        email: lead.email,
        answers: Object.entries(answersToSubmit).map(
          ([questionId, optionId]) => ({ questionId, optionId }),
        ),
      };

      const res = await fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/audit/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Submission failed");
      const data: SubmitResult = await res.json();
      setResult(data);

      // Store recommended plan IDs for onboarding pre-fill
      const planIds = data.recommendations.flatMap((r) =>
        r.plan ? [r.plan.id] : [],
      );
      if (planIds.length > 0) {
        localStorage.setItem("auditRecommendedPlans", JSON.stringify(planIds));
      }

      // Fire Make.com webhook (non-blocking)
      if (env.NEXT_PUBLIC_MAKE_AUDIT_WEBHOOK_URL) {
        const band = getBand(data.scorePct);
        const recommendedTiers = data.recommendations
          .map((r) => r.label)
          .filter(Boolean)
          .join(", ");
        const recommendedPlans = data.recommendations
          .map((r) => r.plan?.name)
          .filter(Boolean)
          .join(", ");

        fetch(env.NEXT_PUBLIC_MAKE_AUDIT_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: lead.name,
            email: lead.email,
            score: data.totalScore,
            scorePct: data.scorePct,
            qualTier: band,
            source: "Audit Tool",
            status: "New",
            tierInterest: recommendedTiers,
            recommendedPlans,
            submissionId: data.submissionId,
            submittedAt: new Date().toISOString(),
            auditUrl: `${env.NEXT_PUBLIC_FRONTEND_URL}/audit`,
          }),
        }).catch(() => {});
      }

      setStep("results");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // ─── Loading ────────────────────────────────────────────────────────────────

  if (loadingQuestions) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader text="Loading audit..." />
      </div>
    );
  }

  // ─── INTRO ──────────────────────────────────────────────────────────────────

  if (step === "intro") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white px-6">
        <div className="text-center max-w-lg mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-rose-50 mb-6">
            <ClipboardCheck className="size-7 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Free STAXIS Digital Audit
          </h1>
          <p className="text-slate-500 text-base leading-relaxed mb-8">
            Answer {totalQuestions} questions about your business and current
            digital setup. We will recommend the exact STAXIS plan or bundle
            that fits your needs — and explain why.
          </p>
          <div className="flex items-center justify-center gap-3 text-sm text-slate-400 mb-10 flex-wrap">
            <span>{totalQuestions} questions</span>
            <span className="text-slate-200">·</span>
            <span>Under 3 minutes</span>
            <span className="text-slate-200">·</span>
            <span>No sign-up required</span>
          </div>
          <Button
            size="lg"
            className="px-10"
            onClick={() => {
              setCurrentIndex(0);
              setStep("questions");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Start Free Audit
          </Button>
        </div>
      </div>
    );
  }

  // ─── QUESTIONS ───────────────────────────────────────────────────────────────

  if (step === "questions" && currentQuestion) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        {/* Thin progress bar at very top */}
        <div className="w-full h-0.5 bg-slate-100">
          <div
            className="h-full bg-primary transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full px-6 py-14">
          {/* Category badge */}
          <span className="inline-flex items-center rounded-full bg-rose-50 text-primary text-[11px] font-bold uppercase tracking-widest px-3 py-1 w-fit mb-8">
            {currentQuestion.trackTitle}
          </span>

          {/* Question text */}
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug mb-10">
            {currentQuestion.text}
          </h2>

          {/* Options */}
          <div className="space-y-1.5">
            {currentQuestion.options.map((option) => {
              const isPending = pendingOption === option.id;
              const isSelected =
                isPending || answers[currentQuestion.id] === option.id;

              return (
                <button
                  key={option.id}
                  onClick={() =>
                    handleSelectOption(currentQuestion.id, option.id, answers)
                  }
                  disabled={!!pendingOption}
                  className={cn(
                    "w-full text-left px-5 py-4 rounded-xl border transition-all duration-200 cursor-pointer",
                    isPending
                      ? "bg-rose-50 border-rose-300 scale-[0.99]"
                      : isSelected
                        ? "bg-rose-50 border-rose-200"
                        : "border-slate-200 hover:bg-slate-50 hover:border-slate-300",
                  )}
                >
                  <span
                    className={cn(
                      "font-medium text-sm leading-snug",
                      isSelected ? "text-primary" : "text-slate-700",
                    )}
                  >
                    {option.text}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Footer nav */}
          <div className="flex items-center justify-between mt-auto pt-16">
            <button
              onClick={handleBack}
              className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 transition-colors"
            >
              <ArrowLeft className="size-4" />
              Back
            </button>
            <span className="text-sm text-slate-400">
              Question{" "}
              <span className="font-semibold text-slate-700">
                {currentIndex + 1}
              </span>{" "}
              of {totalQuestions}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ─── LEAD CAPTURE ────────────────────────────────────────────────────────────

  if (step === "lead") {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-6">
        <div className="max-w-sm w-full mx-auto">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-rose-50 mb-6">
            <ClipboardCheck className="size-5 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Almost there
          </h2>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Enter your details to receive your personalised audit results.
          </p>

          <form onSubmit={handleLeadSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Full name
              </label>
              <Input
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder="Ada Okonkwo"
                autoFocus
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Email address
              </label>
              <Input
                type="email"
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                placeholder="ada@company.com"
                required
              />
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              By continuing you agree to our{" "}
              <Link href="/privacy" className="underline hover:text-slate-600">
                Privacy Policy
              </Link>
              . We&apos;ll email your results and may follow up — you can opt
              out any time.
            </p>
            <Button
              type="submit"
              disabled={submitting}
              className="w-full"
              size="lg"
            >
              {submitting ? (
                <Loader text="Generating results…" />
              ) : (
                "Get My Results →"
              )}
            </Button>
          </form>

          <button
            onClick={handleBack}
            className="mt-6 flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to questions
          </button>
        </div>
      </div>
    );
  }

  // ─── RESULTS ─────────────────────────────────────────────────────────────────

  if (step === "results" && result && leadData) {
    const band = getBand(result.scorePct);
    const bandCfg = BAND_CONFIG[band];
    const BandIcon = bandCfg.icon;
    const displayName = leadData.company || leadData.name;

    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto container py-10 space-y-6">
          {/* Score hero */}
          <div className="bg-[#0D0F1A] rounded-xl p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_500px_300px_at_50%_50%,rgba(13,115,119,0.18),transparent)]" />
            <div className="relative">
              {displayName && (
                <p className="text-xs font-bold uppercase text-white/40 mb-3">
                  {displayName} — Audit Results
                </p>
              )}
              <div className="text-7xl font-bold text-white mb-3">
                {result.scorePct}
                <span className="text-3xl text-white/40">%</span>
              </div>
              <div
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold border mb-4",
                  bandCfg.bg,
                  bandCfg.color,
                )}
              >
                <BandIcon className="size-4" />
                {bandCfg.label}
              </div>
              <p className="text-[#8AAFC8] text-base max-w-lg mx-auto leading-relaxed">
                {bandCfg.description}
              </p>
            </div>
          </div>

          {/* Per-track score cards */}
          {tracks.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {tracks.map((track) => {
                const ts = result.trackScores[track.id];
                if (!ts) return null;
                return (
                  <Card key={track.id} className="border-primary/20">
                    <CardContent className="text-center">
                      <Badge
                        className={cn(
                          track.color,
                          "text-[9px] border-none mb-2",
                        )}
                      >
                        {track.title}
                      </Badge>
                      <div className="text-2xl font-bold">{ts.pct}%</div>
                      <div className="text-xs text-muted-foreground">
                        {ts.earned}/{ts.max} pts
                      </div>
                      <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${ts.pct}%` }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations.length > 0 && (
            <div className="bg-card border-2 border-primary rounded-xl overflow-hidden">
              <div className="bg-primary px-5 py-4">
                <h2 className="text-primary-foreground font-bold text-lg">
                  Recommended Services
                  {displayName ? ` for ${displayName}` : ""}
                </h2>
                {leadData.teamSize && (
                  <p className="text-primary-foreground/70 text-sm mt-1">
                    Based on your audit responses and team size (
                    {leadData.teamSize})
                  </p>
                )}
              </div>
              <div className="divide-y">
                {result.recommendations.map((rec, i) => (
                  <div
                    key={i}
                    className="px-5 py-4 flex items-center justify-between gap-4 flex-wrap"
                  >
                    <div>
                      <p className="font-semibold text-sm">{rec.track.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {rec.label} · Score: {rec.scorePct}%
                      </p>
                    </div>
                    {rec.plan && (
                      <div className="text-right">
                        <p className="font-bold text-sm">{rec.plan.name}</p>
                        <p className="text-xs text-muted-foreground">
                          ₦{rec.plan.price.toLocaleString()}/mo
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="px-5 py-3 bg-muted/30 border-t">
                <p className="text-xs text-muted-foreground">
                  All plans include a signed SLA · 30-day satisfaction guarantee
                  · NDPR-compliant DPA
                </p>
              </div>
            </div>
          )}

          {/* CTA */}
          <div className="bg-[#0D0F1A] rounded-xl p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_400px_300px_at_50%_50%,rgba(13,115,119,0.2),transparent)]" />
            <div className="relative">
              <h2 className="text-2xl font-bold text-white mb-3">
                Ready to fix these gaps?
              </h2>
              <p className="text-[#7A9CB8] text-base mb-6 max-w-md mx-auto leading-relaxed">
                Create your account and we&apos;ll pre-fill the recommended
                plans from your audit so you can get started immediately.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <Button onClick={() => router.push("/auth?tab=register")}>
                  Get Started
                </Button>
                <Button variant="secondary" asChild>
                  <a
                    href={`mailto:staxis@zionstand.com?subject=STAXIS Demo Request${displayName ? ` — ${displayName}` : ""}`}
                  >
                    Book a Free Demo
                  </a>
                </Button>
              </div>
              <p className="text-white/30 text-xs mt-4">
                staxis@zionstand.com · NDPR Compliant
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
