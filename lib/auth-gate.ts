/**
 * Route prefixes that require an authenticated session cookie (`accessToken` or
 * `refreshToken`) before client bundles mount.
 *
 * Public marketing pages, auth screens, API routes, and guest magic-link routes
 * (`/on-demand/quote/*`, `/on-demand/track/*`, `/checkout`) are intentionally
 * excluded.
 */
export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/a",
  "/onboarding",
  "/billing",
  "/support",
  "/services",
  "/it-manager",
  "/settings",
  "/analytics",
] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Computes the `/auth?next=...` redirect destination for an unauthenticated
 * request to a protected route, or returns `null` if the route is public or
 * auth cookies are present.
 */
export function getAuthRedirectUrl(params: {
  pathname: string;
  search: string;
  hasAccessToken: boolean;
  hasRefreshToken: boolean;
}): string | null {
  if (!isProtectedPath(params.pathname)) return null;
  if (params.hasAccessToken || params.hasRefreshToken) return null;

  const nextTarget = `${params.pathname}${params.search}`;
  return `/auth?next=${encodeURIComponent(nextTarget)}`;
}
