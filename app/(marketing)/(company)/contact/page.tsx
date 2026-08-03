import type { Metadata } from "next";
import Link from "next/link";
import { fetchSeo, buildMetadata } from "@/lib/seo";
import { env } from "@/lib/env";
import { ArrowIcon } from "@/components/marketing/ArrowIcon";
import { ContactForm } from "@/components/marketing/ContactForm";

const FALLBACK: Metadata = {
  title: "Contact STAXIS | Zionstand Digital Technologies",
  description:
    "Talk to the STAXIS team. Email, phone, or WhatsApp — or book a free infrastructure audit. Serving Lagos, Abuja, and Port Harcourt.",
};

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchSeo("contact");
  return buildMetadata(seo, FALLBACK);
}

export default function ContactPage() {
  const email = env.NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS;
  const phone = env.NEXT_PUBLIC_SUPPORT_PHONE_NUMBER;
  const phoneDigits = phone.replace(/[^\d]/g, "");

  return (
    <div className="contact-page">
      {/* Hero */}
      {/* data-hero-* drives the shared entrance timeline — see
          components/marketing/motion/useHeroIntro.ts */}
      <section className="ct-hero" data-hero-root>
        <div className="mk-container">
          <span className="eyebrow" data-hero="eyebrow">Contact</span>
          <h1 className="display-lg" data-hero-title>
            Let&apos;s <span className="italic-hl accent">talk.</span>
          </h1>
          <p className="body-lg lede" data-hero="sub">
            Questions about a plan, a one-off project, or your current setup?
            Reach us directly, or send a message and we&apos;ll come back to you.
          </p>
        </div>
      </section>

      {/* Methods + form */}
      <section>
        <div className="mk-container ct-grid">
          <div className="ct-methods">
            <a className="ct-card" href={`mailto:${email}`}>
              <span className="k">Email</span>
              <span className="v">{email}</span>
              <span className="sub">We reply within one business day.</span>
            </a>
            <a className="ct-card" href={`tel:${phone.replace(/\s/g, "")}`}>
              <span className="k">Phone</span>
              <span className="v">{phone}</span>
              <span className="sub">Mon–Fri, 8am–6pm WAT.</span>
            </a>
            <a
              className="ct-card"
              href={`https://wa.me/${phoneDigits}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="k">WhatsApp</span>
              <span className="v">Chat with us</span>
              <span className="sub">Fastest for quick questions.</span>
            </a>
            <div className="ct-card">
              <span className="k">Office</span>
              <span className="v">Lagos, Nigeria</span>
              <span className="sub">
                Serving Nigeria, Africa, and the rest of the world.
              </span>
            </div>
          </div>

          <ContactForm to={email} />
        </div>
      </section>

      {/* CTA (reuses the marketing .cta band) */}
      <section className="cta">
        <div className="mk-container cta-inner" data-reveal>
          <span className="eyebrow on-dark">Prefer to start with a look?</span>
          <h2 className="display-lg" style={{ marginTop: "20px" }}>
            Book a <span>free audit.</span>
          </h2>
          <p>
            Zero obligation, 30 minutes. We&apos;ll map your systems and show you
            exactly where the risks are.
          </p>
          <div className="cta-ctas">
            <Link href="/audit" className="btn btn-primary">
              Book free audit
              <ArrowIcon />
            </Link>
            <Link href="/#pricing" className="btn btn-ghost on-dark">
              See pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
