"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { IconEye, IconEyeClosed } from "@tabler/icons-react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { toast } from "sonner";
import Link from "next/link";
import { LoginSchema, LoginSchemaType } from "@/lib/zodSchema";
import { useAuth } from "@/store/useAuth";
import { postData } from "@/lib/api";
import { env } from "@/lib/env";
import { PENDING_CHECKOUT_KEY } from "@/lib/pricing";

/**
 * Login form — STAXIS-styled fields wrapping the EXACT existing auth logic
 * (react-hook-form + zod, Cloudflare Turnstile, POST /auth/login, setUser, and
 * the same role/onboarding routing as the original LoginForm). Presentation
 * only was rebuilt; the flow is unchanged.
 */
export function StaxisLoginForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [pending, startTransition] = useTransition();
  const turnstileRef = useRef<TurnstileInstance>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [showPw, setShowPw] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginSchemaType) => {
    if (!turnstileToken) {
      toast.error("Please wait for the security check to complete.");
      return;
    }
    startTransition(async () => {
      try {
        const data = await postData<{ user: any }>("/auth/login", {
          ...values,
          turnstileToken,
        });
        setUser(data.user);
        toast.success(`Welcome back, ${data.user?.firstName}!`);
        const hasPendingCheckout =
          typeof window !== "undefined" &&
          !!localStorage.getItem(PENDING_CHECKOUT_KEY);
        if (data.user?.role !== "ADMIN" && hasPendingCheckout) {
          router.push("/checkout");
        } else if (
          data.user?.role !== "ADMIN" &&
          data.user?.onboardingCompleted === false
        ) {
          router.push("/onboarding");
        } else {
          router.push(
            data.user?.role === "ADMIN" ? "/a/dashboard" : "/dashboard",
          );
        }
      } catch (err: any) {
        const message =
          err?.response?.data?.message ?? "Login failed. Please try again.";
        toast.error(Array.isArray(message) ? message[0] : message);
        turnstileRef.current?.reset();
        setTurnstileToken("");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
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
        {pending ? "Signing in…" : "Sign in →"}
      </button>
    </form>
  );
}
