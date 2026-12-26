import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/sourdough",
  redirects: async () => [{ source: "/", destination: "/sourdough", basePath: false, permanent: false }],
  allowedDevOrigins: ["127.0.0.1"],
  cacheComponents: true,
  partialPrefetching: true,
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
