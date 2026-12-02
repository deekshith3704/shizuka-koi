import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // AVIF is ~20–30% smaller than WebP; browsers without it still get WebP.
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    // A stray package-lock.json in the home folder otherwise makes Next guess the wrong workspace root.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
