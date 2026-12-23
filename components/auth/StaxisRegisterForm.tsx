"use client";

import { useState } from "react";
import { IconEye, IconEyeClosed, IconCheck, IconX } from "@tabler/icons-react";
import { Turnstile } from "@marsidev/react-turnstile";
import Link from "next/link";
import { env } from "@/lib/env";
import { useRegisterForm } from "@/hooks/use-auth-forms";

/**
 * Register form — STAXIS-styled fields over the shared `useRegisterForm` flow
 * (react-hook-form + zod RegisterSchema, password strength, Turnstile,
 * POST /auth/register, setUser, then push into /onboarding). The phone field is
 * a plain input validated by the same schema regex rather than the shadcn phone
 * widget; the submitted value is identical.
 *
 * Depends on the `.form-*` classes in `app/(auth)/auth.css` — see the note on
 * `StaxisLoginForm` about the checkout modal's separate skin.
 */
export function StaxisRegisterForm({
  onSuccess,
  onEmailFocus,
}: {
  /** See `useRegisterForm` — replaces the push into /onboarding. */
  onSuccess?: (user: any) => void;
  /** Optional hook to warm the API once the user begins interacting. */
  onEmailFocus?: () => void;
} = {}) {
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const {
    form: {
      register,
      formState: { errors },
    },
    submit,
    pending,
    turnstile,
    password,
    strength,
  } = useRegisterForm({ onSuccess });

  return (
    <form onSubmit={submit} noValidate>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="firstName">
            First name <span className="req">*</span>
          </label>
          <input
            id="firstName"
            className={`form-input${errors.firstName ? " has-error" : ""}`}
            placeholder="John"
            autoComplete="given-name"
            {...register("firstName")}
          />
          {errors.firstName && (
            <div className="form-error">{errors.firstName.message}</div>
          )}
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="lastName">
            Last name <span className="req">*</span>
          </label>
          <input
            id="lastName"
            className={`form-input${errors.lastName ? " has-error" : ""}`}
            placeholder="Doe"
            autoComplete="family-name"
            {...register("lastName")}
          />
          {errors.lastName && (
            <div className="form-error">{errors.lastName.message}</div>
          )}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="email">
          Email address <span className="req">*</span>
        </label>
        <input
          id="email"
          type="email"
          className={`form-input${errors.email ? " has-error" : ""}`}
          placeholder="you@company.com"
          autoComplete="email"
          onFocus={onEmailFocus}
          {...register("email")}
        />
        {errors.email && (
          <div className="form-error">{errors.email.message}</div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="phoneNumber">
          Phone number <span className="req">*</span>
        </label>
        <input
          id="phoneNumber"
          type="tel"
          className={`form-input${errors.phoneNumber ? " has-error" : ""}`}
          placeholder="+2348012345678"
          autoComplete="tel"
          {...register("phoneNumber")}
        />
        {errors.phoneNumber && (
          <div className="form-error">{errors.phoneNumber.message}</div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="password">
          Password <span className="req">*</span>
        </label>
        <div className="input-wrap">
          <input
            id="password"
            type={showPw ? "text" : "password"}
            className={`form-input${errors.password ? " has-error" : ""}`}
            placeholder="Create a password"
            autoComplete="new-password"
            {...register("password")}
          />
          <button
            type="button"
            className="input-toggle"
            aria-label={showPw ? "Hide password" : "Show password"}
            onClick={() => setShowPw((v) => !v)}
          >
            {showPw ? <IconEyeClosed size={18} /> : <IconEye size={18} />}
          </button>
        </div>
        {errors.password && (
          <div className="form-error">{errors.password.message}</div>
        )}
        {password.length > 0 && (
          <div className="pw-strength">
            <div className="pw-bar">
              <div
                className="pw-bar-fill"
                style={{ width: `${(strength.score / 5) * 100}%` }}
              />
            </div>
            <div className="pw-label">{strength.label}. Must contain:</div>
            <ul className="pw-reqs">
              {strength.checks.map((r) => (
                <li key={r.text} className={r.met ? "met" : ""}>
                  {r.met ? <IconCheck size={14} /> : <IconX size={14} />}
                  {r.text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="confirmPassword">
          Confirm password <span className="req">*</span>
        </label>
        <div className="input-wrap">
          <input
            id="confirmPassword"
            type={showConfirm ? "text" : "password"}
            className={`form-input${errors.confirmPassword ? " has-error" : ""}`}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            {...register("confirmPassword")}
          />
          <button
            type="button"
            className="input-toggle"
            aria-label={showConfirm ? "Hide password" : "Show password"}
            onClick={() => setShowConfirm((v) => !v)}
          >
            {showConfirm ? <IconEyeClosed size={18} /> : <IconEye size={18} />}
          </button>
        </div>
        {errors.confirmPassword && (
          <div className="form-error">{errors.confirmPassword.message}</div>
        )}
      </div>

      <label className="terms-row">
        <input type="checkbox" {...register("acceptTerms")} />
        <span>
          I agree to the <Link href="/terms">Terms of Service</Link> and{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </span>
      </label>
      {errors.acceptTerms && (
        <div className="form-error">{errors.acceptTerms.message}</div>
      )}

      <div className="turnstile-slot">
        <Turnstile
          ref={turnstile.ref}
          siteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          onSuccess={turnstile.onVerify}
          onExpire={turnstile.onExpire}
          options={{ theme: "auto" }}
        />
      </div>

      <button
        type="submit"
        className="submit-btn"
        disabled={pending || turnstile.isPending}
      >
        {pending ? "Creating account…" : "Create account →"}
      </button>
    </form>
  );
}
