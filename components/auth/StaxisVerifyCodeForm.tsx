"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { VerifyCodeSchema, VerifyCodeSchemaType } from "@/lib/zodSchema";
import api from "@/lib/api";

export function StaxisVerifyCodeForm({ email }: { email: string }) {
  const router = useRouter();

  const [pending, startTransition] = useTransition();
  const [resendPending, startResendTransition] = useTransition();
  const [timeLeft, setTimeLeft] = useState(20);
  const [isCounting, setIsCounting] = useState(true);

  useEffect(() => {
    if (!isCounting) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsCounting(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isCounting]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyCodeSchemaType>({
    resolver: zodResolver(VerifyCodeSchema),
    defaultValues: { email, otp: "" },
  });

  function onSubmit(data: VerifyCodeSchemaType) {
    startTransition(async () => {
      try {
        const res = await api.post("/auth/verify-code", data);
        toast.success(res.data.message);
        router.replace(`/new-password?email=${data.email}&otp=${data.otp}`);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Something went wrong");
      }
    });
  }

  const handleResendCode = () => {
    startResendTransition(async () => {
      try {
        const res = await api.post("/auth/forgot-password", { email });
        toast.success(res.data.message);
        setTimeLeft(180);
        setIsCounting(true);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        toast.error(error?.response?.data?.message || "Failed to resend code");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input type="hidden" {...register("email")} />

      <div className="form-group">
        <label className="form-label">
          Verification code <span className="req">*</span>
        </label>
        <input
          className={`form-input${errors.otp ? " has-error" : ""}`}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          style={{
            fontFamily: "var(--f-mono)",
            fontSize: 22,
            letterSpacing: "0.4em",
            textAlign: "center",
          }}
          {...register("otp")}
        />
        {errors.otp && <p className="form-error">{errors.otp.message}</p>}
        <p className="form-hint">
          Sent to <b>{email}</b>. The code expires shortly — check spam if it hasn&apos;t arrived.
        </p>
      </div>

      <button type="submit" className="submit-btn" disabled={pending}>
        {pending ? "Verifying…" : "Verify code"}
      </button>

      <div
        style={{
          marginTop: 18,
          textAlign: "center",
          fontSize: 13,
          color: "var(--text-2)",
        }}
      >
        {isCounting ? (
          <>
            Didn&apos;t get it? Resend in{" "}
            <b style={{ fontFamily: "var(--f-mono)", color: "var(--text)" }}>
              {formatTime(timeLeft)}
            </b>
          </>
        ) : (
          <>
            Didn&apos;t get the code?{" "}
            <button
              type="button"
              onClick={handleResendCode}
              disabled={resendPending}
              style={{
                color: "var(--signal)",
                fontWeight: 500,
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
              }}
            >
              {resendPending ? "Resending…" : "Resend it"}
            </button>
          </>
        )}
      </div>
    </form>
  );
}
