"use client";

import { useState } from "react";
import Link from "next/link";

export type FaqItem = { q: string; a: string };
export type FaqSide = { eyebrow: string; h2: string; p: string };

export function SolutionFaq({
  side,
  items,
}: {
  side: FaqSide;
  items: FaqItem[];
}) {
  const [open, setOpen] = useState(0);

  return (
    <section className="faq">
      <div className="mk-container faq-inner">
        <div className="faq-side" data-reveal>
          <span className="eyebrow">{side.eyebrow}</span>
          <h2 className="display-md">{side.h2}</h2>
          <p className="body-md">{side.p}</p>
          <Link href="/audit" className="btn btn-primary">
            Book free audit
          </Link>
        </div>
        <div className="faq-list">
          {items.map((item, i) => (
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
