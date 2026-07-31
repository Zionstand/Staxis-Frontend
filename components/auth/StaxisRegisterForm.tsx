"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { IconEye, IconEyeClosed, IconCheck, IconX } from "@tabler/icons-react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { toast } from "sonner";
import Link from "next/link";
import { RegisterSchema, RegisterSchemaType } from "@/lib/zodSchema";
import { useAuth } from "@/store/useAuth";
import { postData } from "@/lib/api";
import { env } from "@/lib/env";
import { PENDING_CHECKOUT_KEY } from "@/lib/pricing";

/**
 * Onboarding (register) form — STAXIS-styled fields wrapping the EXACT existing
 * register logic (react-hook-form + zod RegisterSchema, password strength,
 * Turnstile, POST /auth/register, setUser, then push into /onboarding). The
 * phone field is a plain input validated by the same schema regex rather than
 * the shadcn phone widget; the submitted value is identical.
 */
const PW_REQS = [
  { regex: /.{8,}/, text: "At least 8 characters" },
  { regex: /[0-9]/, text: "At least 1 number" },
  { regex: /[a-z]/, text: "At least 1 lowercase letter" },
  { regex: /[A-Z]/, text: "At least 1 uppercase letter" },
  { regex: /[!@#$%^&*(),.?":{}|<>]/, text: "At least 1 special character" },
];

export function StaxisRegisterForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [pending, startTransition] = useTransition();
  const turnstileRef = useRef<TurnstileInstance>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      phoneNumber: "",
    },
  });

  const password = watch("password") ?? "";
  const strength = PW_REQS.map((r) => ({ met: r.regex.test(password), text: r.text }));
  const score = useMemo(() => strength.filter((s) => s.met).length, [strength]);
  const strengthText =
    score === 0
      ? "Enter a password"
      : score <= 2
        ? "Weak password"
        : score === 3
          ? "Medium password"
          : "Strong password";

  const onSubmit = (values: RegisterSchemaType) => {
    if (!turnstileToken) {
      toast.error("Please wait for the security check to complete.");
      return;
    }
    startTransition(async () => {
      try {
        const data = await postData<{ user: any }>("/auth/register", {
          ...values,
          turnstileToken,
        });
        setUser(data.user);
        const hasPendingCheckout =
          typeof window !== "undefined" &&
          !!localStorage.getItem(PENDING_CHECKOUT_KEY);
        if (hasPendingCheckout) {
          toast.success("Account created! Let's finish your payment.");
          router.push("/checkout");
        } else {
          toast.success("Account created! Let's set up your profile.");
          router.push("/onboarding");
        }
      } catch (err: any) {
        const message =
          err?.response?.data?.message ??
          "Registration failed. Please try again.";
        toast.error(Array.isArray(message) ? message[0] : message);
        turnstileRef.current?.reset();
        setTurnstileToken("");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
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
          {...register("email")}
        />
        {errors.email && <div className="form-error">{errors.email.message}</div>}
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
                style={{ width: `${(score / 5) * 100}%` }}
              />
            </div>
            <div className="pw-label">{strengthText}. Must contain:</div>
            <ul className="pw-reqs">
              {strength.map((r) => (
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
          I agree to the{" "}
          <Link href="/terms">Terms of Service</Link> and{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </span>
      </label>
      {errors.acceptTerms && (
        <div className="form-error">{errors.acceptTerms.message}</div>
      )}

      <div className="turnstile-slot">
        <Turnstile
          ref={turnstileRef}
          siteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          onSuccess={setTurnstileToken}
          onExpire={() => setTurnstileToken("")}
          options={{ theme: "auto" }}
        />
      </div>

      <button
        type="submit"
        className="submit-btn"
        disabled={pending || !turnstileToken}
      >
        {pending ? "Creating account…" : "Create account →"}
      </button>
    </form>
  );
}
