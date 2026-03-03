"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useTransition } from "react";
import { IconMail, IconSend } from "@tabler/icons-react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import {
  ForgotPasswordSchema,
  ForgotPasswordSchemaType,
} from "@/lib/zodSchema";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";
import { useAuth } from "@/store/useAuth";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { SmallLogo } from "@/components/Logo";

export function ForgotPasswordForm() {
  const router = useRouter();
  const setUser = useAuth((s) => s.setUser);

  const [pending, startTransition] = useTransition();

  const form = useForm<ForgotPasswordSchemaType>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  function onSubmit(data: ForgotPasswordSchemaType) {
    startTransition(async () => {
      try {
        const res = await api.post("/auth/forgot-password", data);
        setUser(res?.data?.user);
        toast.success(res?.data?.message);
        router.replace(`/verify-code?email=${data?.email}`);
      } catch (error: any) {
        toast.error(
          error?.response?.data?.message || "Oops! An error occurred",
        );
      }
    });
  }

  return (
    <Card className="border-none shadow-2xl overflow-hidden bg-white dark:bg-card">
      <CardContent className="space-y-10 py-6">
        <div className="space-y-3 text-center">
          <Link
            href="/"
            className="flex items-center justify-center hover:text-primary text-slate-900 dark:text-white mb-4"
          >
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center font-bold text-xl">
              <SmallLogo />
            </div>
            <span className="text-2xl font-bold">Reset Password</span>
          </Link>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Enter your email address and we'll send you a verification code to
              reset your password.
            </p>
          </div>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input placeholder="example@lagelu.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? (
                <Loader text="Sending..." />
              ) : (
                <>
                  <IconSend />
                  Send code
                </>
              )}
            </Button>
            <Separator />
            <p className="text-center text-sm text-muted-foreground">
              Remember password?{" "}
              <Link
                href="/auth"
                className="hover:underline text-primary font-medium"
              >
                Login
              </Link>
            </p>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
