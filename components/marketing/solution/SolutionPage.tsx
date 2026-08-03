"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { ArrowIcon } from "../ArrowIcon";
import { MiniPanel } from "./MiniPanel";
import { SolutionFaq } from "./SolutionFaq";
import type { SolutionData } from "./types";
import { WhatsAppChatModal, type ChatContext } from "./WhatsAppChatModal";
import dynamic from "next/dynamic";
import type { CheckoutSelection } from "./CheckoutModal";
import {
  BILLING_OPTIONS,
  computePeriodAmount,
  naira,
  type BillingCycle,
} from "@/lib/billing-cycle";

// react-paystack reads `window` at module scope, which crashes the static
// prerender of these pages. Loading the modal client-side only keeps it out of
// the server bundle entirely; it is never needed before a click anyway.
const CheckoutModal = dynamic(
  () => import("./CheckoutModal").then((m) => m.CheckoutModal),
  { ssr: false },
);

// Renders a full solution page from data. Wrapped in `.solution-page` so the
// scoped solution.css applies (and can't touch the landing page). Nav/Footer/
// PromoBar/StickyCta come from the marketing layout.
export function SolutionPage({
  data,
  heroSignature,
}: {
  data: SolutionData;
  // Optional page-specific widget rendered inside the hero panel between the
  // summary cells and the feed (uptime gauge / insight+chart / workflow).
  heroSignature?: React.ReactNode;
}) {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatContext, setChatContext] = useState<ChatContext | null>(null);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutSelection, setCheckoutSelection] =
    useState<CheckoutSelection | null>(null);

  const openChat = (planName: string) => {
    setChatContext({ planName, trackName: data.breadcrumb, isBundle: false });
    setChatOpen(true);
  };

  const openCheckout = (tier: SolutionData["pricing"]["tiers"][number]) => {
    if (!tier.planId) return;
    setCheckoutSelection({
      planId: tier.planId,
      trackId: tier.trackId ?? "",
      planName: tier.title,
      trackTitle: data.breadcrumb,
      monthlyPrice: tier.priceValue ?? 0,
      isCustom: tier.isCustom ?? false,
    });
    setCheckoutOpen(true);
  };

  return (
    <div className="solution-page">
      {/* Breadcrumb */}
      <div className="crumb">
        <div className="mk-container">
          <Link href="/">STAXIS</Link>
          <span className="sep">/</span>
          <a href="/#pricing">Solutions</a>
          <span className="sep">/</span>
          <span className="current">{data.breadcrumb}</span>
        </div>
      </div>

      {/* Hero */}
      {/* data-hero-* drives the shared entrance timeline — see
          components/marketing/motion/useHeroIntro.ts */}
      <section className="hero" data-hero-root>
        <div className="mk-container hero-grid">
          <div>
            <div className="hero-eyebrow" data-hero="eyebrow">
              <span className="track-num">{data.hero.trackNum}</span>
              {data.hero.layerLabel}
            </div>
            <h1 className="display-xl" data-hero-title>
              {data.hero.h1Line1}
              <br />
              <span className="italic-hl accent">{data.hero.h1Accent}</span>
            </h1>
            <p className="hero-sub" data-hero="sub">{data.hero.sub}</p>
            <div className="hero-pills" data-hero="pills">
              {data.hero.pills.map((p, i) => (
                <span className="pill" key={i}>
                  {p.pre}
                  {p.strong && <b>{p.strong}</b>}
                  {p.post}
                </span>
              ))}
            </div>
            <div className="hero-ctas" data-hero="ctas">
              <Link href="/audit" className="btn btn-primary">
                Book free audit
                <ArrowIcon />
              </Link>
              <a href="#pricing" className="btn btn-ghost on-dark">
                Compare plans
              </a>
            </div>
          </div>
          <div data-hero="panel">
            <MiniPanel data={data.hero.mini} signature={heroSignature} />
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="trust-strip">
        <div className="mk-container trust-inner" data-reveal>
          <div className="trust-label">{data.trust.label}</div>
          <div className="trust-badges">
            {data.trust.badges.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="mk-container">
          <div className="section-header" data-reveal>
            <span className="eyebrow">{data.features.eyebrow}</span>
            <h2 className="display-lg">
              {data.features.h2Lead}{" "}
              <span className="italic-hl">{data.features.h2Accent}</span>
            </h2>
            <p className="body-lg">{data.features.body}</p>
          </div>
          <div className="feature-groups">
            {data.features.groups.map((g) => (
              <div
                className="fg-card"
                key={g.num}
                data-reveal
                style={g.fullWidth ? { gridColumn: "1 / -1" } : undefined}
              >
                <div className="fg-num">{g.num}</div>
                <h3>{g.title}</h3>
                <p>{g.blurb}</p>
                <ul className="fg-list">
                  {g.items.map((it) => (
                    <li key={it.text}>
                      {it.text}
                      <span className="tier">{it.tier}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="pricing" id="pricing">
        <div className="mk-container">
          <div className="section-header centered" data-reveal>
            <span className="eyebrow">{data.pricing.eyebrow}</span>
            <h2 className="display-lg">
              {data.pricing.h2Lead}{" "}
              <span className="italic-hl">{data.pricing.h2Accent}</span>
            </h2>
            <p className="body-lg">{data.pricing.body}</p>
          </div>

          {/* Billing cycle selector. Only rendered for catalogue-backed pricing —
              the fallback constants carry no numeric price to recalculate. */}
          {data.pricing.tiers.some((t) => t.priceValue !== undefined) && (
            <div
              className="cycle-tabs"
              role="tablist"
              aria-label="Billing cycle"
            >
              {BILLING_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={billingCycle === opt.value}
                  className={`cycle-tab${billingCycle === opt.value ? " active" : ""}`}
                  onClick={() => setBillingCycle(opt.value)}
                >
                  {opt.label}
                  {opt.badge && (
                    <span className="cycle-badge">{opt.badge}</span>
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="pricing-grid">
            {data.pricing.tiers.map((t) => {
              // Priced tiers recalculate per cycle; custom tiers keep their
              // "Custom pricing" string, since there is nothing to multiply.
              const priced = t.priceValue !== undefined && !t.isCustom;
              const cyc = priced
                ? computePeriodAmount(t.priceValue!, billingCycle)
                : null;

              return (
                <div
                  className={`tier${t.featured ? " featured" : ""}`}
                  key={t.name}
                  data-reveal
                >
                  {t.badge && <div className="tier-badge">{t.badge}</div>}
                  <div className="tier-name">{t.name}</div>
                  <h3>{t.title}</h3>
                  <p className="who">{t.who}</p>
                  <div
                    className="tier-price"
                    style={t.priceSmall ? { fontSize: "26px" } : undefined}
                  >
                    {cyc ? naira(cyc.monthlyEquivalent) : t.price}
                    {(cyc || t.per) && (
                      <span className="per">{cyc ? "/month" : t.per}</span>
                    )}
                  </div>
                  {cyc && billingCycle !== "monthly" ? (
                    <div className="tier-billed">
                      <s>{naira(cyc.periodSubtotal)}</s>{" "}
                      <b>{naira(cyc.finalAmount)}</b> billed {billingCycle}
                      <span className="tier-save">
                        save {naira(cyc.discountAmount)}
                      </span>
                    </div>
                  ) : (
                    <div className="tier-setup">{t.setup}</div>
                  )}
                  <ul className="tier-list">
                    {t.items.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                  <div className="tier-cta">
                    {t.planId ? (
                      // Catalogue-backed: check out in place. Auth, company setup,
                      // and payment are all handled inside the modal.
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => openCheckout(t)}
                      >
                        {t.ctaPrimary}
                      </button>
                    ) : (
                      // Fallback copy with no plan row behind it — nothing to
                      // charge, so send them to registration as before.
                      <Link
                        href="/auth?view=register"
                        className="btn btn-primary"
                        prefetch={false}
                      >
                        {t.ctaPrimary}
                      </Link>
                    )}
                    <button
                      type="button"
                      className={`btn btn-ghost${t.featured ? " on-dark" : ""}`}
                      onClick={() => openChat(t.title)}
                    >
                      Chat with us first
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section className="uc">
        <div className="mk-container">
          <div className="section-header" data-reveal>
            <span className="eyebrow on-dark">{data.useCases.eyebrow}</span>
            <h2 className="display-lg">{data.useCases.h2}</h2>
            <p className="body-lg on-dark">{data.useCases.body}</p>
          </div>
          <div className="uc-grid">
            {data.useCases.cards.map((c) => (
              <div className="uc-card" key={c.title} data-reveal>
                <span className="uc-tag">{c.tag}</span>
                <h4>{c.title}</h4>
                {c.rows.map((r) => (
                  <div className="uc-row" key={r.label}>
                    <div className="label">{r.label}</div>
                    <p>{r.text}</p>
                  </div>
                ))}
                <div className="uc-outcome">{c.outcome}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Client story */}
      <section className="story">
        <div className="mk-container story-inner">
          <div className="story-visual" data-reveal>
            <div className="quote-mark">&ldquo;</div>
            <div>
              <div
                style={{
                  fontFamily: "var(--f-mono)",
                  fontSize: "10px",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "rgba(255,255,255,0.7)",
                  marginBottom: "24px",
                }}
              >
                {data.story.metaLabel}
              </div>
              <div className="metrics">
                {data.story.metrics.map((m) => (
                  <div key={m.k}>
                    <div className="metric-v">
                      {m.v}
                      {m.u && <span className="u">{m.u}</span>}
                    </div>
                    <div className="metric-k">{m.k}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="story-content" data-reveal>
            <span className="eyebrow">{data.story.eyebrow}</span>
            <h2 className="display-md">{data.story.h2}</h2>
            <blockquote>{data.story.quote}</blockquote>
            <div className="attr">
              <div className="attr-avatar">{data.story.attrInitials}</div>
              <div>
                <div className="attr-name">{data.story.attrName}</div>
                <div className="attr-title">{data.story.attrTitle}</div>
              </div>
            </div>
            <div className="story-actions">
              <Link
                href="/case-studies"
                className="btn btn-primary"
                prefetch={false}
              >
                Read the full story
              </Link>
              <Link
                href="/case-studies"
                className="btn btn-ghost"
                prefetch={false}
              >
                More case studies
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section className="compare">
        <div className="mk-container">
          <div className="section-header" data-reveal>
            <span className="eyebrow">{data.compare.eyebrow}</span>
            <h2 className="display-md">{data.compare.h2}</h2>
            <p className="body-md">{data.compare.body}</p>
          </div>
          <div className="compare-scroll" data-reveal>
            <table className="compare-table">
              <thead>
                <tr>
                  <th style={{ width: "32%" }}>Capability</th>
                  {data.compare.columns.map((col) => (
                    <th
                      key={col.name}
                      className={col.featured ? "featured" : undefined}
                    >
                      <div className="plan-name">{col.name}</div>
                      <div
                        className="plan-price"
                        style={col.per ? undefined : { fontSize: "15px" }}
                      >
                        {col.price}
                        {col.per && <span className="per">{col.per}</span>}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.compare.groups.map((grp) => (
                  <Fragment key={grp.category}>
                    <tr className="category">
                      <td colSpan={data.compare.columns.length + 1}>
                        {grp.category}
                      </td>
                    </tr>
                    {grp.rows.map((row) => {
                      const [label, ...cells] = row;
                      return (
                        <tr key={label}>
                          <td>{label}</td>
                          {cells.map((cell, ci) => {
                            const featured = data.compare.columns[ci]?.featured;
                            const cls = [
                              cell === "—" ? "dash" : "",
                              featured ? "featured" : "",
                            ]
                              .filter(Boolean)
                              .join(" ");
                            return (
                              <td key={ci} className={cls || undefined}>
                                {cell === "✓" ? (
                                  <span className="check">✓</span>
                                ) : cell === "—" ? (
                                  "—"
                                ) : (
                                  cell
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Add-ons */}
      {/* <section className="addons">
        <div className="mk-container">
          <div className="section-header" data-reveal>
            <span className="eyebrow on-dark">{data.addons.eyebrow}</span>
            <h2 className="display-lg">{data.addons.h2}</h2>
            <p className="body-lg on-dark">{data.addons.body}</p>
          </div>
          <div className="addons-grid">
            {data.addons.items.map((a) => (
              <div className="addon-item" key={a.code}>
                <span className="code">{a.code}</span>
                <h5>{a.title}</h5>
                <p>{a.blurb}</p>
                <div className="addon-price-row">
                  <span className="price">{a.price}</span>
                  <Link href="/auth?view=register" prefetch={false}>
                    Add →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* FAQ (client — accordion) */}
      <SolutionFaq side={data.faq.side} items={data.faq.items} />

      {/* Related tracks */}
      <section className="related">
        <div className="mk-container">
          <div className="related-header" data-reveal>
            <span className="eyebrow">{data.related.eyebrow}</span>
            <h2 className="display-md" style={{ marginTop: "12px" }}>
              {data.related.h2}
            </h2>
          </div>
          <div className="related-grid">
            {data.related.cards.map((c) => (
              <Link
                href={c.href}
                className="related-card"
                key={c.href}
                data-reveal
                prefetch={false}
              >
                <div className="related-num">{c.num}</div>
                <h4>{c.title}</h4>
                <p>{c.blurb}</p>
                <span className="link">{c.priceLabel}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta" id="audit">
        <div className="mk-container cta-inner" data-reveal>
          <span className="eyebrow on-dark">{data.cta.eyebrow}</span>
          <h2 className="display-lg">
            {data.cta.h2Lead} <span>{data.cta.h2Accent}</span>
          </h2>
          <p>{data.cta.body}</p>
          <div className="cta-ctas">
            <Link href="/audit" className="btn btn-primary">
              Book free audit
              <ArrowIcon />
            </Link>
            <a href="/#pricing" className="btn btn-ghost on-dark">
              {data.cta.ghostLabel}
            </a>
          </div>
        </div>
      </section>

      <WhatsAppChatModal
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        context={chatContext}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        selection={checkoutSelection}
        billingCycle={billingCycle}
      />
    </div>
  );
}
