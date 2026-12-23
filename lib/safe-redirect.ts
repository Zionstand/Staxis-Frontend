const DUMMY_ORIGIN = "http://staxis.local";

/**
 * Validates that a redirect target is a strictly relative internal path.
 * Rejects protocol-relative URLs (`//evil.com`), backslashes (`/\evil.com`),
 * external origins (`https://evil.com`), schemes (`javascript:...`), and
 * control characters/newlines.
 */
export function isSafeInternalPath(path: string | null | undefined): path is string {
  if (typeof path !== "string" || path.length === 0) return false;
  if (path !== path.trim()) return false;
  if (!path.startsWith("/") || path.startsWith("//")) return false;
  if (path.includes("\\")) return false;
  // Reject ASCII control characters (0x00-0x1F, 0x7F) including \r and \n
  if (/[\u0000-\u001f\u007f]/.test(path)) return false;

  try {
    const resolved = new URL(path, DUMMY_ORIGIN);
    if (resolved.origin !== DUMMY_ORIGIN) return false;
    if (!resolved.pathname.startsWith("/")) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns `dest` if it is a safe internal path, otherwise `fallback`.
 */
export function sanitizeInternalRedirect(
  dest: string | null | undefined,
  fallback = "/dashboard",
): string {
  return isSafeInternalPath(dest) ? dest : fallback;
}
