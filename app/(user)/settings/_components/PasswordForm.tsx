"use client";

import { useMemo, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { IconCheck, IconEye, IconEyeOff, IconX } from "@tabler/icons-react";
import { updateData } from "@/lib/api";
import { toast } from "sonner";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
type FormValues = z.infer<typeof schema>;

export const PasswordForm = () => {
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const password = watch("newPassword") ?? "";
  const [isVisible, setIsVisible] = useState(false);
  const [isConfirmVisible, setConfirmVisible] = useState(false);
  const [isCurrentVisible, setCurrentVisible] = useState(false);

  const checkStrength = (pass: string) => {
    const requirements = [
      { regex: /.{8,}/, text: "At least 8 characters" },
      { regex: /[0-9]/, text: "At least 1 number" },
      { regex: /[a-z]/, text: "At least 1 lowercase letter" },
      { regex: /[A-Z]/, text: "At least 1 uppercase letter" },
      { regex: /[!@#$%^&*(),.?":{}|<>]/, text: "At least 1 special character" },
    ];
    return requirements.map((req) => ({ met: req.regex.test(pass), text: req.text }));
  };
  const strength = checkStrength(password);
  const strengthScore = useMemo(() => strength.filter((r) => r.met).length, [strength]);
  const strengthText =
    strengthScore === 0 ? "Enter a password"
      : strengthScore <= 2 ? "Weak password"
      : strengthScore === 3 ? "Medium password"
      : "Strong password";

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      try {
        await updateData("/user/password", values);
        toast.success("Password changed successfully");
        reset();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        const message = err?.response?.data?.message ?? "Failed to change password";
        toast.error(Array.isArray(message) ? message[0] : message);
      }
    });
  };

  return (
    <div className="card card-lg">
      <div className="card-header">
        <div className="card-title">Change Password</div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group">
          <label className="form-label">Current password</label>
          <div className="input-wrap">
            <input
              className="form-input"
              type={isCurrentVisible ? "text" : "password"}
              placeholder="Current password"
              {...register("currentPassword")}
            />
            <button type="button" className="input-toggle" onClick={() => setCurrentVisible((v) => !v)} aria-label="Toggle password visibility">
              {isCurrentVisible ? <IconEyeOff className="size-4" /> : <IconEye className="size-4" />}
            </button>
          </div>
          {errors.currentPassword && <p className="form-error">{errors.currentPassword.message}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">New password</label>
          <div className="input-wrap">
            <input
              className="form-input"
              type={isVisible ? "text" : "password"}
              placeholder="New password"
              {...register("newPassword")}
            />
            <button type="button" className="input-toggle" onClick={() => setIsVisible((v) => !v)} aria-label="Toggle password visibility">
              {isVisible ? <IconEyeOff className="size-4" /> : <IconEye className="size-4" />}
            </button>
          </div>
          {errors.newPassword && <p className="form-error">{errors.newPassword.message}</p>}

          {password.length > 0 && (
            <div className="pw-strength">
              <div className="pw-bar">
                <div className="pw-bar-fill" style={{ width: `${(strengthScore / 5) * 100}%` }} />
              </div>
              <div className="pw-label">{strengthText}. Must contain:</div>
              <ul className="pw-reqs">
                {strength.map((req, i) => (
                  <li key={i} className={req.met ? "met" : undefined}>
                    {req.met ? <IconCheck size={14} /> : <IconX size={14} />}
                    {req.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Confirm password</label>
          <div className="input-wrap">
            <input
              className="form-input"
              type={isConfirmVisible ? "text" : "password"}
              placeholder="Re-enter new password"
              {...register("confirmPassword")}
            />
            <button type="button" className="input-toggle" onClick={() => setConfirmVisible((v) => !v)} aria-label="Toggle password visibility">
              {isConfirmVisible ? <IconEyeOff className="size-4" /> : <IconEye className="size-4" />}
            </button>
          </div>
          {errors.confirmPassword && <p className="form-error">{errors.confirmPassword.message}</p>}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
          {pending ? "Updating…" : "Update password"}
        </button>
      </form>
    </div>
  );
};
