"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { IconEye, IconEyeClosed } from "@tabler/icons-react";
import { LoginSchema, LoginSchemaType } from "@/lib/zodSchema";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/useAuth";
import { toast } from "sonner";
import { postData } from "@/lib/api";
import { Loader } from "@/components/Loader";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { env } from "@/lib/env";

export const LoginForm = () => {
  const router = useRouter();
  const { setUser } = useAuth();

  const [pending, startTransition] = useTransition();
  const turnstileRef = useRef<TurnstileInstance>(null);
  const [turnstileToken, setTurnstileToken] = useState<string>("");

  const form = useForm<LoginSchemaType>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const [isVisible, setIsVisible] = useState<boolean>(false);
  const toggleVisibility = () => setIsVisible((prevState) => !prevState);

  const onSubmit = async (values: LoginSchemaType) => {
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
        if (data.user?.role !== "ADMIN" && data.user?.onboardingCompleted === false) {
          router.push("/onboarding");
        } else {
          router.push(
            data.user?.role === "ADMIN" ? "/a/dashboard" : "/dashboard",
          );
        }
      } catch (err: any) {
        // No `response` means the request never got an HTTP reply — a network
        // failure, server down, or a blocked CORS response. Surface that
        // distinctly so it isn't mistaken for wrong credentials.
        const message = !err?.response
          ? "Can't reach the server. Check your connection and try again."
          : (err.response.data?.message ?? "Login failed. Please try again.");
        toast.error(Array.isArray(message) ? message[0] : message);
        // Reset the widget so the user can get a fresh token on retry
        turnstileRef.current?.reset();
        setTurnstileToken("");
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="name@example.com" className="" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    id="password"
                    className="pe-9"
                    placeholder="••••••••"
                    type={isVisible ? "text" : "password"}
                    {...field}
                  />
                  <Button
                    className="absolute top-[50%] translate-y-[-50%] end-1 text-muted-foreground/80"
                    variant={"ghost"}
                    size="icon"
                    type="button"
                    onClick={toggleVisibility}
                    aria-label={isVisible ? "Hide password" : "Show password"}
                    aria-pressed={isVisible}
                    aria-controls="password"
                  >
                    {isVisible ? (
                      <IconEyeClosed className="size-4" aria-hidden="true" />
                    ) : (
                      <IconEye className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Link
          href="/forgot-password"
          className="inline-block text-sm text-primary hover:underline"
        >
          Forgot password?
        </Link>
        <Turnstile
          ref={turnstileRef}
          siteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          onSuccess={setTurnstileToken}
          onExpire={() => setTurnstileToken("")}
          options={{ theme: "auto" }}
        />
        <Button disabled={pending || !turnstileToken} type="submit" className="w-full">
          {pending ? <Loader text="Signing in..." /> : "Sign in"}
        </Button>
      </form>
    </Form>
  );
};
