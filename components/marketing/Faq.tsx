"use client";

import { useState } from "react";
import Link from "next/link";

type QA = { q: string; a: string };

const FAQS: QA[] = [
  {
    q: "Do we need to fire our current IT person?",
    a: "No. Most of our clients keep their internal person and use STAXIS as force multiplication and after-hours cover. We handle the systems layer. They handle what only an internal person can (physical, procurement, floor-walking). We integrate cleanly.",
  },
  {
    q: "What exactly does STAXIS manage?",
    a: "Your Microsoft 365 or Google Workspace tenant, email security, users, licences, backups, security patching, WAF, uptime monitoring, SSL, DNS, and (in higher plans) analytics dashboards and AI operations. We don't manage physical hardware, procurement, or floor-walking — that's an internal IT person's job.",
  },
  {
    q: "Can I choose only one service area?",
    a: "Yes. Pick any single track (Business IT, Digital Systems, Data, AI Ops) or take plans in two or more and get 7.5% off automatically. You can also add tracks later as the business grows without changing your contract.",
  },
  {
    q: "How does the free audit actually work?",
    a: "30-minute call, then we spend 2 to 4 hours reviewing your current environment. You get a written report showing what's working, what's broken, and what it would cost to fix. No obligation to hire us afterwards. About half of our audit recipients don't sign, and that's fine.",
  },
  {
    q: "Can I cancel my plan anytime?",
    a: "Yes. No long-term contracts. Monthly billing. If you want to leave, you get 30 days of transition support included, and we hand over documentation for your next provider (or internal team) to pick up cleanly.",
  },
  {
    q: "What if we just want a one-off project, not a subscription?",
    a: "That's the on-demand catalog. Fixed scope, fixed price, delivered by the same senior engineers. Common ones: M365 setup, email migration, security audit, analytics dashboard, AI workshop.",
  },
];

export function Faq() {
  // First item open by default, matching the reference (.faq-item.open).
  const [open, setOpen] = useState(0);

  return (
    <section className="faq" id="faq">
      <div className="mk-container faq-inner">
        <div className="faq-side" data-reveal>
          <span className="eyebrow">Questions</span>
          <h2 className="display-md">The things people ask us before signing.</h2>
          <p className="body-md">
            Anything missing? Book the free audit and ask on the call. We answer
            straight, not in sales language.
          </p>
          <Link href="/audit" className="btn btn-primary">
            Book free audit
          </Link>
        </div>
        <div className="faq-list">
          {FAQS.map((item, i) => (
            <div
              className={`faq-item${i === open ? " open" : ""}`}
              key={item.q}
              data-reveal
            >
              <button
                className="faq-q"
                aria-expanded={i === open}
                onClick={() => setOpen(i === open ? -1 : i)}
              >
                {item.q}
              </button>
              <div className="faq-a">{item.a}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
