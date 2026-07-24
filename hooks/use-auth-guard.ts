"use client";

import { useEffect } from "react";
import { useAuth } from "@/store/useAuth";
import { useRouter, usePathname } from "next/navigation";
import { getDashboardPath } from "./use-role-redirect";

export function useAuthGuard() {
  const { user, _hasHydrated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!_hasHydrated) return;

    // Not logged in / session expired → send to auth page.
    // Hard redirect (not router.push): this must be as bulletproof as the
    // axios interceptor's redirect in lib/api.ts. A soft client-side push
    // here was silently failing to move users off a dead session on some
    // navigations (e.g. typing the dashboard URL directly), leaving them
    // stuck on the AppLoading screen indefinitely.
    if (!user) {
      window.location.assign("/auth");
      return;
    }

    const isAdminArea = pathname.startsWith("/a");
    // Paths accessible by both admins and clients
    const isSharedPath = pathname.startsWith("/settings");

    // Client trying to access admin area
    if (isAdminArea && user.role !== "ADMIN") {
      router.push(getDashboardPath(user));
      return;
    }

    // Admin trying to access client area (shared paths are exempt)
    if (!isAdminArea && !isSharedPath && user.role === "ADMIN") {
      router.push("/a/dashboard");
    }
  }, [user, _hasHydrated, router, pathname]);

  return {
    user,
    isReady: _hasHydrated && !!user,
  };
}
