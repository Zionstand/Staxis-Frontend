"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { IconEye, IconEyeOff, IconCheck, IconX } from "@tabler/icons-react";
import { NewPasswordSchema, NewPasswordSchemaType } from "@/lib/zodSchema";
import api from "@/lib/api";

const REQUIREMENTS = [
  { regex: /.{8,}/, text: "At least 8 characters" },
  { regex: /[0-9]/, text: "At least 1 number" },
  { regex: /[a-z]/, text: "At least 1 lowercase letter" },
  { regex: /[A-Z]/, text: "At least 1 uppercase letter" },
  { regex: /[!@#$%^&*(),.?":{}|<>]/, text: "At least 1 special character" },
];

export function StaxisNewPasswordForm({ email, otp }: { email: string; otp: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [isVisible, setIsVisible] = useState(false);
  const [isConfirmVisible, setConfirmVisible] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<NewPasswordSchemaType>({
    resolver: zodResolver(NewPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "", otp, email },
  });

  const password = watch("newPassword") ?? "";
  const strength = REQUIREMENTS.map((r) => ({ met: r.regex.test(password), text: r.text }));
  const strengthScore = useMemo(() => strength.filter((r) => r.met).length, [strength]);
  const strengthText =
    strengthScore === 0 ? "Enter a password"
      : strengthScore <= 2 ? "Weak password"
      : strengthScore === 3 ? "Medium password"
      : "Strong password";

  function onSubmit(data: NewPasswordSchemaType) {
    startTransition(async () => {
      try {
        const res = await api.post("/auth/set-new-password", data);
        toast.success(res.data.message);
        router.push(`/new-password/success?email=${data.email}`);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Something went wrong");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input type="hidden" {...register("email")} />
      <input type="hidden" {...register("otp")} />

      <div className="form-group">
        <label className="form-label">
          New password <span className="req">*</span>
        </label>
        <div className="input-wrap">
          <input
            className={`form-input${errors.newPassword ? " has-error" : ""}`}
            type={isVisible ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a strong password"
            {...register("newPassword")}
          />
          <button
            type="button"
            className="input-toggle"
            onClick={() => setIsVisible((v) => !v)}
            aria-label="Toggle password visibility"
          >
            {isVisible ? <IconEyeOff size={16} /> : <IconEye size={16} />}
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
        <label className="form-label">
          Confirm password <span className="req">*</span>
        </label>
        <div className="input-wrap">
          <input
            className={`form-input${errors.confirmPassword ? " has-error" : ""}`}
            type={isConfirmVisible ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            {...register("confirmPassword")}
          />
          <button
            type="button"
            className="input-toggle"
            onClick={() => setConfirmVisible((v) => !v)}
            aria-label="Toggle password visibility"
          >
            {isConfirmVisible ? <IconEyeOff size={16} /> : <IconEye size={16} />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="form-error">{errors.confirmPassword.message}</p>
        )}
      </div>

      <button type="submit" className="submit-btn" disabled={pending}>
        {pending ? "Updating…" : "Set new password"}
      </button>
    </form>
  );
}
