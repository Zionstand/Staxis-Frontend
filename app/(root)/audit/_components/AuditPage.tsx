"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader } from "@/components/Loader";
import { ArrowIcon } from "@/components/marketing/ArrowIcon";
import { useAuth } from "@/store/useAuth";
import { env } from "@/lib/env";
import "../audit.css";

// ─── Types ───────────────────────────────────────────────────────────────────
// Scores are gap points: higher means more exposure, less active management.
interface AuditOption { id: string; text: string; helpText?: string | null; score: number; tier: number }
interface AuditQuestion {
  id: string;
  key?: string | null;
  text: string;
  helpText?: string | null;
  riskLevel: string;
  isMultiSelect: boolean;
  options: AuditOption[];
}
interface AuditTrack {
  id: string; label: string; color: string; title: string; subtitle: string;
  maxScore: number; questions: AuditQuestion[];
}
interface FlatQuestion extends AuditQuestion {
  trackId: string; trackLabel: string; trackTitle: string;
}
interface LeadData { name: string; email: string; company?: string; teamSize?: string }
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

// ─── Score bands ─────────────────────────────────────────────────────────────
const BAND_CONFIG = {
  critical: {
    label: "Critical — immediate action required",
    description:
      "Your business has serious technology gaps that need urgent attention. These aren't theoretical risks — they are active exposures.",
    fg: "var(--signal)",
    bg: "rgba(176,30,40,0.08)",
  },
  risk: {
    label: "At risk — significant gaps present",
    description:
      "Your business has meaningful unmanaged risk across one or more areas. A structured approach would materially reduce your exposure within 30 days.",
    fg: "#B87A00",
    bg: "#FBF0D8",
  },
  developing: {
    label: "Developing — foundational gaps remain",
    description:
      "You have some systems in place, but important gaps remain. Targeted action in these areas would significantly improve your resilience.",
    fg: "#1E5FB0",
    bg: "#E4EEF9",
  },
  managed: {
    label: "Managed — continue strengthening",
    description:
      "You have a well-managed technology environment. The remaining gaps are areas for continued strengthening.",
    fg: "#1F7A4A",
    bg: "#E4F3EA",
  },
} as const;

// pct is a gap score: higher means more exposure, so the bands run downwards.
function getBand(pct: number): keyof typeof BAND_CONFIG {
  if (pct >= 70) return "critical";
  if (pct >= 50) return "risk";
  if (pct >= 25) return "developing";
  return "managed";
}
const bandColor = (pct: number) => BAND_CONFIG[getBand(pct)].fg;

export function AuditPage() {
  const router = useRouter();
  const { user, _hasHydrated } = useAuth();

  const [step, setStep] = useState<"intro" | "questions" | "lead" | "results">("intro");
  const [tracks, setTracks] = useState<AuditTrack[]>([]);
  const [flatQuestions, setFlatQuestions] = useState<FlatQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  // questionId -> selected option ids. Multi-select questions hold more than one.
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [pendingOption, setPendingOption] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [leadData, setLeadData] = useState<LeadData | null>(null);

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
            flat.push({ ...q, trackId: track.id, trackLabel: track.label, trackTitle: track.title });
          }
        }
        setFlatQuestions(flat);
      })
      .catch(() => toast.error("Failed to load audit questions"))
      .finally(() => setLoadingQuestions(false));
  }, []);

  const totalQuestions = flatQuestions.length;
  const currentQuestion = flatQuestions[currentIndex];
  const progressPct =
    totalQuestions > 0 ? Math.round((currentIndex / totalQuestions) * 100) : 0;

  // Multi-select questions toggle in place and wait for an explicit Continue.
  function handleToggleOption(questionId: string, optionId: string) {
    setAnswers((prev) => {
      const current = prev[questionId] ?? [];
      return {
        ...prev,
        [questionId]: current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId],
      };
    });
  }

  function handleSelectOption(
    questionId: string,
    optionId: string,
    currentAnswers: Record<string, string[]>,
  ) {
    if (pendingOption) return;
    setPendingOption(optionId);

    const newAnswers = { ...currentAnswers, [questionId]: [optionId] };
    setAnswers(newAnswers);

    setTimeout(() => {
      setPendingOption(null);
      advance(newAnswers);
    }, 380);
  }

  function advance(currentAnswers: Record<string, string[]>) {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else if (_hasHydrated && user) {
      const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
      submitAudit(currentAnswers, { name: name || user.email, email: user.email });
    } else {
      setStep("lead");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleBack() {
    if (step === "questions") {
      if (currentIndex === 0) setStep("intro");
      else setCurrentIndex((prev) => prev - 1);
    } else if (step === "lead") {
      setStep("questions");
      setCurrentIndex(totalQuestions - 1);
    }
  }

  function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!leadName.trim()) return toast.error("Please enter your name");
    if (!leadEmail.trim()) return toast.error("Please enter your email");
    submitAudit(answers, { name: leadName.trim(), email: leadEmail.trim() });
  }

  async function submitAudit(answersToSubmit: Record<string, string[]>, lead: LeadData) {
    setLeadData(lead);
    setSubmitting(true);
    try {
      const payload = {
        name: lead.name,
        email: lead.email,
        answers: Object.entries(answersToSubmit)
          .filter(([, optionIds]) => optionIds.length > 0)
          .map(([questionId, optionIds]) => ({ questionId, optionIds })),
      };

      const res = await fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/audit/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Submission failed");
      const data: SubmitResult = await res.json();
      setResult(data);

      const planIds = data.recommendations.flatMap((r) => (r.plan ? [r.plan.id] : []));
      if (planIds.length > 0) {
        localStorage.setItem("auditRecommendedPlans", JSON.stringify(planIds));
      }

      // Make.com webhook (non-blocking)
      if (env.NEXT_PUBLIC_MAKE_AUDIT_WEBHOOK_URL) {
        const band = getBand(data.scorePct);
        const recommendedTiers = data.recommendations.map((r) => r.label).filter(Boolean).join(", ");
        const recommendedPlans = data.recommendations.map((r) => r.plan?.name).filter(Boolean).join(", ");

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

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (loadingQuestions) {
    return (
      <section className="audit-page">
        <div className="mk-container au-wrap" style={{ display: "flex", justifyContent: "center" }}>
          <Loader text="Loading audit..." />
        </div>
      </section>
    );
  }

  // ─── Intro ─────────────────────────────────────────────────────────────────
  if (step === "intro") {
    return (
      <section className="audit-page">
        <div className="mk-container au-wrap">
          <span className="eyebrow">Free infrastructure audit</span>
          <h1 className="display-lg" style={{ marginTop: 16 }}>
            Find out what&apos;s <span className="italic-hl accent">actually at risk.</span>
          </h1>
          <p className="au-lede">
            Answer {totalQuestions} questions about your business and how your systems
            are run today. You&apos;ll get a scored breakdown across every discipline
            we manage, plus exactly which plan fits — no sales call required.
          </p>

          <div className="au-meta">
            <span className="au-pill"><span className="dot" />{totalQuestions} questions</span>
            <span className="au-pill">~{Math.max(2, Math.round(totalQuestions * 0.25))} minutes</span>
            <span className="au-pill">Instant result</span>
            <span className="au-pill">No obligation</span>
          </div>

          <div className="page-ctas" style={{ marginTop: 36 }}>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                setStep("questions");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              Start the audit
              <ArrowIcon />
            </button>
            <Link href="/#pricing" className="btn btn-ghost">See plans first</Link>
          </div>

          <p className="au-note" style={{ marginTop: 28 }}>
            We only ask for your name and email at the end, so you can be sent your
            results. See our <Link href="/privacy">privacy policy</Link>.
          </p>
        </div>
      </section>
    );
  }

  // ─── Questions ─────────────────────────────────────────────────────────────
  if (step === "questions" && currentQuestion) {
    const selected = answers[currentQuestion.id] ?? [];
    const isMulti = currentQuestion.isMultiSelect;
    return (
      <section className="audit-page">
        <div className="mk-container au-wrap">
          <div className="au-progress-head">
            <span>Question {currentIndex + 1} of {totalQuestions}</span>
            <span>{progressPct}% complete</span>
          </div>
          <div className="au-progress">
            <div className="au-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <span className="au-track">{currentQuestion.trackTitle}</span>
          <h2 className="au-question">{currentQuestion.text}</h2>
          {currentQuestion.helpText && (
            <p className="au-question-help">{currentQuestion.helpText}</p>
          )}
          {isMulti && <p className="au-question-help">Select all that apply.</p>}

          <div className="au-options">
            {currentQuestion.options.map((opt) => {
              const isSelected =
                selected.includes(opt.id) || (!isMulti && pendingOption === opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`au-option${isSelected ? " selected" : ""}`}
                  onClick={() =>
                    isMulti
                      ? handleToggleOption(currentQuestion.id, opt.id)
                      : handleSelectOption(currentQuestion.id, opt.id, answers)
                  }
                >
                  <span className="au-marker">{isSelected ? "✓" : ""}</span>
                  <span>
                    {opt.text}
                    {opt.helpText && <em className="au-option-help">{opt.helpText}</em>}
                  </span>
                </button>
              );
            })}
          </div>

          {isMulti && (
            <button
              className="au-continue"
              type="button"
              disabled={selected.length === 0}
              onClick={() => advance(answers)}
            >
              Continue
            </button>
          )}

          <button className="au-back" type="button" onClick={handleBack}>
            ← {currentIndex === 0 ? "Back to start" : "Previous question"}
          </button>
        </div>
      </section>
    );
  }

  // ─── Lead capture ──────────────────────────────────────────────────────────
  if (step === "lead") {
    return (
      <section className="audit-page">
        <div className="mk-container au-wrap">
          <span className="eyebrow">Last step</span>
          <h1 className="display-md" style={{ marginTop: 14 }}>
            Where should we send <span className="italic-hl">your results?</span>
          </h1>
          <p className="au-lede" style={{ marginBottom: 32 }}>
            Your scored breakdown is ready. Tell us where to send it and we&apos;ll
            show it on the next screen too.
          </p>

          <form className="au-card" onSubmit={handleLeadSubmit}>
            <div className="au-field">
              <label className="au-label" htmlFor="au-name">Your name</label>
              <input
                id="au-name"
                className="au-input"
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                placeholder="Ada Obi"
                autoComplete="name"
              />
            </div>
            <div className="au-field">
              <label className="au-label" htmlFor="au-email">Work email</label>
              <input
                id="au-email"
                className="au-input"
                type="email"
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
              />
            </div>

            <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
              {submitting ? "Scoring your audit…" : "See my results"}
              {!submitting && <ArrowIcon />}
            </button>

            <p className="au-note">
              We&apos;ll only use this to send your audit and follow up once. No list,
              no spam. See our <Link href="/privacy">privacy policy</Link>.
            </p>
          </form>

          <button className="au-back" type="button" onClick={handleBack}>
            ← Back to the last question
          </button>
        </div>
      </section>
    );
  }

  // ─── Results ───────────────────────────────────────────────────────────────
  if (step === "results" && result) {
    const band = BAND_CONFIG[getBand(result.scorePct)];
    const displayName = leadData?.name ?? "";

    return (
      <section className="audit-page">
        <div className="mk-container au-wrap">
          <span className="eyebrow">Your result</span>
          <h1 className="display-md" style={{ marginTop: 14, marginBottom: 28 }}>
            {displayName ? `${displayName.split(" ")[0]}, here's` : "Here's"} where you{" "}
            <span className="italic-hl">stand.</span>
          </h1>

          {/* Score */}
          <div className="au-score">
            <div className="au-score-num">
              {result.scorePct}<span className="pct">%</span>
            </div>
            <div className="au-band" style={{ background: band.bg, color: band.fg }}>
              {band.label}
            </div>
            <p className="au-band-desc">{band.description}</p>
            <p className="au-note" style={{ marginTop: 16 }}>
              Scored {result.totalScore} of {result.maxScore} points across{" "}
              {totalQuestions} questions.
            </p>
          </div>

          {/* Per-track breakdown */}
          <h2 className="display-sm" style={{ marginTop: 48, marginBottom: 8 }}>
            Breakdown by discipline
          </h2>
          <div className="au-card" style={{ padding: "8px 24px" }}>
            {tracks.map((track) => {
              const ts = result.trackScores[track.id];
              if (!ts) return null;
              return (
                <div className="au-track-row" key={track.id}>
                  <div className="au-track-head">
                    <span className="au-track-name">{track.title}</span>
                    <span className="au-track-pct">
                      {ts.pct}% · {ts.earned}/{ts.max}
                    </span>
                  </div>
                  <div className="au-track-bar">
                    <div
                      className="au-track-fill"
                      style={{ width: `${ts.pct}%`, background: bandColor(ts.pct) }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recommendations */}
          {result.recommendations.length > 0 && (
            <>
              <h2 className="display-sm" style={{ marginTop: 48, marginBottom: 8 }}>
                What we&apos;d put in place
              </h2>
              <div className="au-card" style={{ padding: "8px 24px" }}>
                {result.recommendations.map((rec, i) => (
                  <div className="au-rec" key={i}>
                    <div style={{ minWidth: 0 }}>
                      <div className="au-rec-title">{rec.plan?.name ?? rec.track.title}</div>
                      <div className="au-rec-sub">
                        {rec.track.title} · {rec.label} · scored {rec.scorePct}%
                      </div>
                    </div>
                    {rec.plan && (
                      <div className="au-rec-price">
                        ₦{rec.plan.price.toLocaleString()}/mo
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <p className="au-note">
                Every plan includes a signed SLA. See the{" "}
                <Link href="/sla">service level agreement</Link>.
              </p>
            </>
          )}

          {/* CTA */}
          <div className="au-card" style={{ marginTop: 40, background: "var(--ink)", borderColor: "rgba(255,255,255,0.08)" }}>
            <h2 className="display-sm" style={{ color: "var(--bone)" }}>
              Ready to close these gaps?
            </h2>
            <p style={{ color: "var(--text-mute)", fontSize: 15, lineHeight: 1.6, marginTop: 10, marginBottom: 22 }}>
              Create your account and we&apos;ll pre-select the plans from this audit so
              you can get started immediately — or talk to us first.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => router.push("/auth?view=register")}
              >
                Create your account
                <ArrowIcon />
              </button>
              <Link href="/contact" className="btn btn-ghost on-dark">
                Talk to us first
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return null;
}
