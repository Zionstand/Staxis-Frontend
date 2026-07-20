"use client";

import { useAuth } from "@/store/useAuth";
import { toast } from "sonner";
import { useEffect } from "react";
import { useRoleRedirect } from "@/hooks/use-role-redirect";

/**
 * Every auth screen is now a full-bleed split screen (see
 * components/auth/StaxisAuthShell.tsx + `.staxis-auth` in auth.css), so this
 * layout no longer wraps children in a centered container. The old
 * `PageGradient` backdrop went with it.
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  useRoleRedirect(user);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("unauthenticated") === "true") {
        toast.error("Your session has expired. Please log in again.");
      }
      if (params.get("logout") === "true") {
        toast.success("You've been logged out successfully.");
      }
    }
  }, []);

  return <>{children}</>;
}
