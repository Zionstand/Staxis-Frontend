"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { env } from "@/lib/env";
import {
  IconArrowRight,
  IconArrowLeft,
  IconCheck,
  IconAlertTriangle,
  IconShieldCheck,
  IconChartBar,
} from "@tabler/icons-react";
import { Loader } from "@/components/Loader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import * as RPNInput from "react-phone-number-input";
import {
  PhoneInput,
  CountrySelect,
  FlagComponent,
} from "@/components/PhoneNumberInput";
import Link from "next/link";

// ─── Types ─────────────────────────────────────────────────────────────────────

interface AuditOption {
  id: string;
  text: string;
  score: number;
}

interface AuditQuestion {
  id: string;
  text: string;
  riskLevel: "CRITICAL" | "HIGH" | "MEDIUM";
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

// ─── Schema ─────────────────────────────────────────────────────────────────────

const leadSchema = z.object({
  name: z.string().min(1, "Required"),
  email: z.string().email("Valid email required"),
  company: z.string().min(1, "Required"),
  role: z.string().min(1, "Required"),
  teamSize: z.string().min(1, "Required"),
  phone: z.string().optional(),
  industry: z.string().optional(),
  painPoint: z.string().optional(),
  consent: z
    .boolean()
    .refine((v) => v === true, { message: "You must agree to continue" }),
});

type LeadFormValues = z.infer<typeof leadSchema>;

// ─── Constants ─────────────────────────────────────────────────────────────────

const ROLES = [
  "CEO / Managing Director / Founder",
  "COO / Operations Director",
  "Head of IT / Technology Lead",
  "Finance Director / CFO",
  "HR / Admin Manager",
  "Department Head / Manager",
  "Other Senior Leader",
];

const TEAM_SIZES = ["1–5", "6–20", "21–50", "51–100", "100+"];

const INDUSTRIES = [
  "Professional Services (Law, Accounting, Consulting)",
  "Financial Services / Fintech",
  "Healthcare / Medical",
  "Technology / Digital",
  "Government / Public Sector",
  "NGO / Development",
  "Real Estate / Construction",
  "Retail / E-commerce",
  "Manufacturing / FMCG",
  "Media / Marketing / Creative",
  "Education",
  "Other",
];

const PAIN_POINTS = [
  {
    value: "security",
    label: "Security — worried about breaches or data loss",
  },
  {
    value: "downtime",
    label: "Downtime — systems go down and we find out late",
  },
  { value: "it_support", label: "IT Support — no reliable person to call" },
  { value: "data", label: "Data — we have data but don't use it" },
  { value: "automation", label: "Efficiency — too much manual work" },
  { value: "compliance", label: "Compliance — regulatory requirements" },
  { value: "website", label: "Website — poor performance or no management" },
  { value: "all", label: "All of the above" },
  { value: "none", label: "Not sure — taking this audit to find out" },
];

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

// ─── Sub-components ─────────────────────────────────────────────────────────────

function RiskBadge({ level }: { level: "CRITICAL" | "HIGH" | "MEDIUM" }) {
  return (
    <span
      className={cn(
        "text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded",
        level === "CRITICAL" && "bg-red-100 text-red-700",
        level === "HIGH" && "bg-amber-100 text-amber-700",
        level === "MEDIUM" && "bg-blue-100 text-blue-700",
      )}
    >
      {level}
    </span>
  );
}

const fieldLabelClass =
  "text-xs font-semibold uppercase tracking-wide text-muted-foreground";

// ─── Main Component ─────────────────────────────────────────────────────────────

export function AuditPage() {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "questions" | "results">("form");
  const [tracks, setTracks] = useState<AuditTrack[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [leadData, setLeadData] = useState<LeadFormValues | null>(null);

  const leadForm = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: "",
      email: "",
      company: "",
      role: "",
      teamSize: "",
      phone: "",
      industry: "",
      painPoint: "",
      consent: false,
    },
  });

  // Answers: questionId → optionId
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const totalQuestions = tracks.reduce((s, t) => s + t.questions.length, 0);
  const answeredCount = Object.keys(answers).length;
  const progressPct =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  useEffect(() => {
    fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/audit/questions/public`)
      .then((r) => r.json())
      .then((data) => setTracks(data))
      .catch(() => toast.error("Failed to load audit questions"))
      .finally(() => setLoadingQuestions(false));
  }, []);

  // ── Step 1: Validate & proceed ──────────────────────────────────────────────

  function handleStartAudit(values: LeadFormValues) {
    setLeadData(values);
    setStep("questions");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ── Step 2: Submit answers ──────────────────────────────────────────────────

  async function handleSubmit() {
    if (!leadData) return;
    if (answeredCount < totalQuestions) {
      toast.error(`Please answer all ${totalQuestions} questions first`);
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: leadData.name,
        email: leadData.email,
        company: leadData.company,
        role: leadData.role,
        teamSize: leadData.teamSize,
        phone: leadData.phone || undefined,
        industry: leadData.industry || undefined,
        painPoint: leadData.painPoint || undefined,
        answers: Object.entries(answers).map(([questionId, optionId]) => ({
          questionId,
          optionId,
        })),
      };
      const res = await fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/audit/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Submission failed");
      const data: SubmitResult = await res.json();
      setResult(data);

      // Store recommended plan IDs in localStorage for onboarding pre-fill
      const planIds = data.recommendations.flatMap((r) =>
        r.plan ? [r.plan.id] : [],
      );
      if (planIds.length > 0) {
        localStorage.setItem("auditRecommendedPlans", JSON.stringify(planIds));
      }

      // ── Fire Make.com Scenario 1 webhook (non-blocking) ───────────────────
      // Sends lead + audit data to Make.com which:
      //   1. Creates a row in the Lead Pipeline Google Sheet
      //   2. Sends Email 1 (immediate audit delivery)
      //   3. Sends internal WhatsApp notification to the account manager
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
            // ── Contact Information (matches Make.com scenario field names) ──
            name: leadData.name,
            biz: leadData.company,
            role: leadData.role,
            email: leadData.email,
            phone: leadData.phone ?? "",
            size: leadData.teamSize,
            platform: "",             // not collected in this form
            sector: leadData.industry ?? "",
            pain: leadData.painPoint ?? "",
            score: data.totalScore,
            // ── Extended fields (for WhatsApp template + pipeline) ──
            scorePct: data.scorePct,
            qualTier: band,           // "critical" | "risk" | "developing" | "managed"
            source: "Audit Tool",
            status: "New",
            tierInterest: recommendedTiers,
            recommendedPlans,
            submissionId: data.submissionId,
            submittedAt: new Date().toISOString(),
            auditUrl: `${env.NEXT_PUBLIC_FRONTEND_URL}/audit`,
          }),
        }).catch(() => {
          // Webhook failure must never surface to the user
        });
      }

      setStep("results");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // ── Step 3: Get started CTA ─────────────────────────────────────────────────

  function handleGetStarted() {
    router.push("/auth?tab=register");
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  if (loadingQuestions) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader text="Loading audit..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ── Hero ── */}
      {step === "form" && (
        <section className="relative w-full flex items-center overflow-hidden bg-[#0d0203] py-20">
          {/* Primary glow blob */}
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full z-[1]" />

          <div className="container relative z-10 mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* LEFT: Text */}
              <div className="space-y-8">
                <div>
                  <Badge
                    variant="outline"
                    className="bg-primary/10 text-white border-primary/30 px-4 py-1 rounded-full backdrop-blur-sm mb-3"
                  >
                    <span className="relative flex h-2 w-2 mr-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                    </span>
                    Free Business Systems Audit
                  </Badge>

                  <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6">
                    Is your business
                    <br />
                    <span className="text-white drop-shadow-[0_0_24px_rgba(var(--primary)/0.6)]">
                      technology actually{" "}
                      <span className="text-primary">managed?</span>
                    </span>
                  </h1>

                  <p className="max-w-lg text-white/70 text-lg leading-relaxed">
                    Answer a few questions and we'll tell you exactly which
                    services your business needs and why.
                  </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-6 pt-8 border-t border-primary/20">
                  <div className="flex items-center gap-3">
                    <IconChartBar className="h-5 w-5 text-primary shrink-0" />
                    <div>
                      <div className="text-white font-bold text-sm">
                        {totalQuestions}
                      </div>
                      <div className="text-white/50 text-xs">Questions</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <IconShieldCheck className="h-5 w-5 text-primary shrink-0" />
                    <div>
                      <div className="text-white font-bold text-sm">
                        {tracks.length}
                      </div>
                      <div className="text-white/50 text-xs">Service Areas</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <IconCheck className="h-5 w-5 text-primary shrink-0" />
                    <div>
                      <div className="text-white font-bold text-sm">100%</div>
                      <div className="text-white/50 text-xs">Free</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: Image */}
              <div className="relative group lg:h-[520px] hidden lg:flex items-center justify-center">
                <div className="relative z-10 w-full lg:h-full overflow-hidden rounded-2xl border border-primary/20 shadow-2xl">
                  <img
                    src="/assets/images/hero-bg.png"
                    alt="Business Technology Audit"
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700"
                  />
                  {/* Fade overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d0203] via-transparent to-transparent opacity-70" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0d0203] via-transparent to-transparent opacity-40" />

                  {/* Floating progress card */}
                  <div className="absolute bottom-5 left-5 right-5 bg-[#0d0203]/80 backdrop-blur-sm border border-primary/20 rounded-xl p-4">
                    <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">
                      Audit complete
                    </p>
                    <p className="text-white font-semibold text-sm">
                      Get your personalized service recommendations
                    </p>
                    <div className="mt-2.5 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full w-[72%] transition-all" />
                    </div>
                  </div>
                </div>

                {/* Decorative corner frames */}
                <div className="absolute -top-4 -right-4 w-24 h-24 border-t-2 border-r-2 border-primary/30 rounded-tr-3xl" />
                <div className="absolute -bottom-4 -left-4 w-24 h-24 border-b-2 border-l-2 border-primary/30 rounded-bl-3xl" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Progress bar (questions step) ── */}
      {step === "questions" && (
        <div className="sticky top-21 z-50 bg-[#0D0F1A] border-b border-white/10 px-4 py-3">
          <div className="mx-auto flex items-center gap-3">
            <span className="text-xs text-white/50 font-semibold whitespace-nowrap">
              {answeredCount} of {totalQuestions} answered
            </span>
            <Progress
              value={progressPct}
              className="flex-1 h-1.5 bg-white/10"
            />
            <span className="text-xs text-primary font-bold min-w-[32px] text-right">
              {progressPct}%
            </span>
          </div>
        </div>
      )}

      <div className="mx-auto container py-10 space-y-6">
        {/* ════════════════════════════════════════════════ */}
        {/* STEP 1 — LEAD FORM                               */}
        {/* ════════════════════════════════════════════════ */}
        {step === "form" && (
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Tell us about your business</CardTitle>
              <CardDescription>
                We use this to personalize your results. Your information is
                handled under our Privacy Policy and NDPR compliance framework.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...leadForm}>
                <form
                  onSubmit={leadForm.handleSubmit(handleStartAudit)}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <FormField
                      control={leadForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={fieldLabelClass}>
                            Full Name *
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="Your full name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Business Name */}
                    <FormField
                      control={leadForm.control}
                      name="company"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={fieldLabelClass}>
                            Business Name *
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="Your company name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Business Email */}
                    <FormField
                      control={leadForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={fieldLabelClass}>
                            Business Email *
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="yourname@company.com"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Phone */}
                    <FormField
                      control={leadForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={fieldLabelClass}>
                            WhatsApp / Phone
                          </FormLabel>
                          <FormControl>
                            <RPNInput.default
                              className="flex"
                              international
                              defaultCountry="NG"
                              flagComponent={FlagComponent}
                              countrySelectComponent={CountrySelect}
                              inputComponent={PhoneInput}
                              value={field.value}
                              onChange={field.onChange}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Role */}
                    <FormField
                      control={leadForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={fieldLabelClass}>
                            Your Role *
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select your role" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {ROLES.map((r) => (
                                <SelectItem key={r} value={r}>
                                  {r}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Team Size */}
                    <FormField
                      control={leadForm.control}
                      name="teamSize"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={fieldLabelClass}>
                            Team Size *
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select team size" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {TEAM_SIZES.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Industry */}
                    <FormField
                      control={leadForm.control}
                      name="industry"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={fieldLabelClass}>
                            Industry / Sector
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select sector" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {INDUSTRIES.map((i) => (
                                <SelectItem key={i} value={i}>
                                  {i}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Pain Point */}
                    <FormField
                      control={leadForm.control}
                      name="painPoint"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={fieldLabelClass}>
                            Biggest Challenge Right Now
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select your biggest challenge" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {PAIN_POINTS.map((p) => (
                                <SelectItem key={p.value} value={p.value}>
                                  {p.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={leadForm.control}
                    name="consent"
                    render={({ field }) => (
                      <FormItem className="flex items-start gap-3 py-1 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="mt-0.5"
                          />
                        </FormControl>
                        <div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            I agree to ZDT contacting me about my audit results
                            and STAXIS services. My data is handled under the{" "}
                            <Link
                              href="/privacy"
                              className="text-primary font-bold hover:underline"
                            >
                              Privacy Policy
                            </Link>{" "}
                            and NDPR. I can opt out at any time.
                          </p>
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full">
                    Start My Free Audit
                  </Button>

                  <div className="pt-4 border-t flex flex-wrap gap-4 justify-center">
                    {[
                      "100% free",
                      "NDPR compliant",
                      "Results emailed to you",
                    ].map((t) => (
                      <span
                        key={t}
                        className="text-xs text-muted-foreground flex items-center gap-1"
                      >
                        <IconCheck className="size-3 text-primary" /> {t}
                      </span>
                    ))}
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        )}

        {/* ════════════════════════════════════════════════ */}
        {/* STEP 2 — QUESTIONS                               */}
        {/* ════════════════════════════════════════════════ */}
        {step === "questions" && (
          <>
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg text-sm text-muted-foreground">
              <strong className="text-primary">How to answer:</strong> Select
              the option that best describes your business <em>today</em>, not
              what you plan to do.
            </div>

            {tracks.map((track) => (
              <div
                key={track.id}
                className="bg-card border border-primary/20 rounded-xl overflow-hidden shadow-sm"
              >
                {/* Track header */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-primary/20 bg-primary/5">
                  <div className="w-1 self-stretch rounded-full bg-primary shrink-0" />
                  <div>
                    <h3 className="font-bold text-sm">{track.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {track.subtitle}
                    </p>
                  </div>
                  <div className="ml-auto text-right shrink-0">
                    <div className="text-sm font-bold text-primary">
                      {track.questions.filter((q) => answers[q.id]).length}
                      <span className="text-muted-foreground font-normal">
                        /{track.questions.length}
                      </span>
                    </div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wide">
                      answered
                    </div>
                  </div>
                </div>

                {/* Questions */}
                <div className="divide-y">
                  {track.questions.map((question, qi) => (
                    <div
                      key={question.id}
                      className={cn("px-5 py-4", qi % 2 === 1 && "bg-muted/20")}
                    >
                      <div className="flex items-start gap-2 mb-3">
                        <p className="text-sm text-foreground leading-relaxed flex-1">
                          {question.text}{" "}
                          <RiskBadge level={question.riskLevel} />
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {question.options.map((option) => {
                          const selected = answers[question.id] === option.id;
                          return (
                            <button
                              key={option.id}
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [question.id]: option.id,
                                }))
                              }
                              className={cn(
                                "px-3 py-1.5 cursor-pointer rounded-full capitalize text-xs font-medium border transition-all",
                                selected
                                  ? "bg-primary text-white border-primary"
                                  : "bg-background border-input text-muted-foreground hover:border-primary hover:text-primary",
                              )}
                            >
                              {option.text}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setStep("form");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={answeredCount < totalQuestions || submitting}
              >
                {submitting ? (
                  <Loader text="Calculating..." />
                ) : answeredCount < totalQuestions ? (
                  `${totalQuestions - answeredCount} remaining`
                ) : (
                  <>View My Results</>
                )}
              </Button>
            </div>
          </>
        )}

        {/* ════════════════════════════════════════════════ */}
        {/* STEP 3 — RESULTS                                 */}
        {/* ════════════════════════════════════════════════ */}
        {step === "results" &&
          result &&
          leadData &&
          (() => {
            const band = getBand(result.scorePct);
            const bandCfg = BAND_CONFIG[band];
            const BandIcon = bandCfg.icon;

            return (
              <>
                {/* Score hero */}
                <div className="bg-[#0D0F1A] rounded-xl p-8 text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_500px_300px_at_50%_50%,rgba(13,115,119,0.18),transparent)]" />
                  <div className="relative">
                    <p className="text-xs font-bold uppercase text-white/40 mb-3">
                      {leadData.company} — Audit Results
                    </p>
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

                {/* Track scores */}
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

                {/* Recommendations */}
                {result.recommendations.length > 0 && (
                  <div className="bg-card border-2 border-primary rounded-xl overflow-hidden">
                    <div className="bg-primary px-5 py-4">
                      <h2 className="text-primary-foreground font-bold text-lg">
                        Recommended Services for {leadData.company}
                      </h2>
                      <p className="text-primary-foreground/70 text-sm mt-1">
                        Based on your audit responses and team size (
                        {leadData.teamSize})
                      </p>
                    </div>
                    <div className="divide-y">
                      {result.recommendations.map((rec, i) => (
                        <div
                          key={i}
                          className="px-5 py-4 flex items-center justify-between gap-4 flex-wrap"
                        >
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="font-semibold text-sm">
                                {rec.track.title}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {rec.label} · Score: {rec.scorePct}%
                              </p>
                            </div>
                          </div>
                          {rec.plan && (
                            <div className="text-right">
                              <p className="font-bold text-sm">
                                {rec.plan.name}
                              </p>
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
                        All plans include a signed SLA · 30-day satisfaction
                        guarantee · NDPR-compliant DPA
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
                      Create your account and we'll pre-fill the recommended
                      plans from your audit so you can get started immediately.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2 justify-center">
                      <Button onClick={handleGetStarted}>Get Started</Button>
                      <Button variant={"secondary"} asChild>
                        <a
                          href={`mailto:staxis@zionstand.com?subject=STAXIS Demo Request — ${leadData.company}`}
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
              </>
            );
          })()}
      </div>
    </div>
  );
}
