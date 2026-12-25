import type { NextConfig } from "next";

/**
 * GitHub Pages build (.github/workflows/deploy-pages.yml): static export served
 * from a sub-path. Without GITHUB_PAGES=true the normal build is unchanged.
 */
const isPages = process.env.GITHUB_PAGES === "true";

const pagesConfig: NextConfig = {
  output: "export",
  // Not supported together with output: "export".
  cacheComponents: false,
  partialPrefetching: false,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  images: { loader: "custom", loaderFile: "./src/lib/pagesImageLoader.ts" },
};

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  ...(isPages ? pagesConfig : {}),
};

export default nextConfig;
