import Link from "next/link";
import "./welcome-card.css";

/** What happens after a client's first payment. Shown until they dismiss it. */
export function WelcomeCard({
  onDismiss,
  showDashboardLink = true,
}: {
  onDismiss: () => void;
  showDashboardLink?: boolean;
}) {
  return (
    <div className="card card-lg welcome-card" role="status">
      <div className="card-header">
        <div>
          <div className="card-title">Payment received. Welcome to STAXIS.</div>
          <div className="card-sub">Here is what happens next.</div>
        </div>
      </div>
      <ol className="welcome-steps">
        <li>
          <strong>Within one working day</strong>, your account manager contacts
          you to introduce themselves and book a short setup call.
        </li>
        <li>
          <strong>Have these ready:</strong> the login for where your domain is
          registered, your hosting or email provider login, and the name of
          whoever looks after IT today, if anyone.
        </li>
        <li>
          <strong>We start monitoring</strong> your website as soon as setup is
          done, and you&apos;ll see it on your dashboard.
        </li>
      </ol>
      <div className="welcome-actions">
        {showDashboardLink && (
          <Link href="/dashboard" className="btn btn-primary btn-sm">
            Go to dashboard
          </Link>
        )}
        <Link href="/support" className="btn btn-ghost btn-sm">
          Message us
        </Link>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onDismiss}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
