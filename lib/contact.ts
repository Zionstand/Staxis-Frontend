export type ContactStatus = "NEW" | "READ" | "REPLIED" | "ARCHIVED";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  company?: string | null;
  message: string;
  status: ContactStatus;
  adminNote?: string | null;
  handledById?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const CONTACT_STATUS_TAG: Record<
  ContactStatus,
  { label: string; cls: string }
> = {
  NEW: { label: "New", cls: "tag-info" },
  READ: { label: "Read", cls: "tag-neutral" },
  REPLIED: { label: "Replied", cls: "tag-success" },
  ARCHIVED: { label: "Archived", cls: "tag-neutral" },
};

export const CONTACT_STATUSES: (ContactStatus | "ALL")[] = [
  "ALL",
  "NEW",
  "READ",
  "REPLIED",
  "ARCHIVED",
];

export const fmtContactDate = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const fmtContactDateTime = (d: string) =>
  new Date(d).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
