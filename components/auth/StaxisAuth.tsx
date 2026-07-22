"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { StaxisLoginForm } from "./StaxisLoginForm";
import { StaxisRegisterForm } from "./StaxisRegisterForm";
import { env } from "@/lib/env";

const REDIRECT_URI = `${typeof window !== "undefined" ? window.location.origin : ""}/api/auth/callback/google`;

function googleOAuthUrl() {
  const params = new URLSearchParams({
    client_id: env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

/**
 * Wakes the API while the user is still typing.
 *
 * Sign-in felt slow because the first request after an idle spell pays for a
 * cold start — the Node process and, more expensively, the Neon compute
 * endpoint, which scales to zero. `GET /plans` is unauthenticated and does hit
 * the database, so firing it on mount warms both paths in parallel with the
 * user filling in the form, instead of them paying that cost after clicking.
 *
 * Fire-and-forget by design: the response is discarded and any failure is
 * ignored, so this can never affect whether sign-in works.
 */
function useWarmBackend() {
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/plans`, {
      method: "GET",
      signal: controller.signal,
      credentials: "omit",
      cache: "no-store",
    }).catch(() => {});
    return () => controller.abort();
  }, []);
}

export function StaxisAuth() {
  useWarmBackend();
  const searchParams = useSearchParams();
  const [view, setView] = useState<"login" | "register">(
    searchParams.get("view") === "register" ? "register" : "login",
  );
  const isRegister = view === "register";

  return (
    <div className="login-wrap">
      {/* Form side */}
      <div className="login-form-side">
        <div className="login-top">
          <Link href="/" className="login-logo">
            <span className="brand-mark">S</span>
            STAXIS <small style={{ color: "var(--text-2)" }}>by ZDT</small>
          </Link>
          <Link href="/" className="back">
            ← Back to staxis.com
          </Link>
        </div>

        <div className="login-form-wrap">
          {isRegister ? (
            <>
              <h1 className="login-title">
                Start your <span className="accent">onboarding.</span>
              </h1>
              <p className="login-sub">
                Create your account. Next you&apos;ll set up your company and
                choose a plan.
              </p>
            </>
          ) : (
            <>
              <h1 className="login-title">
                Sign in to <span className="accent">STAXIS.</span>
              </h1>
              <p className="login-sub">
                Manage your infrastructure, tickets, billing, and reports.
              </p>
            </>
          )}

          <button
            type="button"
            className="oauth-btn"
            onClick={() => {
              window.location.href = googleOAuthUrl();
            }}
          >
            <GoogleMark />
            Continue with Google
          </button>

          <div className="oauth-divider">or</div>

          {isRegister ? <StaxisRegisterForm /> : <StaxisLoginForm />}

          <div className="form-alt">
            {isRegister ? (
              <>
                Already have an account?{" "}
                <button type="button" onClick={() => setView("login")}>
                  Sign in
                </button>
              </>
            ) : (
              <>
                New to STAXIS?{" "}
                <button type="button" onClick={() => setView("register")}>
                  Create your account
                </button>
              </>
            )}
          </div>
        </div>

        <div className="login-foot">
          <span>© {new Date().getFullYear()} Zionstand Digital Technologies</span>
          <span>
            <Link href="/privacy">Privacy</Link> ·{" "}
            <Link href="/terms">Terms</Link>
          </span>
        </div>
      </div>

      {/* Marketing side */}
      <div className="login-side">
        <div className="login-side-inner">
          <Link href="/" className="side-brand">
            <span className="brand-mark">S</span>
            STAXIS <small>by ZDT</small>
          </Link>

          <div className="login-quote">
            <div className="login-quote-eyebrow">
              Trusted by Nigerian operators
            </div>
            <p className="login-quote-text">
              Enterprise infrastructure without the enterprise team.{" "}
              <span className="italic">Just working systems.</span>
            </p>
            <p className="login-quote-attr">
              Serving <b>100+ businesses</b> across Lagos, Abuja, and Port
              Harcourt · Managed under SLA · 99.9% uptime guarantee
            </p>

            <div className="stats-strip">
              <div className="stat-cell">
                <div className="stat-k">Uptime</div>
                <div className="stat-v">
                  99.9<span className="u">%</span>
                </div>
              </div>
              <div className="stat-cell">
                <div className="stat-k">Response</div>
                <div className="stat-v">
                  &lt;2<span className="u">hr</span>
                </div>
              </div>
              <div className="stat-cell">
                <div className="stat-k">Businesses</div>
                <div className="stat-v">
                  100<span className="u">+</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
