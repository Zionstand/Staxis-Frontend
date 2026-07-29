import type { MiniPanelData } from "./MiniPanel";
import type { FaqItem, FaqSide } from "./SolutionFaq";

export type SolutionData = {
  breadcrumb: string;

  hero: {
    trackNum: string;
    layerLabel: string;
    // h1 rendered as: line1 <br/> <accent>accent</accent>
    h1Line1: string;
    h1Accent: string;
    sub: string;
    // Rendered as: {pre}<b>{strong}</b>{post}. Any part may be omitted.
    pills: { pre?: string; strong?: string; post?: string }[];
    mini: MiniPanelData;
  };

  trust: { label: string; badges: string[] };

  features: {
    eyebrow: string;
    h2Lead: string;
    h2Accent: string;
    body: string;
    groups: {
      num: string;
      title: string;
      blurb: string;
      items: { text: string; tier: string }[];
      fullWidth?: boolean;
    }[];
  };

  pricing: {
    eyebrow: string;
    h2Lead: string;
    h2Accent: string;
    body: string;
    tiers: {
      // Checkout identity, present only on tiers served from the plan catalogue.
      // The checked-in fallback constants have no plan rows behind them, so a
      // tier without `planId` cannot be purchased and falls back to sending the
      // visitor to registration.
      planId?: string;
      /** Owning track. Required to hand a selection to onboarding correctly. */
      trackId?: string;
      /** Raw monthly price. `price` below is display-only — never parse it. */
      priceValue?: number;
      setupFeeValue?: number;
      isCustom?: boolean;
      paystackMonthlyId?: string | null;

      name: string;
      title: string;
      who: string;
      price: string;
      per?: string;
      priceSmall?: boolean;
      setup: string;
      featured?: boolean;
      badge?: string;
      items: string[];
      ctaPrimary: string;
    }[];
  };

  useCases: {
    eyebrow: string;
    h2: string;
    body: string;
    cards: {
      tag: string;
      title: string;
      rows: { label: string; text: string }[];
      outcome: string;
    }[];
  };

  story: {
    metaLabel: string;
    metrics: { v: string; u?: string; k: string }[];
    eyebrow: string;
    h2: string;
    quote: string;
    attrInitials: string;
    attrName: string;
    attrTitle: string;
  };

  compare: {
    eyebrow: string;
    h2: string;
    body: string;
    columns: { name: string; price: string; per?: string; featured?: boolean }[];
    // rows: string = category header; otherwise [label, ...cells] where a cell
    // is "✓", "—", or literal text.
    groups: { category: string; rows: [string, ...string[]][] }[];
  };

  addons: {
    eyebrow: string;
    h2: string;
    body: string;
    items: { code: string; title: string; blurb: string; price: string }[];
  };

  faq: { side: FaqSide; items: FaqItem[] };

  related: {
    eyebrow: string;
    h2: string;
    cards: {
      num: string;
      title: string;
      blurb: string;
      priceLabel: string;
      href: string;
    }[];
  };

  cta: {
    eyebrow: string;
    h2Lead: string;
    h2Accent: string;
    body: string;
    ghostLabel: string;
  };
};
