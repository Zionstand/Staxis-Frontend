import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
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
