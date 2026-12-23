"use client";

import { useState } from "react";
import { IconEye, IconEyeClosed } from "@tabler/icons-react";
import { Turnstile } from "@marsidev/react-turnstile";
import Link from "next/link";
import { env } from "@/lib/env";
import { useLoginForm } from "@/hooks/use-auth-forms";

/**
 * Login form — STAXIS-styled fields over the shared `useLoginForm` flow
 * (react-hook-form + zod, Cloudflare Turnstile, POST /auth/login, setUser, and
 * the same role/onboarding routing as the original LoginForm).
 *
 * This skin depends on the `.form-*` classes in `app/(auth)/auth.css`, so it
 * only renders correctly inside `.staxis-auth`. The checkout modal uses
 * `CheckoutLoginForm` instead — same hook, shadcn primitives.
 */
export function StaxisLoginForm({
  onSuccess,
  onEmailFocus,
}: {
  /** See `useLoginForm` — skips the role-based redirect. */
  onSuccess?: (user: any) => void;
  /** Optional hook to warm the API once the user begins interacting. */
  onEmailFocus?: () => void;
} = {}) {
  const [showPw, setShowPw] = useState(false);
  const {
    form: {
      register,
      formState: { errors },
    },
    submit,
    pending,
    turnstile,
  } = useLoginForm({ onSuccess });

  return (
    <form onSubmit={submit} noValidate>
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
        {errors.email && <div className="form-error">{errors.email.message}</div>}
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
            placeholder="••••••••••"
            autoComplete="current-password"
            {...register("password")}
          />
          <button
            type="button"
            className="input-toggle"
            aria-label={showPw ? "Hide password" : "Show password"}
            onClick={() => setShowPw((v) => !v)}
          >
            {showPw ? (
              <IconEyeClosed size={18} aria-hidden />
            ) : (
              <IconEye size={18} aria-hidden />
            )}
          </button>
        </div>
        {errors.password && (
          <div className="form-error">{errors.password.message}</div>
        )}
      </div>

      <div className="form-check">
        <label>
          <input type="checkbox" defaultChecked /> Remember me for 30 days
        </label>
        <Link href="/forgot-password">Forgot Password?</Link>
      </div>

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
        {pending ? "Signing in…" : "Sign in →"}
      </button>
    </form>
  );
}
