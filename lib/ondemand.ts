export type ServicePricingType = "FIXED" | "HOURLY";

export type ServiceRequestStatus =
  | "REQUESTED"
  | "SCOPING"
  | "QUOTED"
  | "APPROVED"
  | "INVOICED"
  | "PAID"
  | "IN_PROGRESS"
  | "DELIVERED"
  | "CLOSED"
  | "DECLINED"
  | "CANCELLED";

export interface ServiceTask {
  id: string;
  categoryId?: string;
  name: string;
  description?: string | null;
  pricingType: ServicePricingType;
  fixedPrice?: number | null;
  unit?: string | null;
  /** Short marketing chips shown on the public catalog card. */
  meta?: string[];
  isActive?: boolean;
  order?: number;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  hourlyRate: number;
  isActive?: boolean;
  order?: number;
  tasks: ServiceTask[];
}

export interface ServiceRequestItem {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ServiceRequestEvent {
  id: string;
  status: ServiceRequestStatus;
  note?: string | null;
  createdAt: string;
}

export interface ServiceRequest {
  id: string;
  requestNumber: number;
  status: ServiceRequestStatus;
  publicToken?: string;
  summary: string;
  details?: string | null;
  afterHours: boolean;
  scopeNotes?: string | null;
  pricingBasis?: ServicePricingType | null;
  estimatedHours?: number | null;
  quotedAmount?: number | null;
  quotedAt?: string | null;
  approvedAt?: string | null;
  deliveredAt?: string | null;
  items: ServiceRequestItem[];
  events: ServiceRequestEvent[];
  createdAt: string;
  updatedAt: string;
  // Requester — a linked account or a guest lead (present on admin reads).
  company?: { id: string; name: string } | null;
  user?: { id: string; firstName: string; lastName: string; email: string } | null;
  guestName?: string | null;
  guestEmail?: string | null;
  guestPhone?: string | null;
  guestCompany?: string | null;
}

export interface Requester {
  company?: { id: string; name: string } | null;
  user?: { id: string; firstName: string; lastName: string; email: string } | null;
  guestName?: string | null;
  guestEmail?: string | null;
  guestPhone?: string | null;
  guestCompany?: string | null;
}

export function requesterName(req: Requester): string {
  if (req.company?.name) return req.company.name;
  if (req.user) return `${req.user.firstName} ${req.user.lastName}`;
  return req.guestCompany || req.guestName || req.guestEmail || "Guest";
}

export function requesterEmail(req: Requester): string | null {
  return req.user?.email ?? req.guestEmail ?? null;
}

export const PRICING_LABEL: Record<ServicePricingType, string> = {
  FIXED: "Fixed price",
  HOURLY: "Hourly",
};

export const STATUS_CONFIG: Record<
  ServiceRequestStatus,
  { label: string; className: string }
> = {
  REQUESTED: { label: "Requested", className: "bg-slate-100 text-slate-600" },
  SCOPING: { label: "Scoping", className: "bg-slate-100 text-slate-600" },
  QUOTED: { label: "Quote ready", className: "bg-amber-100 text-amber-700" },
  APPROVED: { label: "Approved", className: "bg-blue-100 text-blue-700" },
  INVOICED: { label: "Invoiced", className: "bg-indigo-100 text-indigo-700" },
  PAID: { label: "Paid", className: "bg-green-100 text-green-700" },
  IN_PROGRESS: { label: "In progress", className: "bg-teal-100 text-teal-700" },
  DELIVERED: { label: "Delivered", className: "bg-teal-100 text-teal-700" },
  CLOSED: { label: "Closed", className: "bg-slate-100 text-slate-500" },
  DECLINED: { label: "Declined", className: "bg-rose-100 text-rose-700" },
  CANCELLED: { label: "Cancelled", className: "bg-slate-100 text-slate-500" },
};

/* ── Orders (direct purchase) ─────────────────────────────────────────────── */

export type ServiceOrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "IN_PROGRESS"
  | "DELIVERED"
  | "CLOSED"
  | "CANCELLED";

export interface ServiceOrderItem {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ServiceOrderEvent {
  id: string;
  status: ServiceOrderStatus;
  note?: string | null;
  createdAt: string;
}

export interface ServiceOrder {
  id: string;
  orderNumber: number;
  status: ServiceOrderStatus;
  total: number;
  paidAt?: string | null;
  /** Magic-link token — how a guest reaches their order without an account. */
  publicToken?: string;
  items: ServiceOrderItem[];
  events: ServiceOrderEvent[];
  createdAt: string;
  company?: { id: string; name: string } | null;
  user?: { id: string; firstName: string; lastName: string; email: string } | null;
  guestName?: string | null;
  guestEmail?: string | null;
  guestPhone?: string | null;
  guestCompany?: string | null;
}

export const ORDER_STATUS_CONFIG: Record<
  ServiceOrderStatus,
  { label: string; className: string }
> = {
  PENDING_PAYMENT: { label: "Awaiting payment", className: "bg-amber-100 text-amber-700" },
  PAID: { label: "Paid", className: "bg-green-100 text-green-700" },
  IN_PROGRESS: { label: "In progress", className: "bg-teal-100 text-teal-700" },
  DELIVERED: { label: "Delivered", className: "bg-teal-100 text-teal-700" },
  CLOSED: { label: "Closed", className: "bg-slate-100 text-slate-500" },
  CANCELLED: { label: "Cancelled", className: "bg-rose-100 text-rose-700" },
};

export const formatNaira = (n: number | null | undefined) =>
  "₦" + Math.round(n ?? 0).toLocaleString("en-NG");

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// Status-change timelines only. A request or order routinely moves through
// several statuses in one day, so a date-only stamp renders as four identical
// lines and tells you nothing about how long each step actually took.
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
