"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import { cn, formatDate } from "@/lib/utils";

type FollowUpStatus =
  | "NEW"
  | "CONTACTED"
  | "DEMO_BOOKED"
  | "CONVERTED"
  | "NOT_INTERESTED";

interface SubmissionDetail {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
  teamSize: string;
  phone?: string;
  industry?: string;
  platform?: string;
  painPoint?: string;
  totalScore: number;
  maxScore: number;
  followUpStatus: FollowUpStatus;
  followUpNotes?: string;
  webhookFired: boolean;
  createdAt: string;
  answers: Array<{
    id: string;
    scoreSnapshot: number;
    question: {
      id: string;
      text: string;
      riskLevel: string;
      track: { id: string; title: string; label: string; color: string };
    };
    option: { id: string; text: string; score: number };
  }>;
  recommendations: Array<{
    id: string;
    scorePct: number;
    label: string;
    track: { id: string; title: string; label: string; color: string };
    plan: { id: string; name: string; price: number } | null;
  }>;
}

const STATUS_CONFIG: Record<
  FollowUpStatus,
  { label: string; className: string }
> = {
  NEW: { label: "New", className: "bg-blue-100 text-blue-700" },
  CONTACTED: { label: "Contacted", className: "bg-amber-100 text-amber-700" },
  DEMO_BOOKED: {
    label: "Demo Booked",
    className: "bg-purple-100 text-purple-700",
  },
  CONVERTED: { label: "Converted", className: "bg-green-100 text-green-700" },
  NOT_INTERESTED: {
    label: "Not Interested",
    className: "bg-slate-100 text-slate-500",
  },
};

function ScoreGauge({ pct }: { pct: number }) {
  const color =
    pct <= 39
      ? "bg-red-500"
      : pct <= 59
        ? "bg-amber-500"
        : pct <= 79
          ? "bg-blue-500"
          : "bg-green-500";
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>0%</span>
        <span className="font-bold text-foreground">{pct}%</span>
        <span>100%</span>
      </div>
      <div className="h-3 bg-muted rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function AuditSubmissionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [submission, setSubmission] = useState<SubmissionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [followUpStatus, setFollowUpStatus] = useState<FollowUpStatus>("NEW");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    api
      .get(`/audit/submissions/${id}`)
      .then((res) => {
        setSubmission(res.data);
        setFollowUpStatus(res.data.followUpStatus);
        setNotes(res.data.followUpNotes ?? "");
      })
      .catch(() => toast.error("Failed to load submission"))
      .finally(() => setLoading(false));
  }, [id]);

  async function saveFollowUp() {
    setSaving(true);
    try {
      await api.patch(`/audit/submissions/${id}/follow-up`, {
        status: followUpStatus,
        notes,
      });
      toast.success("Follow-up updated");
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader text="Loading submission..." />
      </div>
    );
  }
  if (!submission) return null;

  const pct =
    submission.maxScore > 0
      ? Math.round((submission.totalScore / submission.maxScore) * 100)
      : 0;

  // Group answers by track
  const byTrack = new Map<
    string,
    {
      track: SubmissionDetail["answers"][0]["question"]["track"];
      answers: SubmissionDetail["answers"];
    }
  >();
  for (const answer of submission.answers) {
    const t = answer.question.track;
    if (!byTrack.has(t.id)) byTrack.set(t.id, { track: t, answers: [] });
    byTrack.get(t.id)!.answers.push(answer);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={`${submission.name} — ${submission.company}`}
        description={`Audit submitted ${formatDate(submission.createdAt)}`}
        back
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {/* Score */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Overall Score</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ScoreGauge pct={pct} />
              <div className="grid grid-cols-2 gap-2">
                {submission.recommendations.map((r) => (
                  <div key={r.id} className="text-center border rounded-lg p-3">
                    <Badge
                      className={cn(
                        r.track.color,
                        "text-[9px] border-none mb-1",
                      )}
                    >
                      {r.track.title}
                    </Badge>
                    <div className="font-bold text-lg">
                      {Math.round(r.scorePct)}%
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {r.label}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        <div>
          {/* Lead info */}
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Lead Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {[
                { label: "Email", value: submission.email },
                { label: "Role", value: submission.role },
                { label: "Team Size", value: submission.teamSize },
                { label: "Phone", value: submission.phone },
                { label: "Industry", value: submission.industry },
                { label: "Platform", value: submission.platform },
                { label: "Pain Point", value: submission.painPoint },
              ]
                .filter((r) => r.value)
                .map((row) => (
                  <div key={row.label}>
                    <span className="text-muted-foreground text-xs uppercase">
                      {row.label}
                    </span>
                    <p className="font-medium">{row.value}</p>
                  </div>
                ))}
            </CardContent>
          </Card>
        </div>
      </div>
      {/* Recommendations */}
      {submission.recommendations.length > 0 && (
        <Card className="border-2 border-teal-500 overflow-hidden">
          <CardHeader className="border-b">
            <CardTitle>Recommended Services</CardTitle>
          </CardHeader>
          <CardContent className="divide-y p-0">
            {submission.recommendations.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-4 px-5 py-4 flex-wrap"
              >
                <div className="flex items-center gap-3">
                  <div>
                    <p className="font-semibold text-sm">{r.track.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {r.label} · {Math.round(r.scorePct)}%
                    </p>
                  </div>
                </div>
                {r.plan && (
                  <div className="text-right">
                    <p className="font-bold text-sm">{r.plan.name}</p>
                    <p className="text-xs text-muted-foreground">
                      ₦{r.plan.price.toLocaleString()}/mo
                    </p>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Follow-up */}
      <Card>
        <CardHeader className="border-b">
          <CardTitle>Follow-up</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select
              value={followUpStatus}
              onValueChange={(v) => setFollowUpStatus(v as FollowUpStatus)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this lead..."
              rows={4}
            />
          </div>
          <Button onClick={saveFollowUp} disabled={saving}>
            {saving ? <Loader text="Saving..." /> : "Save Follow-up"}
          </Button>
        </CardContent>
      </Card>

      <Separator />

      {/* Answers by track */}
      <div className="space-y-4">
        <h3 className="font-bold text-base">Full Audit Responses</h3>
        {[...byTrack.values()].map(({ track, answers }) => (
          <Card className="pb-0" key={track.id}>
            <CardHeader className="border-b">
              <CardTitle>{track.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-0 divide-y">
              {answers.map((a, i) => (
                <div
                  key={a.id}
                  className={cn(
                    "px-5 pb-4 pt-6 first:pt-0 flex items-start gap-3",
                    i % 2 === 1 && "bg-muted/20",
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {a.question.text}{" "}
                      <span
                        className={cn(
                          "text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0 mt-0.5",
                          a.question.riskLevel === "CRITICAL" &&
                            "bg-red-100 text-red-700",
                          a.question.riskLevel === "HIGH" &&
                            "bg-amber-100 text-amber-700",
                          a.question.riskLevel === "MEDIUM" &&
                            "bg-blue-100 text-blue-700",
                        )}
                      >
                        {a.question.riskLevel}
                      </span>
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {a.option.text}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({a.scoreSnapshot} pts)
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
