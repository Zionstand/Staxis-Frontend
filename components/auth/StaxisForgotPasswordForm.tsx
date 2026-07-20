"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { ForgotPasswordSchema, ForgotPasswordSchemaType } from "@/lib/zodSchema";
import api from "@/lib/api";
import { env } from "@/lib/env";
import { useAuth } from "@/store/useAuth";

export function StaxisForgotPasswordForm() {
  const router = useRouter();
  const setUser = useAuth((s) => s.setUser);

  const [pending, startTransition] = useTransition();
  const turnstileRef = useRef<TurnstileInstance>(null);
  const [turnstileToken, setTurnstileToken] = useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordSchemaType>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function onSubmit(data: ForgotPasswordSchemaType) {
    if (!turnstileToken) {
      toast.error("Please wait for the security check to complete.");
      return;
    }
    startTransition(async () => {
      try {
        const res = await api.post("/auth/forgot-password", { ...data, turnstileToken });
        setUser(res?.data?.user);
        toast.success(res?.data?.message);
        router.replace(`/verify-code?email=${data?.email}`);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        toast.error(error?.response?.data?.message || "Oops! An error occurred");
        turnstileRef.current?.reset();
        setTurnstileToken("");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="form-group">
        <label className="form-label">
          Email address <span className="req">*</span>
        </label>
        <input
          className={`form-input${errors.email ? " has-error" : ""}`}
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          {...register("email")}
        />
        {errors.email && <p className="form-error">{errors.email.message}</p>}
        <p className="form-hint">
          We&apos;ll send a 6-digit verification code to this address.
        </p>
      </div>

      <div className="turnstile-slot">
        <Turnstile
          ref={turnstileRef}
          siteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          onSuccess={setTurnstileToken}
          onExpire={() => setTurnstileToken("")}
          onError={() => setTurnstileToken("")}
        />
      </div>

      <button type="submit" className="submit-btn" disabled={pending}>
        {pending ? "Sending code…" : "Send verification code"}
      </button>
    </form>
  );
}
