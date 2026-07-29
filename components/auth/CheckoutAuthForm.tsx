"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Turnstile } from "@marsidev/react-turnstile";
import { IconEye, IconEyeClosed, IconCheck, IconX } from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { env } from "@/lib/env";
import { useLoginForm, useRegisterForm } from "@/hooks/use-auth-forms";

/**
 * The auth forms as they appear *inside the marketing checkout modal*.
 *
 * Same hooks as the `/auth` screens — only the presentation differs. This skin
 * exists because `StaxisLoginForm`'s `.form-*` classes are defined under
 * `.staxis-auth` and therefore render as raw, unstyled browser controls when
 * dropped into `.staxis-marketing`, which is exactly what the modal was doing.
 *
 * Built on the shadcn `Input` / `Label` primitives, but their Tailwind utilities
 * cannot be relied on here: marketing.css is unlayered and resets
 * `.staxis-marketing * { padding: 0; margin: 0 }` and `button { border: none }`,
 * which beats Tailwind's layered utilities in the cascade. The authoritative
 * look therefore lives in `checkout-modal.css` under `.ck-*`, and the primitives
 * are what carry the semantics, data-slots, and a11y wiring.
 *
 * Field ids come from `useId()` — the modal renders inline on a page that
 * already has its own inputs, so hardcoded ids like "email" would collide and
 * break label association.
 */

const FIELD = "ck-input";

/** Error text + the aria wiring that points a field at it. */
function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p className="ck-err" id={id} role="alert">
      {message}
    </p>
  );
}

function PasswordToggle({
  shown,
  onToggle,
}: {
  shown: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="ck-eye"
      aria-label={shown ? "Hide password" : "Show password"}
      onClick={onToggle}
      tabIndex={-1}
    >
      {shown ? (
        <IconEyeClosed size={17} aria-hidden />
      ) : (
        <IconEye size={17} aria-hidden />
      )}
    </button>
  );
}

// ── Sign in ────────────────────────────────────────────────────────────────

export function CheckoutLoginForm({
  onSuccess,
}: {
  onSuccess?: (user: any) => void;
}) {
  const uid = useId();
  const [showPw, setShowPw] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const {
    form: {
      register,
      formState: { errors },
    },
    submit,
    pending,
    turnstile,
  } = useLoginForm({ onSuccess });

  const emailId = `${uid}-email`;
  const pwId = `${uid}-password`;

  return (
    <form onSubmit={submit} noValidate className="ck-form">
      <div className="ck-field">
        <Label htmlFor={emailId} className="ck-label">
          Email address
        </Label>
        <Input
          id={emailId}
          type="email"
          className={FIELD}
          placeholder="you@company.com"
          autoComplete="email"
          autoFocus
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${emailId}-err` : undefined}
          {...register("email")}
        />
        <FieldError id={`${emailId}-err`} message={errors.email?.message} />
      </div>

      <div className="ck-field">
        <div className="ck-label-row">
          <Label htmlFor={pwId} className="ck-label">
            Password
          </Label>
          <Link href="/forgot-password" className="ck-link">
            Forgot password?
          </Link>
        </div>
        <div className="ck-input-wrap">
          <Input
            id={pwId}
            type={showPw ? "text" : "password"}
            className={`${FIELD} ck-input--pw`}
            placeholder="Enter your password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? `${pwId}-err` : undefined}
            onKeyUp={(e) => setCapsLock(e.getModifierState?.("CapsLock") ?? false)}
            {...register("password")}
          />
          <PasswordToggle shown={showPw} onToggle={() => setShowPw((v) => !v)} />
        </div>
        <FieldError id={`${pwId}-err`} message={errors.password?.message} />
        {capsLock && !errors.password && (
          <p className="ck-hint ck-hint--warn">Caps Lock is on.</p>
        )}
      </div>

      <div className="ck-turnstile">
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
        className="ck-submit"
        disabled={pending || turnstile.isPending}
      >
        {pending ? "Signing in…" : "Sign in and continue"}
      </button>
      {turnstile.isPending && !pending && (
        <p className="ck-hint ck-hint--center">Running the security check…</p>
      )}
    </form>
  );
}

// ── Create account ─────────────────────────────────────────────────────────

export function CheckoutRegisterForm({
  onSuccess,
}: {
  onSuccess?: (user: any) => void;
}) {
  const uid = useId();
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

  const id = (name: string) => `${uid}-${name}`;

  return (
    <form onSubmit={submit} noValidate className="ck-form">
      <div className="ck-grid-2">
        <div className="ck-field">
          <Label htmlFor={id("firstName")} className="ck-label">
            First name
          </Label>
          <Input
            id={id("firstName")}
            className={FIELD}
            placeholder="John"
            autoComplete="given-name"
            autoFocus
            aria-invalid={!!errors.firstName}
            {...register("firstName")}
          />
          <FieldError
            id={`${id("firstName")}-err`}
            message={errors.firstName?.message}
          />
        </div>
        <div className="ck-field">
          <Label htmlFor={id("lastName")} className="ck-label">
            Last name
          </Label>
          <Input
            id={id("lastName")}
            className={FIELD}
            placeholder="Doe"
            autoComplete="family-name"
            aria-invalid={!!errors.lastName}
            {...register("lastName")}
          />
          <FieldError
            id={`${id("lastName")}-err`}
            message={errors.lastName?.message}
          />
        </div>
      </div>

      <div className="ck-field">
        <Label htmlFor={id("email")} className="ck-label">
          Work email
        </Label>
        <Input
          id={id("email")}
          type="email"
          className={FIELD}
          placeholder="you@company.com"
          autoComplete="email"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        <FieldError id={`${id("email")}-err`} message={errors.email?.message} />
      </div>

      <div className="ck-field">
        <Label htmlFor={id("phoneNumber")} className="ck-label">
          Phone number
        </Label>
        <Input
          id={id("phoneNumber")}
          type="tel"
          className={FIELD}
          placeholder="+2348012345678"
          autoComplete="tel"
          aria-invalid={!!errors.phoneNumber}
          {...register("phoneNumber")}
        />
        <FieldError
          id={`${id("phoneNumber")}-err`}
          message={errors.phoneNumber?.message}
        />
      </div>

      <div className="ck-field">
        <Label htmlFor={id("password")} className="ck-label">
          Password
        </Label>
        <div className="ck-input-wrap">
          <Input
            id={id("password")}
            type={showPw ? "text" : "password"}
            className={`${FIELD} ck-input--pw`}
            placeholder="Create a password"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          <PasswordToggle shown={showPw} onToggle={() => setShowPw((v) => !v)} />
        </div>
        <FieldError
          id={`${id("password")}-err`}
          message={errors.password?.message}
        />
        {password.length > 0 && (
          <div className="ck-pw">
            <div
              className="ck-pw-bar"
              data-score={strength.score}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={5}
              aria-valuenow={strength.score}
              aria-label="Password strength"
            >
              <span style={{ width: `${(strength.score / 5) * 100}%` }} />
            </div>
            <p className="ck-pw-label">{strength.label}</p>
            <ul className="ck-pw-reqs">
              {strength.checks.map((c) => (
                <li key={c.text} className={c.met ? "met" : ""}>
                  {c.met ? (
                    <IconCheck size={13} aria-hidden />
                  ) : (
                    <IconX size={13} aria-hidden />
                  )}
                  {c.text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="ck-field">
        <Label htmlFor={id("confirmPassword")} className="ck-label">
          Confirm password
        </Label>
        <div className="ck-input-wrap">
          <Input
            id={id("confirmPassword")}
            type={showConfirm ? "text" : "password"}
            className={`${FIELD} ck-input--pw`}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />
          <PasswordToggle
            shown={showConfirm}
            onToggle={() => setShowConfirm((v) => !v)}
          />
        </div>
        <FieldError
          id={`${id("confirmPassword")}-err`}
          message={errors.confirmPassword?.message}
        />
      </div>

      {/* Native checkbox rather than shadcn's Radix one: react-hook-form's
          `register` needs a real input to track, and the Radix root is a
          <button> that marketing.css strips of its border anyway. */}
      <div className="ck-field">
        <label className="ck-check" htmlFor={id("acceptTerms")}>
          <input
            id={id("acceptTerms")}
            type="checkbox"
            aria-invalid={!!errors.acceptTerms}
            {...register("acceptTerms")}
          />
          <span>
            I agree to the <Link href="/terms">Terms of Service</Link> and{" "}
            <Link href="/privacy">Privacy Policy</Link>.
          </span>
        </label>
        <FieldError
          id={`${id("acceptTerms")}-err`}
          message={errors.acceptTerms?.message}
        />
      </div>

      <div className="ck-turnstile">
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
        className="ck-submit"
        disabled={pending || turnstile.isPending}
      >
        {pending ? "Creating account…" : "Create account and continue"}
      </button>
      {turnstile.isPending && !pending && (
        <p className="ck-hint ck-hint--center">Running the security check…</p>
      )}
    </form>
  );
}
