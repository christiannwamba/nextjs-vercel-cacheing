import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // For the optional /images demo. Each distinct ?w / ?q combination produces
    // a separate optimized variant under /_next/image (an unbounded cost driver).
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
};

export default nextConfig;
