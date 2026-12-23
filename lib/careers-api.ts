import { env } from "./env";

export type WorkMode = "ONSITE" | "HYBRID" | "REMOTE";
export type EmploymentType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP";
export type JobStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

export interface JobOpening {
  id: string;
  title: string;
  slug: string;
  department: string;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  summary: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  applyEmail: string | null;
  status: JobStatus;
  publishedAt: string | null;
  closesAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export const WORK_MODE_LABEL: Record<WorkMode, string> = {
  ONSITE: "On site",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
};

export const EMPLOYMENT_LABEL: Record<EmploymentType, string> = {
  FULL_TIME: "Full time",
  PART_TIME: "Part time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
};

// Public pages read on the server. If the API is down the careers page still renders, with no
// listed roles, rather than failing.
export async function fetchOpenRoles(): Promise<JobOpening[]> {
  try {
    const res = await fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/careers`, {
      next: { revalidate: 600, tags: ["careers"] },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { openings?: JobOpening[] };
    return data.openings ?? [];
  } catch {
    return [];
  }
}

export async function fetchRole(slug: string): Promise<JobOpening | null> {
  try {
    const res = await fetch(
      `${env.NEXT_PUBLIC_BACKEND_URL}/careers/${encodeURIComponent(slug)}`,
      { next: { revalidate: 600, tags: ["careers", `career-${slug}`] }, signal: AbortSignal.timeout(8_000) },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { opening?: JobOpening };
    return data.opening ?? null;
  } catch {
    return null;
  }
}
