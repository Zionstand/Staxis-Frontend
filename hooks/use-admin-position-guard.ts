"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/useAuth";

/**
 * Redirects to /a/dashboard (or /auth when unauthenticated) if the logged-in
 * admin's position is missing or not in `allowedPositions`. Fails closed until
 * auth state has hydrated and an explicit allowed position is verified.
 *
 * Callers must gate data-fetching effects on `if (!allowed) return;`.
 *
 * @example
 * const { allowed } = useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"]);
 */
export function useAdminPositionGuard(allowedPositions: readonly string[]) {
  const { user, _hasHydrated } = useAuth();
  const router = useRouter();

  const allowedKey = allowedPositions.join(",");
  const allowedSet = useMemo(
    () => new Set(allowedKey ? allowedKey.split(",") : []),
    [allowedKey],
  );

  const allowed = Boolean(
    _hasHydrated &&
      user?.adminPosition &&
      allowedSet.has(user.adminPosition),
  );

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!user) {
      router.replace("/auth");
      return;
    }
    if (!user.adminPosition || !allowedSet.has(user.adminPosition)) {
      router.replace("/a/dashboard");
    }
  }, [user, _hasHydrated, allowedSet, router]);

  return { allowed };
}
