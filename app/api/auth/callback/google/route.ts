import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getGoogleOAuthRedirectUri,
  GOOGLE_OAUTH_NEXT_COOKIE,
  GOOGLE_OAUTH_STATE_COOKIE,
} from "@/lib/google-oauth";
import { isSafeInternalPath } from "@/lib/safe-redirect";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL!;
const IS_PROD = process.env.NODE_ENV === "production";
const ACCESS_TOKEN_MAX_AGE = 15 * 60; // 15 minutes (matches backend JWT TTL)
const REFRESH_TOKEN_MAX_AGE = 30 * 24 * 60 * 60; // 30 days

function clearOAuthStateCookies(response: NextResponse) {
  const expired = {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
  response.cookies.set(GOOGLE_OAUTH_STATE_COOKIE, "", expired);
  response.cookies.set(GOOGLE_OAUTH_NEXT_COOKIE, "", expired);
  return response;
}

function statesMatch(a: string | null, b: string | undefined): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const state = searchParams.get("state");
  const cookieState = req.cookies.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;
  const savedNext = req.cookies.get(GOOGLE_OAUTH_NEXT_COOKIE)?.value;

  if (error || !code) {
    return clearOAuthStateCookies(
      NextResponse.redirect(new URL("/auth?error=google_cancelled", req.url)),
    );
  }

  if (!statesMatch(state, cookieState)) {
    return clearOAuthStateCookies(
      NextResponse.redirect(new URL("/auth?why=oauth_state_invalid", req.url)),
    );
  }

  const redirectUri = getGoogleOAuthRedirectUri(req.nextUrl.origin);

  try {
    const backendRes = await fetch(`${BACKEND_URL}/auth/google/exchange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, redirectUri }),
    });

    if (!backendRes.ok) {
      const err = await backendRes.json().catch(() => ({}));
      const message = (err as { message?: string })?.message ?? "google_error";
      return clearOAuthStateCookies(
        NextResponse.redirect(
          new URL(`/auth?error=${encodeURIComponent(message)}`, req.url),
        ),
      );
    }

    const { user, access_token, refresh_token } = await backendRes.json();

    const defaultDestination =
      user?.role === "ADMIN"
        ? "/a/dashboard"
        : user?.onboardingCompleted === false
          ? "/onboarding"
          : "/dashboard";

    // Only honor saved `next` if it is a safe internal path and the user is
    // not required to finish onboarding first (and admins don't get bounced
    // into client routes or vice versa).
    const canUseSavedNext =
      isSafeInternalPath(savedNext) &&
      user?.onboardingCompleted !== false &&
      (user?.role === "ADMIN"
        ? savedNext.startsWith("/a") || savedNext === "/settings"
        : !savedNext.startsWith("/a"));

    const destination = canUseSavedNext ? savedNext : defaultDestination;

    // Redirect to an intermediate client page that hydrates the Zustand store
    // before sending the user to their final destination.
    const completeUrl = new URL("/auth/google/complete", req.url);
    completeUrl.searchParams.set("dest", destination);

    const response = clearOAuthStateCookies(NextResponse.redirect(completeUrl));

    // In production the frontend (staxis.zionstand.com) and backend
    // (api-staxis.zionstand.com) are on different subdomains of zionstand.com
    // (same-site), so sameSite: "lax" with Domain=.zionstand.com sends cookies
    // to both while blocking cross-site CSRF.
    //
    // This MUST match the backend's COOKIE_DOMAIN. A cookie's domain is part of
    // its identity, so if the two disagree the browser ends up holding two
    // cookies named `accessToken`; only the first reaches cookie-parser, and
    // neither side can delete the other's.
    const COOKIE_DOMAIN =
      process.env.COOKIE_DOMAIN || (IS_PROD ? ".zionstand.com" : undefined);

    const baseCookieOptions = {
      httpOnly: true,
      secure: IS_PROD,
      sameSite: "lax" as const,
      path: "/",
      domain: COOKIE_DOMAIN,
    };

    // Set auth cookies with TTLs matching backend JWT expiration
    response.cookies.set("accessToken", access_token, {
      ...baseCookieOptions,
      maxAge: ACCESS_TOKEN_MAX_AGE,
    });
    response.cookies.set("refreshToken", refresh_token, {
      ...baseCookieOptions,
      maxAge: REFRESH_TOKEN_MAX_AGE,
    });

    // Set a short-lived, readable host-only cookie (omit `domain`) so the
    // completion page's `document.cookie = "_g_user=; path=/; max-age=0"`
    // reliably deletes it in both dev and prod.
    response.cookies.set("_g_user", JSON.stringify(user), {
      httpOnly: false,
      secure: IS_PROD,
      sameSite: "lax",
      path: "/",
      maxAge: 60, // 60 seconds — only needed for one page load
    });

    return response;
  } catch {
    return clearOAuthStateCookies(
      NextResponse.redirect(new URL("/auth?error=google_error", req.url)),
    );
  }
}
