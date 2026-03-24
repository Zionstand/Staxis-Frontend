import type { NextConfig } from "next";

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
      "script-src 'self' 'unsafe-inline' https://cdn.jotfor.ms https://www.jotform.com",
      // Inline styles are used by Tailwind/shadcn; Google Fonts stylesheet
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      // Google Fonts woff2 files
      "font-src 'self' data: https://fonts.gstatic.com",
      // Images from self, data URIs, blob, and Cloudflare R2 bucket
      "img-src 'self' data: blob: https://pub-c989a2aeba6b4b7f9c2951e54dbe8913.r2.dev https://staxis.zionstand.com",
      // API calls allowed to self and the backend
      "connect-src 'self' https://api-staxis.zionstand.com https://cdn.jotfor.ms https://www.jotform.com",
      // Jotform may render in a frame
      "frame-src https://www.jotform.com https://form.jotform.com",
      // Prevent this site from being framed anywhere
      "frame-ancestors 'none'",
      // Only allow HTTPS resources
      "upgrade-insecure-requests",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  // Remove the X-Powered-By: Next.js header to reduce fingerprinting
  poweredByHeader: false,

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
    ],
  },
};

export default nextConfig;
