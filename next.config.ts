import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 60 is used for the large hero banner, 75 everywhere else
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
  },
};

export default nextConfig;
