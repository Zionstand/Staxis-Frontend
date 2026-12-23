export const GOOGLE_OAUTH_STATE_COOKIE = "_g_oauth_state";
export const GOOGLE_OAUTH_NEXT_COOKIE = "_g_oauth_next";

/**
 * Single canonical redirect_uri derivation shared by `/api/auth/google/start`
 * and `/api/auth/callback/google` so initiation and token exchange never diverge.
 */
export function getGoogleOAuthRedirectUri(requestOrigin: string): string {
  const base = (process.env.NEXT_PUBLIC_FRONTEND_URL || requestOrigin).replace(
    /\/+$/,
    "",
  );
  return `${base}/api/auth/callback/google`;
}
