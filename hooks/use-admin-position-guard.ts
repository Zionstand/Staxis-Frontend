"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/useAuth";

/**
 * Redirects to /a/dashboard if the logged-in admin's position is not in
 * the allowedPositions list. Call at the top of restricted admin pages.
 *
 * @example
 * useAdminPositionGuard(["SUPER_ADMIN", "ADMIN"])
 */
export function useAdminPositionGuard(allowedPositions: string[]) {
  const { user, _hasHydrated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!user?.adminPosition) return;
    if (!allowedPositions.includes(user.adminPosition)) {
      router.replace("/a/dashboard");
    }
  }, [user, _hasHydrated, router]);

  const allowed =
    !_hasHydrated ||
    !user?.adminPosition ||
    allowedPositions.includes(user.adminPosition);

  return { allowed };
}
