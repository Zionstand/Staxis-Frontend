import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getGoogleOAuthRedirectUri,
  GOOGLE_OAUTH_NEXT_COOKIE,
  GOOGLE_OAUTH_STATE_COOKIE,
} from "@/lib/google-oauth";
import { isSafeInternalPath } from "@/lib/safe-redirect";

const IS_PROD = process.env.NODE_ENV === "production";

export async function GET(request: NextRequest) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) {
    return NextResponse.redirect(
      new URL("/auth?why=google_unavailable", request.url),
    );
  }

  const state = crypto.randomBytes(32).toString("hex");
  const redirectUri = getGoogleOAuthRedirectUri(request.nextUrl.origin);
  const nextParam = request.nextUrl.searchParams.get("next");

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "offline",
    prompt: "select_account",
  });

  const googleUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  const response = NextResponse.redirect(googleUrl);

  const stateCookieOptions = {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 600,
  };

  response.cookies.set(GOOGLE_OAUTH_STATE_COOKIE, state, stateCookieOptions);

  if (isSafeInternalPath(nextParam)) {
    response.cookies.set(
      GOOGLE_OAUTH_NEXT_COOKIE,
      nextParam,
      stateCookieOptions,
    );
  } else {
    response.cookies.set(GOOGLE_OAUTH_NEXT_COOKIE, "", {
      ...stateCookieOptions,
      maxAge: 0,
    });
  }

  return response;
}
