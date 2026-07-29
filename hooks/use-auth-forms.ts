"use client";

import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useMemo,
  useRef,
  useState,
  useTransition,
  type FormEventHandler,
  type RefObject,
} from "react";
import { useRouter } from "next/navigation";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { toast } from "sonner";
import {
  LoginSchema,
  RegisterSchema,
  type LoginSchemaType,
  type RegisterSchemaType,
} from "@/lib/zodSchema";
import { useAuth } from "@/store/useAuth";
import { postData } from "@/lib/api";

/**
 * The login/register logic, lifted out of `StaxisLoginForm` / `StaxisRegisterForm`
 * so a second presentation can reuse it verbatim.
 *
 * There are now two skins over these flows: the full-page `/auth` screens
 * (`.staxis-auth` CSS) and the compact shadcn-based forms inside the marketing
 * checkout modal. Only markup differs — routing, Turnstile handling, toasts and
 * the API calls must stay identical, which is exactly what living here buys us.
 */

/** The Turnstile wiring every form repeats. */
export type TurnstileBinding = {
  ref: RefObject<TurnstileInstance | null>;
  token: string;
  /** Passed straight to <Turnstile onSuccess>. */
  onVerify: (token: string) => void;
  /** Passed straight to <Turnstile onExpire>. */
  onExpire: () => void;
  /** True until the visitor has a live token — gate the submit button on this. */
  isPending: boolean;
};

function useTurnstile(): TurnstileBinding & { reset: () => void } {
  const ref = useRef<TurnstileInstance>(null);
  const [token, setToken] = useState("");
  return {
    ref,
    token,
    onVerify: setToken,
    onExpire: () => setToken(""),
    isPending: !token,
    reset: () => {
      ref.current?.reset();
      setToken("");
    },
  };
}

/** Normalises the backend's `message`, which is sometimes an array of strings. */
function apiMessage(err: any, fallback: string): string {
  const message = err?.response?.data?.message ?? fallback;
  return Array.isArray(message) ? message[0] : message;
}

// ── Login ──────────────────────────────────────────────────────────────────

export type LoginFormApi = {
  form: UseFormReturn<LoginSchemaType>;
  submit: FormEventHandler<HTMLFormElement>;
  pending: boolean;
  turnstile: TurnstileBinding;
};

export function useLoginForm({
  onSuccess,
}: {
  /**
   * Called instead of navigating away, so the form can be embedded where the
   * visitor should stay put — the checkout modal continues to payment rather
   * than bouncing them to the dashboard. Omit it and it routes by role.
   */
  onSuccess?: (user: any) => void;
} = {}): LoginFormApi {
  const router = useRouter();
  const { setUser } = useAuth();
  const [pending, startTransition] = useTransition();
  const turnstile = useTurnstile();

  const form = useForm<LoginSchemaType>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginSchemaType) => {
    if (!turnstile.token) {
      toast.error("Please wait for the security check to complete.");
      return;
    }
    startTransition(async () => {
      try {
        const data = await postData<{ user: any }>("/auth/login", {
          ...values,
          turnstileToken: turnstile.token,
        });
        setUser(data.user);
        toast.success(`Welcome back, ${data.user?.firstName}!`);
        if (onSuccess) {
          onSuccess(data.user);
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
        toast.error(apiMessage(err, "Login failed. Please try again."));
        turnstile.reset();
      }
    });
  };

  return { form, submit: form.handleSubmit(onSubmit), pending, turnstile };
}

// ── Register ───────────────────────────────────────────────────────────────

/** Mirrors RegisterSchema's password refinements — keep the two in step. */
export const PASSWORD_RULES = [
  { regex: /.{8,}/, text: "At least 8 characters" },
  { regex: /[0-9]/, text: "At least 1 number" },
  { regex: /[a-z]/, text: "At least 1 lowercase letter" },
  { regex: /[A-Z]/, text: "At least 1 uppercase letter" },
  { regex: /[!@#$%^&*(),.?":{}|<>]/, text: "At least 1 special character" },
];

export type PasswordStrength = {
  /** One entry per rule, in PASSWORD_RULES order. */
  checks: { met: boolean; text: string }[];
  /** How many rules are satisfied, 0–5. */
  score: number;
  /** "Weak password", "Strong password", … */
  label: string;
};

export type RegisterFormApi = {
  form: UseFormReturn<RegisterSchemaType>;
  submit: FormEventHandler<HTMLFormElement>;
  pending: boolean;
  turnstile: TurnstileBinding;
  password: string;
  strength: PasswordStrength;
};

export function useRegisterForm({
  onSuccess,
}: {
  /**
   * Called instead of routing to /onboarding. A brand-new account still has to
   * finish onboarding before it can be billed, so the checkout modal uses this
   * to hand off deliberately rather than to skip the step.
   */
  onSuccess?: (user: any) => void;
} = {}): RegisterFormApi {
  const router = useRouter();
  const { setUser } = useAuth();
  const [pending, startTransition] = useTransition();
  const turnstile = useTurnstile();

  const form = useForm<RegisterSchemaType>({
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

  const password = form.watch("password") ?? "";
  const strength = useMemo<PasswordStrength>(() => {
    const checks = PASSWORD_RULES.map((r) => ({
      met: r.regex.test(password),
      text: r.text,
    }));
    const score = checks.filter((c) => c.met).length;
    return {
      checks,
      score,
      label:
        score === 0
          ? "Enter a password"
          : score <= 2
            ? "Weak password"
            : score === 3
              ? "Medium password"
              : score === 4
                ? "Good password"
                : "Strong password",
    };
  }, [password]);

  const onSubmit = (values: RegisterSchemaType) => {
    if (!turnstile.token) {
      toast.error("Please wait for the security check to complete.");
      return;
    }
    startTransition(async () => {
      try {
        const data = await postData<{ user: any }>("/auth/register", {
          ...values,
          turnstileToken: turnstile.token,
        });
        setUser(data.user);
        const hasPendingCheckout =
          typeof window !== "undefined" &&
          !!localStorage.getItem("care_pending_checkout");
        toast.success(
          hasPendingCheckout
            ? "Account created! Let's set up your profile before checkout."
            : "Account created! Let's set up your profile.",
        );
        if (onSuccess) {
          onSuccess(data.user);
        } else {
          router.push("/onboarding");
        }
      } catch (err: any) {
        toast.error(apiMessage(err, "Registration failed. Please try again."));
        turnstile.reset();
      }
    });
  };

  return {
    form,
    submit: form.handleSubmit(onSubmit),
    pending,
    turnstile,
    password,
    strength,
  };
}
