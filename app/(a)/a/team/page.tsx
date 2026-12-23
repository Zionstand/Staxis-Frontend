"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { IconCheck, IconEye, IconEyeOff, IconX } from "@tabler/icons-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAuth } from "@/store/useAuth";
import { useAdminPositionGuard } from "@/hooks/use-admin-position-guard";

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

const POSITIONS = ["SUPER_ADMIN", "ADMIN", "MODERATOR"] as const;
const POSITION_TAG: Record<string, string> = {
  SUPER_ADMIN: "tag-danger",
  ADMIN: "tag-info",
  MODERATOR: "tag-neutral",
};
const POSITION_LABEL: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  MODERATOR: "Moderator",
};
const PASSWORD_REQUIREMENTS = [
  { regex: /.{8,}/, text: "At least 8 characters" },
  { regex: /[0-9]/, text: "At least 1 number" },
  { regex: /[a-z]/, text: "At least 1 lowercase letter" },
  { regex: /[A-Z]/, text: "At least 1 uppercase letter" },
  { regex: /[!@#$%^&*(),.?":{}|<>]/, text: "At least 1 special character" },
];

export default function TeamPage() {
  const { allowed } = useAdminPositionGuard(["SUPER_ADMIN"]);
  const { user: authUser } = useAuth();

  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminMember | null>(null);
  const [editPosition, setEditPosition] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    register, handleSubmit, reset, watch, formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "", lastName: "", email: "", phoneNumber: "",
      position: "ADMIN", password: "", confirmPassword: "",
    },
  });

  const password = watch("password") ?? "";
  const strength = PASSWORD_REQUIREMENTS.map((r) => ({ met: r.regex.test(password), text: r.text }));
  const strengthScore = useMemo(() => strength.filter((r) => r.met).length, [strength]);
  const strengthText =
    strengthScore === 0 ? "Enter a password"
      : strengthScore <= 2 ? "Weak password"
      : strengthScore === 3 ? "Medium password"
      : "Strong password";

  const fetchTeam = () => {
    api.get("/admin/team")
      .then((res) => setAdmins(res.data.admins))
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    if (!allowed) return;
    fetchTeam();
  }, [allowed]);

  const openDialog = () => {
    reset();
    setShowPassword(false);
    setShowConfirm(false);
    setShowDialog(true);
  };

  const onCreate = (values: FormValues) => {
    setSubmitting(true);
    (async () => {
      try {
        await api.post("/admin/create", {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          phoneNumber: values.phoneNumber,
          position: values.position,
          password: values.password,
        });
        toast.success("Admin created");
        setShowDialog(false);
        reset();
        fetchTeam();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (e: any) {
        toast.error(e?.response?.data?.message ?? "Failed to create admin");
      } finally {
        setSubmitting(false);
      }
    })();
  };

  const saveRole = async () => {
    if (!editTarget) return;
    setEditSubmitting(true);
    try {
      await api.patch(`/admin/team/${editTarget.id}/role`, { position: editPosition });
      toast.success("Role updated");
      setEditTarget(null);
      fetchTeam();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to update role");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDelete = async (m: AdminMember) => {
    if (!confirm(`Remove ${m.firstName} ${m.lastName} from the admin team? This cannot be undone.`)) return;
    setDeletingId(m.id);
    try {
      await api.delete(`/admin/team/${m.id}`);
      toast.success("Admin removed");
      fetchTeam();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Failed to remove admin");
    } finally {
      setDeletingId(null);
    }
  };

  const byPosition = (p: string) => admins.filter((a) => a.position === p).length;

  if (!allowed) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Team</h1>
          <p className="page-sub">Admin accounts and their access levels</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={openDialog}>
          <svg viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          Add admin
        </button>
      </div>

      <div className="metrics four">
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Team Members</span></div>
          <div className="metric-value">{admins.length}</div>
          <div className="metric-foot">Total admin accounts</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Super Admins</span></div>
          <div className="metric-value" style={{ color: "var(--signal)" }}>{byPosition("SUPER_ADMIN")}</div>
          <div className="metric-foot">Full access</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Admins</span></div>
          <div className="metric-value">{byPosition("ADMIN")}</div>
          <div className="metric-foot">Standard access</div>
        </div>
        <div className="metric">
          <div className="metric-head"><span className="metric-label">Moderators</span></div>
          <div className="metric-value">{byPosition("MODERATOR")}</div>
          <div className="metric-foot">Limited access</div>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Admin team</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              Only Super Admins can add or change roles
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
            <Loader text="Loading team..." />
          </div>
        ) : admins.length === 0 ? (
          <div className="empty"><div className="empty-title">No admin accounts yet.</div></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Role</th><th>Manages</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((m) => {
                const isSelf = m.userId === authUser?.id;
                return (
                  <tr key={m.id}>
                    <td>
                      <div className="td-primary">
                        {m.firstName} {m.lastName}{isSelf && <span className="tag tag-neutral" style={{ marginLeft: 6 }}>You</span>}
                      </div>
                      <div className="td-sub td-mono">{m.phoneNumber ?? "—"}</div>
                    </td>
                    <td className="td-mono">{m.email}</td>
                    <td><span className={`tag ${POSITION_TAG[m.position] ?? "tag-neutral"}`}>{POSITION_LABEL[m.position] ?? m.position}</span></td>
                    <td>
                      {m.managedCompanies?.length
                        ? `${m.managedCompanies.length} compan${m.managedCompanies.length === 1 ? "y" : "ies"}`
                        : "—"}
                    </td>
                    <td className="td-actions">
                      <button
                        className="btn btn-ghost btn-sm"
                        type="button"
                        onClick={() => { setEditTarget(m); setEditPosition(m.position); }}
                      >
                        Change role
                      </button>
                      {!isSelf && (
                        <button
                          className="btn btn-ghost btn-sm"
                          type="button"
                          style={{ color: "var(--signal)" }}
                          disabled={deletingId === m.id}
                          onClick={() => handleDelete(m)}
                        >
                          {deletingId === m.id ? "…" : "Remove"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Create admin modal */}
      <div
        className={`modal-backdrop${showDialog ? " open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget && !submitting) setShowDialog(false); }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">Add an admin</div>
            <button className="icon-btn modal-close" type="button" onClick={() => setShowDialog(false)} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <form onSubmit={handleSubmit(onCreate)}>
            <div className="modal-body">
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">First name <span className="req">*</span></label>
                  <input className="form-input" {...register("firstName")} placeholder="Ada" />
                  {errors.firstName && <p className="form-error">{errors.firstName.message}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Last name <span className="req">*</span></label>
                  <input className="form-input" {...register("lastName")} placeholder="Obi" />
                  {errors.lastName && <p className="form-error">{errors.lastName.message}</p>}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email <span className="req">*</span></label>
                <input className="form-input" type="email" {...register("email")} placeholder="admin@zionstand.com" />
                {errors.email && <p className="form-error">{errors.email.message}</p>}
              </div>
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" {...register("phoneNumber")} placeholder="+234 800 000 0000" />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-select" {...register("position")}>
                    {POSITIONS.map((p) => (
                      <option key={p} value={p}>{POSITION_LABEL[p]}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Password <span className="req">*</span></label>
                <div className="input-wrap">
                  <input
                    className="form-input"
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    placeholder="Set a strong password"
                  />
                  <button type="button" className="input-toggle" onClick={() => setShowPassword((v) => !v)} aria-label="Toggle password visibility">
                    {showPassword ? <IconEyeOff className="size-4" /> : <IconEye className="size-4" />}
                  </button>
                </div>
                {errors.password && <p className="form-error">{errors.password.message}</p>}
                {password.length > 0 && (
                  <div className="pw-strength">
                    <div className="pw-bar">
                      <div className="pw-bar-fill" style={{ width: `${(strengthScore / 5) * 100}%` }} />
                    </div>
                    <div className="pw-label">{strengthText}. Must contain:</div>
                    <ul className="pw-reqs">
                      {strength.map((r, i) => (
                        <li key={i} className={r.met ? "met" : undefined}>
                          {r.met ? <IconCheck size={14} /> : <IconX size={14} />}
                          {r.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Confirm password <span className="req">*</span></label>
                <div className="input-wrap">
                  <input
                    className="form-input"
                    type={showConfirm ? "text" : "password"}
                    {...register("confirmPassword")}
                    placeholder="Re-enter the password"
                  />
                  <button type="button" className="input-toggle" onClick={() => setShowConfirm((v) => !v)} aria-label="Toggle password visibility">
                    {showConfirm ? <IconEyeOff className="size-4" /> : <IconEye className="size-4" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="form-error">{errors.confirmPassword.message}</p>}
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn btn-ghost" type="button" onClick={() => setShowDialog(false)}>Cancel</button>
              <button className="btn btn-primary" type="submit" disabled={submitting}>
                {submitting ? "Creating…" : "Create admin"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Change role modal */}
      <div
        className={`modal-backdrop${editTarget ? " open" : ""}`}
        onClick={(e) => { if (e.target === e.currentTarget && !editSubmitting) setEditTarget(null); }}
      >
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal-header">
            <div className="modal-title">Change role</div>
            <button className="icon-btn modal-close" type="button" onClick={() => setEditTarget(null)} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">
                Role for {editTarget?.firstName} {editTarget?.lastName}
              </label>
              <select className="form-select" value={editPosition} onChange={(e) => setEditPosition(e.target.value)}>
                {POSITIONS.map((p) => (
                  <option key={p} value={p}>{POSITION_LABEL[p]}</option>
                ))}
              </select>
            </div>
            <div className="form-hint">Super Admins can manage the team and all settings.</div>
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" type="button" onClick={() => setEditTarget(null)}>Cancel</button>
            <button className="btn btn-primary" type="button" onClick={saveRole} disabled={editSubmitting}>
              {editSubmitting ? "Saving…" : "Save role"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
