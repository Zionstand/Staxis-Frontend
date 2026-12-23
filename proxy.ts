import { NextRequest, NextResponse } from "next/server";
import { getAuthRedirectUrl } from "@/lib/auth-gate";

/**
 * Next.js 16 server-side cookie gate.
 *
 * Rejects unauthenticated requests to protected workspace prefixes before any
 * client bundle mounts, redirecting to `/auth?next=...`. Public marketing
 * pages, auth flows, API routes, and guest magic-link pages (`/on-demand/*`,
 * `/checkout`) pass straight through.
 */
export function proxy(request: NextRequest) {
  const accessToken = request.cookies.get("accessToken")?.value?.trim();
  const refreshToken = request.cookies.get("refreshToken")?.value?.trim();

  const redirectPath = getAuthRedirectUrl({
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
    hasAccessToken: Boolean(accessToken),
    hasRefreshToken: Boolean(refreshToken),
  });

  if (redirectPath) {
    return NextResponse.redirect(new URL(redirectPath, request.url), 307);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/a/:path*",
    "/onboarding/:path*",
    "/billing/:path*",
    "/support/:path*",
    "/services/:path*",
    "/it-manager/:path*",
    "/settings/:path*",
    "/analytics/:path*",
  ],
};
