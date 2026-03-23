"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import {
  Building2,
  CheckCircle2,
  Globe,
  Mail,
  MapPin,
  Phone,
  Plus,
  Receipt,
  ShieldCheck,
  Tag,
  TicketCheck,
  Trash2,
  User,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { IconDots } from "@tabler/icons-react";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import { cn, formatDate, formatMoneyInput } from "@/lib/utils";
import { NairaIcon } from "@/components/NairaIcon";
import { PageHeader } from "@/components/PageHeader";

// ─── Types ────────────────────────────────────────────────────────────────────
interface CompanyDetail {
  id: string;
  name: string;
  companyID: string;
  slug: string;
  websiteUrl: string | null;
  industry: string | null;
  companySize: string | null;
  companyPhone: string | null;
  logoUrl: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  rcNumber: string | null;
  status: string;
  amount: number;
  bundleDiscount: number;
  subscriptionType: string;
  nextBilling: string | null;
  paymentVerified: boolean;
  paystackCustomerCode: string | null;
  paystackSubCode: string | null;
  createdAt: string;
}

interface SubscriberUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  createdAt: string;
  onboardingCompleted: boolean;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  forLabel: string;
  features: string[];
  responseTime: string;
  track: { title: string; label: string; color: string };
}

interface Transaction {
  id: string;
  amount: number;
  description: string;
  status: string;
  date: string;
  paystackRef: string | null;
  type: string;
}

interface Ticket {
  id: string;
  subject: string;
  priority: string;
  status: string;
  createdAt: string;
}

interface ITManager {
  id: string;
  adminId: string;
  position: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  image: string | null;
  assignedAt: string;
}

interface AdminTeamMember {
  id: string;
  position: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface DetailData {
  company: CompanyDetail;
  users: SubscriberUser[];
  plans: Plan[];
  transactions: Transaction[];
  tickets: Ticket[];
}

// ─── Status helpers ───────────────────────────────────────────────────────────
const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-emerald-100 text-emerald-700",
  PAST_DUE: "bg-amber-100 text-amber-700",
  CANCELLED: "bg-slate-100 text-slate-500",
};
const PRIORITY_STYLES: Record<string, string> = {
  HIGH: "bg-red-100 text-red-700",
  MEDIUM: "bg-amber-100 text-amber-700",
  LOW: "bg-slate-100 text-slate-500",
};
const TICKET_STATUS_STYLES: Record<string, string> = {
  OPEN: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-violet-100 text-violet-700",
  RESOLVED: "bg-emerald-100 text-emerald-700",
  CLOSED: "bg-slate-100 text-slate-500",
};

const StatusBadge = ({ status }: { status: string }) => (
  <Badge
    className={cn(
      STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600",
      "border-none px-3 py-1 rounded-lg font-bold text-[11px]",
    )}
  >
    {status.replace("_", " ")}
  </Badge>
);

// ─── Detail Row ───────────────────────────────────────────────────────────────
const DetailRow = ({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) => (
  <div className="py-2 border-b border-slate-50 last:border-0">
    <div className="flex items-center gap-1 text-xs text-slate-500 shrink-0 min-w-28">
      {icon}
      {label}
    </div>
    <div className="text-xs font-medium break-all">
      {value ?? <span className="text-slate-300">—</span>}
    </div>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
const SubscriberDetailPage = () => {
  useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusPending, setStatusPending] = useState(false);

  // IT Manager state
  const [managers, setManagers] = useState<ITManager[]>([]);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [adminTeam, setAdminTeam] = useState<AdminTeamMember[]>([]);
  const [selectedAdminId, setSelectedAdminId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const fetchDetail = () => {
    setLoading(true);
    api
      .get(`/admin/subscribers/${id}`)
      .then((res) => setData(res.data))
      .catch(() => toast.error("Failed to load subscriber"))
      .finally(() => setLoading(false));
  };

  const fetchManagers = () => {
    api
      .get(`/admin/subscribers/${id}/managers`)
      .then((res) => setManagers(res.data.managers))
      .catch(() => {});
  };

  useEffect(() => {
    if (id) {
      fetchDetail();
      fetchManagers();
    }
  }, [id]);

  const openAssignDialog = () => {
    setSelectedAdminId("");
    api
      .get("/admin/team")
      .then((res) => setAdminTeam(res.data.admins))
      .catch(() => toast.error("Failed to load admin team"));
    setShowAssignDialog(true);
  };

  const handleAssign = async () => {
    if (!selectedAdminId) return;
    setAssigning(true);
    try {
      await api.post(`/admin/subscribers/${id}/managers`, {
        adminId: selectedAdminId,
      });
      toast.success("IT Manager assigned");
      setShowAssignDialog(false);
      fetchManagers();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to assign");
    } finally {
      setAssigning(false);
    }
  };

  const handleRemove = async (adminId: string) => {
    setRemovingId(adminId);
    try {
      await api.delete(`/admin/subscribers/${id}/managers/${adminId}`);
      toast.success("IT Manager removed");
      fetchManagers();
    } catch {
      toast.error("Failed to remove");
    } finally {
      setRemovingId(null);
    }
  };

  const updateStatus = async (status: string) => {
    setStatusPending(true);
    try {
      await api.patch(`/admin/subscribers/${id}/status`, { status });
      toast.success("Status updated");
      fetchDetail();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setStatusPending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading subscriber..." />
      </div>
    );
  }

  if (!data) return null;

  const { company, users, plans, transactions, tickets } = data;
  const contact = users[0];
  const isBundle = plans.length >= 2;

  const nextBilling = company.nextBilling
    ? new Date(company.nextBilling).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div className="space-y-4">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          description={
            <>
              <p className="text-xs text-slate-400 mt-0.5">
                ID: {company.companyID} · Joined{" "}
                {new Date(company.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </>
          }
          back
          title={
            <>
              {company.name}
              <div className="ml-2 inline-flex items-center justify-start gap-1">
                <StatusBadge status={company.status} />
                {company.paymentVerified ? (
                  <Badge className="bg-blue-100 text-blue-700 border-none text-[10px] font-bold px-2 py-0.5">
                    PAID
                  </Badge>
                ) : (
                  <Badge className="bg-amber-100 text-amber-700 border-none text-[10px] font-bold px-2 py-0.5">
                    UNPAID
                  </Badge>
                )}
              </div>
            </>
          }
        />
        <div className="flex items-center w-full sm:w-auto gap-2">
          {contact?.email && (
            <Button className="flex-1" variant="outline" size="sm" asChild>
              <a href={`mailto:${contact.email}`}>
                <Mail /> Email Client
              </a>
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="flex-1 gap-1.5"
                variant="outline"
                size="sm"
                disabled={statusPending}
              >
                <IconDots className="size-4" />
                Change Status
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => updateStatus("ACTIVE")}>
                <CheckCircle2 className="text-emerald-600" />
                Activate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateStatus("PAST_DUE")}>
                <Receipt className="text-amber-600" />
                Mark Past Due
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-red-600"
                onClick={() => updateStatus("CANCELLED")}
              >
                <XCircle />
                Cancel Subscription
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ── Main Grid ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* LEFT — plans + transactions + tickets */}
        <div className="lg:col-span-2 space-y-4">
          {/* Plans */}
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <Tag className="size-4 text-primary" />
                Subscribed Plans
                {isBundle && (
                  <Badge className="bg-amber-100 text-amber-700 border-none text-[10px] font-bold ml-1">
                    BUNDLE
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {plans.length === 0 ? (
                <p className="text-xs text-slate-400">No plans selected</p>
              ) : (
                plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/50 dark:bg-gray-900/50"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {plan.name}
                        </span>
                        <Badge
                          className={cn(
                            plan.track.color,
                            "text-[9px] border-none px-2",
                          )}
                        >
                          {plan.track.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-muted-foreground mb-2">
                        {plan.forLabel}
                      </p>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5">
                        {plan.features.slice(0, 4).map((f, i) => (
                          <span
                            key={i}
                            className="text-[10px] text-slate-500 dark:text-muted-foreground flex items-center gap-1"
                          >
                            <CheckCircle2 className="size-2.5 text-primary shrink-0" />
                            {f}
                          </span>
                        ))}
                        {plan.features.length > 4 && (
                          <span className="text-[10px] text-slate-400">
                            +{plan.features.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-black text-base text-primary">
                        ₦{plan.price.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-400">/month</p>
                    </div>
                  </div>
                ))
              )}

              {/* Pricing summary */}
              {plans.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    {isBundle && company.bundleDiscount > 0 && (
                      <div className="flex justify-between text-xs text-emerald-600 font-semibold">
                        <span>Bundle discount (7.5%)</span>
                        <span>−₦{company.bundleDiscount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm font-bold">
                      <span>Monthly Total</span>
                      <span>₦{company.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Billing type</span>
                      <span className="capitalize">
                        {company.subscriptionType === "one_time"
                          ? "One-time payment"
                          : "Recurring monthly"}
                      </span>
                    </div>
                    {nextBilling && (
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Next billing</span>
                        <span>{nextBilling}</span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Transactions */}
          <Card className="gap-0">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <Receipt className="size-4 text-primary" />
                Transaction History
                <span className="ml-auto text-xs text-muted-foreground">
                  {transactions.length} record
                  {transactions.length !== 1 ? "s" : ""}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="py-0">
              {transactions.length === 0 ? (
                <p className="text-xs text-slate-400 px-6 pb-4">
                  No transactions yet
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Description</TableHead>
                      <TableHead>Reference</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell className="max-w-56 truncate">
                          {tx.description}
                        </TableCell>
                        <TableCell className="truncate">
                          {tx.paystackRef ?? "—"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={cn(
                              "border-none px-2 py-0.5",
                              tx.type === "subscription"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-violet-100 text-violet-700",
                            )}
                          >
                            {tx.type === "subscription"
                              ? "Recurring"
                              : "One-time"}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(tx.date)}</TableCell>
                        <TableCell className="text-right">
                          <NairaIcon />
                          {formatMoneyInput(tx.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Tickets */}
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <TicketCheck className="size-4 text-primary" />
                Support Tickets
                <span className="ml-auto text-xs text-muted-foreground font-normal">
                  {tickets.length} total
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {tickets.length === 0 ? (
                <p className="text-xs text-muted-foreground px-6 pb-4">
                  No tickets raised
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tickets.map((ticket) => (
                      <TableRow key={ticket.id}>
                        <TableCell className="max-w-56 truncate">
                          {ticket.subject}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={cn(
                              PRIORITY_STYLES[ticket.priority] ??
                                "bg-slate-100 text-muted-foreground",
                              "border-none text-xs px-2 py-0.5",
                            )}
                          >
                            {ticket.priority}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={cn(
                              TICKET_STATUS_STYLES[ticket.status] ??
                                "bg-slate-100 text-muted-foreground",
                              "border-none text-xs px-2 py-0.5",
                            )}
                          >
                            {ticket.status.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(ticket.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT — company + contact info */}
        <div className="space-y-4">
          {/* Company info */}
          <Card className="gap-2">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="size-4 text-primary" />
                Company Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DetailRow label="Company ID" value={company.companyID} />
              <DetailRow
                icon={<Globe className="size-3 text-slate-400" />}
                label="Website"
                value={
                  company.websiteUrl ? (
                    <a
                      href={`mailto:${company.websiteUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {company.websiteUrl}
                    </a>
                  ) : null
                }
              />
              <DetailRow label="Industry" value={company.industry} />
              <DetailRow label="Company Size" value={company.companySize} />
              <DetailRow label="RC Number" value={company.rcNumber} />
              <DetailRow
                icon={<Phone className="size-3 text-slate-400" />}
                label="Phone"
                value={
                  company.companyPhone ? (
                    <a
                      href={`tel:${company.companyPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {company.companyPhone}
                    </a>
                  ) : null
                }
              />
              <DetailRow
                icon={<MapPin className="size-3 text-slate-400" />}
                label="Address"
                value={
                  [
                    company.address,
                    company.city,
                    company.state,
                    company.country,
                  ]
                    .filter(Boolean)
                    .join(", ") || null
                }
              />
            </CardContent>
          </Card>

          {/* Contact / users */}
          <Card className="gap-4">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <User className="size-4 text-primary" />
                Account Contact{users.length > 1 ? "s" : ""}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {users.length === 0 ? (
                <p className="text-xs text-slate-400">No users linked</p>
              ) : (
                users.map((u, i) => (
                  <div key={u.id}>
                    {i > 0 && <Separator className="my-3" />}
                    <div className="space-y-1.5">
                      <p className="font-bold text-sm text-slate-900">
                        {u.firstName} {u.lastName}
                      </p>
                      <a
                        href={`mailto:${u.email}`}
                        className="text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        <Mail className="size-3" />
                        {u.email}
                      </a>
                      {u.phoneNumber && (
                        <a
                          href={`tel:${u.phoneNumber}`}
                          className="text-xs text-slate-500 hover:underline flex items-center gap-1"
                        >
                          <Phone className="size-3" />
                          {u.phoneNumber}
                        </a>
                      )}
                      <div className="flex items-center gap-2 pt-1">
                        <Badge
                          className={cn(
                            u.onboardingCompleted
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700",
                            "border-none text-[10px] font-bold px-2 py-0.5",
                          )}
                        >
                          {u.onboardingCompleted
                            ? "Onboarded"
                            : "Onboarding pending"}
                        </Badge>
                      </div>
                      <p className="text-[10px] text-slate-400 pt-0.5">
                        Joined {formatDate(u.createdAt)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* IT Managers */}
          <Card className="gap-2">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="size-4 text-primary" />
                IT Managers
                <Button
                  size="sm"
                  variant="outline"
                  className="ml-auto h-7 text-xs gap-1"
                  onClick={openAssignDialog}
                >
                  <Plus className="size-3" />
                  Assign
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {managers.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No IT Managers assigned
                </p>
              ) : (
                managers.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-start gap-3 py-2 border-b border-slate-50 last:border-0 last:pb-0"
                  >
                    <div className="size-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-sm">
                      {m.firstName[0]}
                      {m.lastName[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm leading-tight">
                        {m.firstName} {m.lastName}
                      </p>
                      <p className="text-[10px] text-primary font-medium uppercase tracking-wide">
                        {m.position.replace("_", " ")}
                      </p>
                      <a
                        href={`mailto:${m.email}`}
                        className="text-[11px] text-slate-500 hover:text-primary flex items-center gap-1 mt-0.5"
                      >
                        <Mail className="size-3" />
                        {m.email}
                      </a>
                      {m.phoneNumber && (
                        <a
                          href={`tel:${m.phoneNumber}`}
                          className="text-[11px] text-slate-500 hover:text-primary flex items-center gap-1"
                        >
                          <Phone className="size-3" />
                          {m.phoneNumber}
                        </a>
                      )}
                    </div>
                    <AlertDialog>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Remove IT Manager?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This will unassign {m.firstName} {m.lastName} from{" "}
                            {company.name}. They can be re-assigned later.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={() => handleRemove(m.adminId)}
                            disabled={removingId === m.adminId}
                          >
                            Remove
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    <button
                      onClick={() => handleRemove(m.adminId)}
                      disabled={removingId === m.adminId}
                      className="text-slate-300 hover:text-red-500 transition-colors mt-0.5 shrink-0"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Paystack technical info */}
          {(company.paystackCustomerCode || company.paystackSubCode) && (
            <Card className="gap-2">
              <CardHeader className="border-b">
                <CardTitle>Paystack Details</CardTitle>
              </CardHeader>
              <CardContent>
                <DetailRow
                  label="Customer Code"
                  value={
                    <span className="font-mono text-[10px]">
                      {company.paystackCustomerCode}
                    </span>
                  }
                />
                <DetailRow
                  label="Sub Code"
                  value={
                    company.paystackSubCode ? (
                      <span className="font-mono text-[10px]">
                        {company.paystackSubCode}
                      </span>
                    ) : null
                  }
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Assign IT Manager Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" />
              Assign IT Manager
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              Select an admin team member to assign as IT Manager for{" "}
              <strong>{company.name}</strong>.
            </p>
            <Select value={selectedAdminId} onValueChange={setSelectedAdminId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose an admin..." />
              </SelectTrigger>
              <SelectContent>
                {adminTeam
                  .filter((a) => !managers.some((m) => m.adminId === a.id))
                  .map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.firstName} {a.lastName} —{" "}
                      <span className="text-xs text-muted-foreground">
                        {a.position.replace("_", " ")}
                      </span>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAssignDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssign}
              disabled={!selectedAdminId || assigning}
            >
              {assigning ? "Assigning..." : "Assign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SubscriberDetailPage;
