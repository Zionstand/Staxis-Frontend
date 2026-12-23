import type { MetadataRoute } from "next";

const BASE_URL = "https://staxis.zionstand.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/a/",
          "/auth/",
          "/dashboard/",
          "/onboarding/",
          "/api/",
          "/billing/",
          "/support/",
          "/services/",
          "/it-manager/",
          "/settings/",
          "/analytics/",
          "/checkout/",
          "/on-demand/quote/",
          "/on-demand/track/",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
