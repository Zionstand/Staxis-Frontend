import type { SolutionData } from "@/components/marketing/solution/types";

export type SolutionSlug =
  | "business-it"
  | "digital-systems"
  | "data-analytics"
  | "ai-operations";

/**
 * What GET /solutions/:slug returns — the parts of a solution page that exist as
 * real records in the plan catalogue (Track / Plan / TrackFeature). The rest of
 * the page (headline, live-ops panel, use cases, client story, add-ons, FAQ,
 * CTA) is editorial copy with no database representation and stays in the
 * per-page constant under components/marketing/solution/data/.
 */
type SolutionApiResponse = {
  slug: string;
  trackId: string;
  breadcrumb: string;
  track: {
    label: string;
    title: string;
    subtitle: string;
    color: string;
    order: number;
  };
  hero: {
    sub: string;
    pills: { pre?: string; strong?: string; post?: string }[];
  };
  // pricing.tiers carry planId + priceValue from the catalogue — the checkout
  // modal needs both, so they must survive the merge below untouched.
  pricing: { tiers: SolutionData["pricing"]["tiers"] };
  compare: Pick<SolutionData["compare"], "columns" | "groups">;
  related: { cards: SolutionData["related"]["cards"] };
};

function isUsable(v: unknown): v is SolutionApiResponse {
  if (!v || typeof v !== "object") return false;
  const r = v as SolutionApiResponse;
  return (
    typeof r.breadcrumb === "string" &&
    !!r.breadcrumb &&
    Array.isArray(r.pricing?.tiers) &&
    r.pricing.tiers.length > 0 &&
    Array.isArray(r.compare?.columns)
  );
}

/**
 * How long to wait for the catalogue before giving up and rendering the
 * fallback copy.
 *
 * Deliberately much larger than `fetchSeo`'s 10s. This endpoint reads a track
 * with every plan, feature row, and feature value, and measured latency against
 * the Neon pooler runs 6–17s even warm. At 10s it aborted intermittently, and a
 * timeout here is not a cosmetic failure: the fallback tiers carry no `planId`,
 * so the pricing CTAs silently degrade from in-page checkout to an /auth link.
 *
 * This cost is paid at build/revalidate time, not by visitors — pages are static
 * with a 60s revalidate — so a generous timeout is nearly free.
 */
const FETCH_TIMEOUT_MS = 30_000;

/**
 * Server-side fetch, mirroring `fetchSeo` — plain `fetch` with ISR so it never
 * touches the Axios auth interceptor. Returns null on any failure.
 */
async function fetchSolutionRaw(
  slug: SolutionSlug,
): Promise<SolutionApiResponse | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/solutions/${slug}`,
      {
        next: { revalidate: 600, tags: ["plans", "solutions", `solution-${slug}`] },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      },
    );
    if (!res.ok) return warnAndFallback(slug, `HTTP ${res.status}`);
    const text = await res.text();
    if (!text) return warnAndFallback(slug, "empty response body");

    const parsed: unknown = JSON.parse(text);
    if (!isUsable(parsed)) {
      return warnAndFallback(slug, "response missing required sections");
    }
    return parsed;
  } catch (err) {
    const reason =
      err instanceof Error && err.name === "TimeoutError"
        ? `no response within ${FETCH_TIMEOUT_MS}ms`
        : err instanceof Error
          ? err.message
          : "unknown error";
    return warnAndFallback(slug, reason);
  }
}

/**
 * Falling back is not harmless — it drops live pricing AND disables in-page
 * checkout, because fallback tiers carry no plan ids. Log loudly so a
 * misconfigured backend URL or a slow database shows up in server output
 * instead of quietly reverting the page to stale prices and an /auth link.
 */
function warnAndFallback(slug: string, reason: string): null {
  console.warn(
    `[solutions] Falling back to bundled copy for "${slug}" — ${reason}. ` +
      `Live prices and in-page checkout are disabled on this render.`,
  );
  return null;
}

/**
 * Merge live catalogue data over a page's editorial constant.
 *
 * Everything the database actually owns wins: plan names, prices, setup fees,
 * per-plan feature lists, the comparison matrix, the track's own description,
 * and the "from" prices on the related-track cards. Section framing (eyebrows,
 * headings, body copy) is kept from the constant, because those are page copy
 * rather than catalogue records.
 *
 * If the backend is unreachable the constant renders unchanged, so a marketing
 * page can never go blank — but note it will then show whatever prices were
 * hardcoded, which may be stale.
 */
export async function getSolutionData(
  slug: SolutionSlug,
  fallback: SolutionData,
): Promise<SolutionData> {
  const live = await fetchSolutionRaw(slug);
  if (!live) return fallback;

  return {
    ...fallback,
    breadcrumb: live.breadcrumb,

    hero: {
      ...fallback.hero,
      // The track's own subtitle is the maintained description of the offer.
      sub: live.hero.sub || fallback.hero.sub,
      pills: live.hero.pills.length ? live.hero.pills : fallback.hero.pills,
    },

    // Pricing is fully catalogue-driven — never merged per-tier, because tier
    // counts and plan names differ between the DB and the checked-in copy, and
    // a partial merge would attach one plan's price to another plan's features.
    pricing: { ...fallback.pricing, tiers: live.pricing.tiers },

    compare: {
      ...fallback.compare,
      columns: live.compare.columns,
      groups: live.compare.groups.length
        ? live.compare.groups
        : fallback.compare.groups,
    },

    related: {
      ...fallback.related,
      cards: live.related.cards.length
        ? live.related.cards
        : fallback.related.cards,
    },
  };
}
