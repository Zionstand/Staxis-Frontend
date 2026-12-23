/**
 * Optional Sentry exception helper. Strictly a no-op when
 * `NEXT_PUBLIC_SENTRY_DSN` is unset so zero-DSN deployments incur no runtime
 * overhead or network calls.
 */
export function captureClientException(error: unknown): void {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  import("@sentry/nextjs")
    .then((Sentry) => {
      Sentry.captureException(error);
    })
    .catch(() => {});
}
