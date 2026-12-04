import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `STATIC_EXPORT=1 npm run build` writes a fully static site to out/ (for previews / static hosting).
  output: process.env.STATIC_EXPORT ? "export" : undefined,
  /* config options here */
  // Cache Components can't be combined with a static export yet, so they're off for that build.
  cacheComponents: !process.env.STATIC_EXPORT,
  partialPrefetching: !process.env.STATIC_EXPORT,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
