import type { NextConfig } from "next";

// The site is exported as plain static files (./out) and served by GitHub Pages.
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
