"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import { PageHeader } from "@/components/PageHeader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  IconSearch,
  IconEye,
  IconListDetails,
  IconDownload,
  IconChartDots,
} from "@tabler/icons-react";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type FollowUpStatus =
  | "NEW"
  | "CONTACTED"
  | "DEMO_BOOKED"
  | "CONVERTED"
  | "NOT_INTERESTED";

interface Recommendation {
  track: { id: string; title: string; label: string; color: string };
  plan: { id: string; name: string } | null;
  scorePct: number;
  label: string;
}

interface Submission {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
  teamSize: string;
  totalScore: number;
  maxScore: number;
  followUpStatus: FollowUpStatus;
  recommendations: Recommendation[];
  createdAt: string;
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

function ScoreBadge({ pct }: { pct: number }) {
  const color =
    pct <= 39
      ? "bg-red-100 text-red-700"
      : pct <= 59
        ? "bg-amber-100 text-amber-700"
        : pct <= 79
          ? "bg-blue-100 text-blue-700"
          : "bg-green-100 text-green-700";
  return (
    <span className={cn("text-xs font-bold px-2 py-0.5 rounded", color)}>
      {pct}%
    </span>
  );
}

export default function AuditSubmissionsPage() {
  useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const router = useRouter();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FollowUpStatus | "ALL">(
    "ALL",
  );
  const [exportingCsv, setExportingCsv] = useState(false);

  async function handleExportCsv() {
    setExportingCsv(true);
    try {
      const res = await api.get("/audit/submissions/export", {
        responseType: "blob",
      });
      const url = URL.createObjectURL(
        new Blob([res.data], { type: "text/csv" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `audit-submissions-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to export CSV");
    } finally {
      setExportingCsv(false);
    }
  }

  const fetchSubmissions = useCallback(
    (q = "", status: FollowUpStatus | "ALL" = "ALL") => {
      setLoading(true);
      const params: Record<string, string> = {};
      if (q) params.search = q;
      if (status !== "ALL") params.status = status;
      api
        .get("/audit/submissions", { params })
        .then((res) => setSubmissions(res.data))
        .catch(() => toast.error("Failed to load audit submissions"))
        .finally(() => setLoading(false));
    },
    [],
  );

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchSubmissions(search, statusFilter);
  }

  const scorePct = (s: Submission) =>
    s.maxScore > 0 ? Math.round((s.totalScore / s.maxScore) * 100) : 0;

  // Stats
  const total = submissions.length;
  const newCount = submissions.filter((s) => s.followUpStatus === "NEW").length;
  const converted = submissions.filter(
    (s) => s.followUpStatus === "CONVERTED",
  ).length;
  const avgScore =
    total > 0
      ? Math.round(submissions.reduce((s, sub) => s + scorePct(sub), 0) / total)
      : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-2">
        <PageHeader
          title="Audit Submissions"
          description="Business audit leads and follow-up tracking"
          back
        />
        <div className="flex gap-2 flex-wrap w-full lg:w-auto">
          <Button
            variant="outline"
            className="flex-1 lg:flex-none"
            onClick={handleExportCsv}
            disabled={exportingCsv}
          >
            <IconDownload className="size-4" />
            {exportingCsv ? "Exporting..." : "Export CSV"}
          </Button>
          <Button
            variant="outline"
            className="flex-1 lg:flex-none"
            onClick={() => router.push("/a/audit/thresholds")}
          >
            <IconChartDots className="size-4" /> Thresholds
          </Button>
          <Button
            variant="outline"
            className="flex-1 lg:flex-none"
            onClick={() => router.push("/a/audit/questions")}
          >
            <IconListDetails className="size-4" /> Questions
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {[
          { label: "Total Submissions", value: total },
          { label: "New (Uncontacted)", value: newCount },
          { label: "Converted", value: converted },
          { label: "Avg Score", value: `${avgScore}%` },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="">
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {stat.label}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, company..."
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v as FollowUpStatus | "ALL");
            fetchSubmissions(search, v as FollowUpStatus | "ALL");
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => (
              <SelectItem key={k} value={k}>
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader text="Loading submissions..." />
        </div>
      ) : submissions.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">
          No submissions found.
        </div>
      ) : (
        <Card className="p-0">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lead</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Recommended</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map((sub) => {
                  const pct = scorePct(sub);
                  const cfg = STATUS_CONFIG[sub.followUpStatus];
                  return (
                    <TableRow
                      key={sub.id}
                      className="cursor-pointer hover:bg-muted/40"
                    >
                      <TableCell>
                        <div className="font-medium text-sm">{sub.name}</div>
                        <a
                          href={`mailto:${sub.email}`}
                          className="text-xs hover:underline hover:text-primary text-muted-foreground"
                        >
                          {sub.email}
                        </a>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{sub.company}</div>
                        <div className="text-xs text-muted-foreground">
                          {sub.teamSize} people · {sub.role}
                        </div>
                      </TableCell>
                      <TableCell>
                        <ScoreBadge pct={pct} />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {sub.recommendations.slice(0, 2).map((r, i) => (
                            <Badge
                              key={i}
                              className={cn(
                                r.track.color,
                                "text-[9px] border-none",
                              )}
                            >
                              {r.track.label}
                            </Badge>
                          ))}
                          {sub.recommendations.length > 2 && (
                            <span className="text-xs text-muted-foreground">
                              +{sub.recommendations.length - 2}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "text-xs font-semibold px-2 py-0.5 rounded",
                            cfg.className,
                          )}
                        >
                          {cfg.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(sub.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => router.push(`/a/audit/${sub.id}`)}
                        >
                          <IconEye className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
