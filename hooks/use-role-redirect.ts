import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User } from "@/store/useAuth";

/** ✅ Hook version (auto-redirect when needed) */
export function useRoleRedirect(user: User) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (
      !user ||
      !pathname.startsWith("/auth") ||
      pathname === "/auth/google/complete"
    ) {
      return;
    }

    const path = getDashboardPath(user);
    if (pathname !== path) {
      router.replace(path);
    }
  }, [user, pathname, router]);
}

/** ✅ Utility version (imperative redirect for logo click, etc.) */
export function getDashboardPath(
  user: Pick<Exclude<User, null>, "role" | "onboardingCompleted"> | null | undefined,
) {
  if (!user) return "/auth";
  if (user.role === "ADMIN") return "/a/dashboard";
  return user.onboardingCompleted === false ? "/onboarding" : "/dashboard";
}
