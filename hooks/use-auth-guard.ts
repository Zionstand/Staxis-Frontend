"use client";

import { useEffect } from "react";
import { useAuth } from "@/store/useAuth";
import { useRouter, usePathname } from "next/navigation";

export function useAuthGuard() {
  const { user, _hasHydrated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!_hasHydrated) return;

    // Not logged in → send to auth page
    if (!user) {
      router.push("/auth");
      return;
    }

    const isAdminArea = pathname.startsWith("/a");

    // Client trying to access admin area
    if (isAdminArea && user.role !== "ADMIN") {
      router.push("/dashboard");
      return;
    }

    // Admin trying to access client area
    if (!isAdminArea && user.role === "ADMIN") {
      router.push("/a/dashboard");
    }
  }, [user, _hasHydrated, router, pathname]);

  return {
    user,
    isReady: _hasHydrated && !!user,
  };
}
