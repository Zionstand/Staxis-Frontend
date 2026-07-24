import React from "react";
import Link from "next/link";
import { Logo } from "../Logo";

/**
 * Shared split-screen shell for every auth flow, matching
 * design-reference/login.html. `/auth` renders its own (it toggles
 * login/register); the sub-flows — forgot-password, verify-code,
 * new-password, success — compose this so they all read the same.
 *
 * Styles come from the scoped `app/(auth)/auth.css` (`.staxis-auth`).
 */
export function StaxisAuthShell({
  title,
  accent,
  sub,
  children,
  footer,
}: {
  /** Leading roman words of the heading. */
  title: React.ReactNode;
  /** The italic signal-red accent word that closes the heading. */
  accent?: React.ReactNode;
  sub?: React.ReactNode;
  children: React.ReactNode;
  /** Optional row under the form (e.g. "Remembered it? Sign in"). */
  footer?: React.ReactNode;
}) {
  return (
    <div className="login-wrap">
      {/* Form side */}
      <div className="login-form-side">
        <div className="login-top">
          <Link href={"/"} className="flex items-center">
            <Logo type="red" />
          </Link>
          <Link href="/auth" className="back">
            ← Back to sign in
          </Link>
        </div>

        <div className="login-form-wrap">
          <h1 className="login-title">
            {title}
            {accent ? (
              <>
                {" "}
                <span className="accent">{accent}</span>
              </>
            ) : null}
          </h1>
          {sub ? <p className="login-sub">{sub}</p> : null}

          {children}

          {footer ? <div className="form-alt">{footer}</div> : null}
        </div>

        <div className="login-foot">
          <span>
            © {new Date().getFullYear()} Zionstand Digital Technologies
          </span>
          <span>
            <Link href="/privacy">Privacy</Link> ·{" "}
            <Link href="/terms">Terms</Link>
          </span>
        </div>
      </div>

      {/* Marketing side */}
      <div className="login-side">
        <div className="login-side-inner">
          <Link href={"/"} className="flex items-center">
            <Logo type="red" />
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
