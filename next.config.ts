import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const securityHeaders = [
  // Prevent MIME-type sniffing
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  // Block site from being embedded in iframes (clickjacking protection)
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  // Control referrer information sent with requests
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  // Restrict access to browser features
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // Content Security Policy — controls which sources can load content
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Next.js requires 'unsafe-inline' for its runtime scripts; Jotform embed also needs its CDN
      "script-src 'self' 'unsafe-inline' https://cdn.jotfor.ms https://www.jotform.com https://js.paystack.co https://challenges.cloudflare.com",
      // Inline styles are used by Tailwind/shadcn; Google Fonts + Jotform load stylesheets
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jotfor.ms",
      // Google Fonts woff2 files + Jotform fonts
      "font-src 'self' data: https://fonts.gstatic.com https://cdn.jotfor.ms",
      // Images from self, data URIs, blob, Cloudflare R2 bucket, Jotform, and
      // Brandfetch (provider logos on the marketing pages — served straight from
      // their CDN, so the browser needs it allow-listed here or every logo fails
      // silently with no server-side error)
      "img-src 'self' data: blob: https://pub-c989a2aeba6b4b7f9c2951e54dbe8913.r2.dev https://staxis.zionstand.com https://www.jotform.com https://cdn.jotfor.ms https://cdn.brandfetch.io",
      // API calls: prod backend + Jotform + Sentry ingest + localhost in dev
      `connect-src 'self' https://api-staxis.zionstand.com https://cdn.jotfor.ms https://www.jotform.com https://api.paystack.co https://challenges.cloudflare.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io${isDev ? " http://localhost:8000 http://localhost:3000" : ""}`,
      // Jotform, Paystack, and Cloudflare Turnstile may render in a frame
      "frame-src https://www.jotform.com https://form.jotform.com https://checkout.paystack.com https://challenges.cloudflare.com",
      // Prevent this site from being framed anywhere
      "frame-ancestors 'none'",
      // Only enforce HTTPS in production
      ...(isDev ? [] : ["upgrade-insecure-requests"]),
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,

  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@tabler/icons-react",
      "framer-motion",
    ],
  },

  async headers() {
    return [
      {
        // Apply security headers to all routes
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-c989a2aeba6b4b7f9c2951e54dbe8913.r2.dev",
        port: "",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
      },
      {
        // Brandfetch provider logos. Rendered with `unoptimized` (they're 20px
        // and already CDN-optimised), but declared here so dropping that flag
        // later doesn't break them.
        protocol: "https",
        hostname: "cdn.brandfetch.io",
        port: "",
      },
    ],
  },
};

export default nextConfig;
