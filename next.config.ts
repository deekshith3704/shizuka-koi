import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Images stay WebP (Next's default): AVIF was smaller but visibly smeared the koi scales,
  // even at high quality (measured 2026-12-02), and sharp koi matter more than a few KB.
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
