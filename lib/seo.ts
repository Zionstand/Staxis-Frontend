import type { Metadata } from "next";

export interface SeoData {
  slug: string;
  pageLabel: string;
  title: string;
  description: string;
  keywords: string[];
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  twitterCard: string;
  noIndex: boolean;
}

/** Server-side fetch for generateMetadata — uses Next.js ISR cache (600s fallback + on-demand tag purge). */
export async function fetchSeo(slug: string): Promise<SeoData | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/seo/${slug}`,
      { next: { revalidate: 600, tags: ["seo", `seo-${slug}`] }, signal: AbortSignal.timeout(10_000) },
    );
    if (!res.ok) return null;
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as SeoData;
  } catch {
    return null;
  }
}

/** Convert a SeoData record into Next.js Metadata, with optional fallbacks. */
export function buildMetadata(
  seo: SeoData | null,
  fallback: Metadata,
  canonicalUrl?: string,
): Metadata {
  const base: Metadata =
    seo && seo.title
      ? {
          title: { absolute: seo.title },
          description: seo.description || (fallback.description as string),
          keywords: seo.keywords.length
            ? seo.keywords
            : (fallback.keywords as string[]),
          robots: seo.noIndex
            ? { index: false, follow: false }
            : { index: true, follow: true },
          openGraph: {
            ...(fallback.openGraph as object),
            title: seo.ogTitle || seo.title,
            description: seo.ogDescription || seo.description,
            ...(seo.ogImage
              ? { images: [{ url: seo.ogImage, width: 1200, height: 630 }] }
              : {}),
          },
          twitter: {
            card:
              (seo.twitterCard as "summary" | "summary_large_image") ??
              "summary_large_image",
            title: seo.ogTitle || seo.title,
            description: seo.ogDescription || seo.description,
            ...(seo.ogImage ? { images: [seo.ogImage] } : {}),
          },
        }
      : fallback;

  if (canonicalUrl) {
    return { ...base, alternates: { canonical: canonicalUrl } };
  }
  return base;
}
