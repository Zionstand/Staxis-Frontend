import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL!;
const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL!;
const REDIRECT_URI = `${FRONTEND_URL}/api/auth/callback/google`;

const IS_PROD = process.env.NODE_ENV === "production";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(new URL("/auth?error=google_cancelled", req.url));
  }

  try {
    const backendRes = await fetch(`${BACKEND_URL}/auth/google/exchange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, redirectUri: REDIRECT_URI }),
    });

    if (!backendRes.ok) {
      const err = await backendRes.json().catch(() => ({}));
      const message = (err as any)?.message ?? "google_error";
      return NextResponse.redirect(
        new URL(`/auth?error=${encodeURIComponent(message)}`, req.url),
      );
    }

    const { user, access_token, refresh_token } = await backendRes.json();

    const destination =
      user?.role === "ADMIN"
        ? "/a/dashboard"
        : user?.onboardingCompleted === false
          ? "/onboarding"
          : "/dashboard";

    // Redirect to an intermediate client page that hydrates the Zustand store
    // before sending the user to their final destination.
    const completeUrl = new URL("/auth/google/complete", req.url);
    completeUrl.searchParams.set("dest", destination);

    const response = NextResponse.redirect(completeUrl);

    // In production the frontend (staxis.zionstand.com) and backend
    // (api-staxis.zionstand.com) are on different subdomains. Setting
    // Domain=.zionstand.com makes these cookies visible to all subdomains,
    // so the backend receives them on subsequent API calls.
    //
    // This MUST match the backend's COOKIE_DOMAIN. A cookie's domain is part of
    // its identity, so if the two disagree the browser ends up holding two
    // cookies named `accessToken`; only the first reaches cookie-parser, and
    // neither side can delete the other's. That reads to the user as "I log in
    // and get bounced straight back to the login page", fixable only by
    // clearing site data. Same env var, both sides — don't hardcode either one.
    const COOKIE_DOMAIN =
      process.env.COOKIE_DOMAIN || (IS_PROD ? ".zionstand.com" : undefined);

    const cookieOptions = {
      httpOnly: true,
      secure: IS_PROD,
      sameSite: (IS_PROD ? "none" : "lax") as "none" | "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
      domain: COOKIE_DOMAIN,
    };

    // Set the auth cookies directly — reliable and avoids header parsing hacks
    response.cookies.set("accessToken", access_token, cookieOptions);
    response.cookies.set("refreshToken", refresh_token, cookieOptions);

    // Set a short-lived, readable cookie so the client page can hydrate Zustand
    response.cookies.set("_g_user", JSON.stringify(user), {
      httpOnly: false,
      secure: IS_PROD,
      sameSite: (IS_PROD ? "none" : "lax") as "none" | "lax",
      path: "/",
      maxAge: 60, // 60 seconds — only needed for one page load
      domain: COOKIE_DOMAIN,
    });

    return response;
  } catch {
    return NextResponse.redirect(new URL("/auth?error=google_error", req.url));
  }
}
