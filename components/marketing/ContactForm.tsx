"use client";

import { useState } from "react";

// A no-backend contact form: on submit it opens the visitor's mail client with
// a prefilled message to the support address. Honest and functional — nothing
// is silently dropped. `to` is passed in from the page (support env value).
export function ContactForm({ to }: { to: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const subject = `Website enquiry — ${name || "New contact"}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      company ? `Company: ${company}` : null,
      "",
      message,
    ]
      .filter((l) => l !== null)
      .join("\n");
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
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
        />
      </div>
      <button type="submit" className="btn btn-primary btn-block">
        Send message
      </button>
      <p className="form-note">
        This opens your email app with the message ready to send.
      </p>
    </form>
  );
}
