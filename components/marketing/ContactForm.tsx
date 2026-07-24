"use client";

import { useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { toast } from "sonner";
import { env } from "@/lib/env";

/**
 * Real contact form: posts to the backend, which stores the message, emails the
 * sender an acknowledgement, and alerts the team. Replaced the old mailto:
 * hand-off, which silently dropped the lead on any device without a configured
 * mail client.
 *
 * Uses a raw fetch (like the audit form) rather than the shared axios client, so
 * the auth interceptor can't redirect an anonymous visitor to /auth. `to` is
 * kept in the signature for the page's existing call site but is unused now that
 * delivery is server-side.
 */
export function ContactForm({ to: _to }: { to: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const turnstileRef = useRef<TurnstileInstance>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const hasTurnstile = !!env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (hasTurnstile && !turnstileToken) {
      toast.error("Please complete the anti-spam check.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company: company || undefined,
          message,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const msg = Array.isArray(data?.message) ? data.message[0] : data?.message;
        throw new Error(msg ?? "Something went wrong. Please try again.");
      }
      setSent(true);
      toast.success("Message sent — check your inbox for our confirmation.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send your message.");
      // Let them retry with a fresh challenge.
      turnstileRef.current?.reset();
      setTurnstileToken("");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="ct-form ct-sent">
        <div className="ct-sent-badge" aria-hidden="true">
          ✓
        </div>
        <h3>Message received.</h3>
        <p>
          Thanks, {name.split(/\s+/)[0] || "there"} — we&apos;ve emailed you a
          confirmation and the team will come back to you within one business day.
        </p>
      </div>
    );
  }

  return (
    <form className="ct-form" onSubmit={handleSubmit}>
      <div className="row">
        <div className="field">
          <label htmlFor="ct-name">Name</label>
          <input
            id="ct-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        </div>
        <div className="field">
          <label htmlFor="ct-company">Company</label>
          <input
            id="ct-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            autoComplete="organization"
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="ct-email">Work email</label>
        <input
          id="ct-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </div>
      <div className="field">
        <label htmlFor="ct-message">How can we help?</label>
        <textarea
          id="ct-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={10}
        />
      </div>

      {hasTurnstile && (
        <div className="turnstile-slot">
          <Turnstile
            ref={turnstileRef}
            siteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
            onSuccess={setTurnstileToken}
            onExpire={() => setTurnstileToken("")}
          />
        </div>
      )}

      <button
        type="submit"
        className="btn btn-primary btn-block"
        disabled={sending || (hasTurnstile && !turnstileToken)}
      >
        {sending ? "Sending…" : "Send message"}
      </button>
      <p className="form-note">
        We reply within one business day. You&apos;ll get an email confirming we
        received your message.
      </p>
    </form>
  );
}
