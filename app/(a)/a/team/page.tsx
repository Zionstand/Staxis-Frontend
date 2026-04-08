"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import * as RPNInput from "react-phone-number-input";
import { Mail, Phone, Building2, UserCheck, Plus } from "lucide-react";
import {
  IconCheck,
  IconDots,
  IconEdit,
  IconEye,
  IconEyeClosed,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useAuth } from "@/store/useAuth";
import {
  CountrySelect,
  FlagComponent,
  PhoneInput,
} from "@/components/PhoneNumberInput";
import { PageHeader } from "@/components/PageHeader";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import { DEFAULT_PROFILE_IMAGE } from "@/constants";
import Image from "next/image";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AdminMember {
  id: string;
  userId: string;
  position: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  image: string | null;
  managedCompanies: { id: string; name: string }[];
}

// ─── Schema ───────────────────────────────────────────────────────────────────

const schema = z
  .object({
    firstName: z.string().min(1, "Required"),
    lastName: z.string().min(1, "Required"),
    email: z.string().email("Valid email required"),
    phoneNumber: z.string().optional(),
    position: z.enum(["ADMIN", "MODERATOR", "SUPER_ADMIN"]),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[0-9]/, "At least 1 number")
      .regex(/[a-z]/, "At least 1 lowercase letter")
      .regex(/[A-Z]/, "At least 1 uppercase letter")
      .regex(/[!@#$%^&*(),.?":{}|<>]/, "At least 1 special character"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const POSITION_STYLES: Record<string, string> = {
  SUPER_ADMIN: "bg-red-100 text-red-700",
  ADMIN: "bg-blue-100 text-blue-700",
  MODERATOR: "bg-violet-100 text-violet-700",
};

const PASSWORD_REQUIREMENTS = [
  { regex: /.{8,}/, text: "At least 8 characters" },
  { regex: /[0-9]/, text: "At least 1 number" },
  { regex: /[a-z]/, text: "At least 1 lowercase letter" },
  { regex: /[A-Z]/, text: "At least 1 uppercase letter" },
  { regex: /[!@#$%^&*(),.?":{}|<>]/, text: "At least 1 special character" },
];

const getStrengthText = (score: number) => {
  if (score === 0) return "Enter a password";
  if (score <= 2) return "Weak password";
  if (score === 3) return "Medium password";
  return "Strong password";
};

// ─── Page ─────────────────────────────────────────────────────────────────────

const TeamPage = () => {
  useAdminPositionGuard(["SUPER_ADMIN"]);
  const { user: authUser } = useAuth();

  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [loading, setLoading] = useState(true);

  // Create dialog
  const [showDialog, setShowDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Edit role dialog
  const [editTarget, setEditTarget] = useState<AdminMember | null>(null);
  const [editPosition, setEditPosition] = useState<string>("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<AdminMember | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      position: "ADMIN",
      password: "",
      confirmPassword: "",
    },
  });

  const password = form.watch("password");
  const strength = PASSWORD_REQUIREMENTS.map((r) => ({
    met: r.regex.test(password),
    text: r.text,
  }));
  const strengthScore = useMemo(
    () => strength.filter((r) => r.met).length,
    [strength]
  );

  const fetchTeam = () => {
    api
      .get("/admin/team")
      .then((res) => setAdmins(res.data.admins))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  const openDialog = () => {
    form.reset();
    setShowPassword(false);
    setShowConfirm(false);
    setShowDialog(true);
  };

  const openEditRole = (admin: AdminMember) => {
    setEditTarget(admin);
    setEditPosition(admin.position);
  };

  const submitEditRole = async () => {
    if (!editTarget) return;
    setEditSubmitting(true);
    try {
      await api.patch(`/admin/team/${editTarget.id}/role`, {
        position: editPosition,
      });
      toast.success(`Role updated to ${editPosition.replace(/_/g, " ")}`);
      setEditTarget(null);
      fetchTeam();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to update role");
    } finally {
      setEditSubmitting(false);
    }
  };

  const openDelete = (admin: AdminMember) => setDeleteTarget(admin);

  const submitDelete = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    try {
      await api.delete(`/admin/team/${deleteTarget.id}`);
      toast.success(`${deleteTarget.firstName} ${deleteTarget.lastName} removed from the team`);
      setDeleteTarget(null);
      fetchTeam();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to remove team member");
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      await api.post("/admin/create", {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        position: values.position,
        phoneNumber: values.phoneNumber || undefined,
      });
      toast.success(`${values.firstName} ${values.lastName} added to the team`);
      setShowDialog(false);
      fetchTeam();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ?? "Failed to create team member"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader text="Loading team..." />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <PageHeader
          title="Admin Team"
          description="All admin members and their assigned companies"
        />
        <Button onClick={openDialog} className="shrink-0">
          <Plus className="size-4" />
          Add Member
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {admins.map((admin) => (
          <Card key={admin.id} className="overflow-hidden">
            <div
              className={cn(
                "h-1",
                admin.position === "SUPER_ADMIN"
                  ? "bg-red-500"
                  : admin.position === "ADMIN"
                    ? "bg-blue-500"
                    : "bg-violet-500"
              )}
            />
            <CardContent className="pt-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative size-12 shrink-0">
                  <Image
                    src={admin.image ?? DEFAULT_PROFILE_IMAGE}
                    alt={`${admin.firstName} ${admin.lastName}`}
                    fill
                    className="rounded-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm leading-tight truncate">
                    {admin.firstName} {admin.lastName}
                  </p>
                  <Badge
                    className={cn(
                      POSITION_STYLES[admin.position] ??
                        "bg-slate-100 text-slate-600",
                      "border-none text-[10px] font-bold mt-0.5"
                    )}
                  >
                    {admin.position.replace(/_/g, " ")}
                  </Badge>
                </div>

                {/* Action menu — hidden on own card */}
                {admin.userId !== authUser?.id && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors shrink-0">
                        <IconDots className="size-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onClick={() => openEditRole(admin)}>
                        <IconEdit className="size-4 mr-2" />
                        Edit Role
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => openDelete(admin)}
                        className="text-red-600 focus:text-red-600"
                      >
                        <IconTrash className="size-4 mr-2" />
                        Remove Member
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              <div className="space-y-1.5">
                <a
                  href={`mailto:${admin.email}`}
                  className="text-xs text-slate-500 hover:text-primary flex items-center gap-1.5"
                >
                  <Mail className="size-3 shrink-0" />
                  <span className="truncate">{admin.email}</span>
                </a>
                {admin.phoneNumber && (
                  <a
                    href={`tel:${admin.phoneNumber}`}
                    className="text-xs text-slate-500 hover:text-primary flex items-center gap-1.5"
                  >
                    <Phone className="size-3 shrink-0" />
                    {admin.phoneNumber}
                  </a>
                )}
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold mb-1.5 flex items-center gap-1">
                  <UserCheck className="size-3" />
                  IT Manager for
                </p>
                {admin.managedCompanies.length === 0 ? (
                  <p className="text-xs text-slate-300">No companies assigned</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {admin.managedCompanies.map((c) => (
                      <span
                        key={c.id}
                        className="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full"
                      >
                        <Building2 className="size-2.5" />
                        {c.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {admins.length === 0 && (
          <div className="col-span-full text-center py-16 text-slate-400 text-sm">
            No admin team members found.
          </div>
        )}
      </div>

      {/* ── Edit Role Dialog ──────────────────────────────────────────────── */}
      <Dialog open={!!editTarget} onOpenChange={(o) => !o && setEditTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Role</DialogTitle>
          </DialogHeader>
          {editTarget && (
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">
                Changing role for{" "}
                <span className="font-semibold text-foreground">
                  {editTarget.firstName} {editTarget.lastName}
                </span>
              </p>
              <Select value={editPosition} onValueChange={setEditPosition}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="MODERATOR">Moderator</SelectItem>
                  <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={submitEditRole}
              disabled={
                editSubmitting || editPosition === editTarget?.position
              }
            >
              {editSubmitting ? "Saving..." : "Save Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirmation ───────────────────────────────────────────── */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove team member?</AlertDialogTitle>
            <AlertDialogDescription>
              This will deactivate{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.firstName} {deleteTarget?.lastName}
              </span>
              's account. They will lose access to the admin panel immediately.
              This action can be reversed by contacting support.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={submitDelete}
              disabled={deleteSubmitting}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              {deleteSubmitting ? "Removing..." : "Yes, Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Add Team Member Dialog ─────────────────────────────────────────── */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md max-h-[85vh] flex flex-col">
          <DialogHeader className="shrink-0">
            <DialogTitle>Add Team Member</DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex flex-col flex-1 min-h-0"
            >
              <div className="overflow-y-auto flex-1 space-y-4 pr-1">
                {/* Name row */}
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Email */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="john@company.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Phone */}
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Phone{" "}
                        <span className="text-muted-foreground font-normal">
                          (optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <RPNInput.default
                          className="flex rounded-md shadow-xs"
                          international
                          flagComponent={FlagComponent}
                          countrySelectComponent={CountrySelect}
                          inputComponent={PhoneInput}
                          placeholder="+234 800 000 0000"
                          value={field.value}
                          onChange={(value) => field.onChange(value ?? "")}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Role */}
                <FormField
                  control={form.control}
                  name="position"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="ADMIN">Admin</SelectItem>
                          <SelectItem value="MODERATOR">Moderator</SelectItem>
                          <SelectItem value="SUPER_ADMIN">
                            Super Admin
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Password */}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            className="pe-9"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute top-1/2 -translate-y-1/2 inset-e-1 text-muted-foreground/80"
                            onClick={() => setShowPassword((p) => !p)}
                            tabIndex={-1}
                          >
                            {showPassword ? (
                              <IconEyeClosed className="size-4" />
                            ) : (
                              <IconEye className="size-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />

                      {/* Strength meter */}
                      {password.length > 0 && (
                        <div className="mt-2 space-y-2">
                          <Progress
                            value={(strengthScore / 5) * 100}
                            className="h-1"
                          />
                          <p className="text-sm font-medium">
                            {getStrengthText(strengthScore)}. Must contain:
                          </p>
                          <ul className="space-y-1" aria-label="Password requirements">
                            {strength.map((req, i) => (
                              <li key={i} className="flex items-center gap-2">
                                {req.met ? (
                                  <IconCheck
                                    size={14}
                                    className="text-emerald-500 shrink-0"
                                  />
                                ) : (
                                  <IconX
                                    size={14}
                                    className="text-muted-foreground/80 shrink-0"
                                  />
                                )}
                                <span
                                  className={cn(
                                    "text-xs",
                                    req.met
                                      ? "text-emerald-600"
                                      : "text-muted-foreground"
                                  )}
                                >
                                  {req.text}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </FormItem>
                  )}
                />

                {/* Confirm password */}
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showConfirm ? "text" : "password"}
                            placeholder="Repeat password"
                            className="pe-9"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute top-1/2 -translate-y-1/2 inset-e-1 text-muted-foreground/80"
                            onClick={() => setShowConfirm((p) => !p)}
                            tabIndex={-1}
                          >
                            {showConfirm ? (
                              <IconEyeClosed className="size-4" />
                            ) : (
                              <IconEye className="size-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter className="shrink-0 pt-4 border-t mt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDialog(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Creating..." : "Create Member"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TeamPage;
