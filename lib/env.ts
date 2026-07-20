import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {},
  client: {
    NEXT_PUBLIC_BACKEND_URL: z.string().url(),
    NEXT_PUBLIC_FRONTEND_URL: z.string().url(),
    NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS: z.string().min(1),
    NEXT_PUBLIC_SUPPORT_PHONE_NUMBER: z.string().min(1),
    NEXT_PUBLIC_PAYSTACK_KEY: z.string().min(1),
    NEXT_PUBLIC_MAKE_AUDIT_WEBHOOK_URL: z.string().url().optional(),
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().min(1),
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1),
    // Brandfetch Logo Link client ID. Publishable by design — Brandfetch's own
    // docs embed it in <img> tags. Optional so a missing key degrades the
    // provider logo strip to its fallback chips instead of throwing at boot
    // and taking the whole app down.
    NEXT_PUBLIC_BRANDFETCH_CLIENT_ID: z.string().min(1).optional(),
  },
  experimental__runtimeEnv: {
    NEXT_PUBLIC_PAYSTACK_KEY: process.env.NEXT_PUBLIC_PAYSTACK_KEY,
    NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL,
    NEXT_PUBLIC_FRONTEND_URL: process.env.NEXT_PUBLIC_FRONTEND_URL,
    NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS:
      process.env.NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS,
    NEXT_PUBLIC_SUPPORT_PHONE_NUMBER:
      process.env.NEXT_PUBLIC_SUPPORT_PHONE_NUMBER,
    NEXT_PUBLIC_MAKE_AUDIT_WEBHOOK_URL:
      process.env.NEXT_PUBLIC_MAKE_AUDIT_WEBHOOK_URL,
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_BRANDFETCH_CLIENT_ID:
      process.env.NEXT_PUBLIC_BRANDFETCH_CLIENT_ID,
  } as Record<string, string | undefined>,
});
