import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  // Standalone mode: traces imports and bundles only used modules (~50-100 MB)
  // vs full node_modules (~300-500 MB). Generates .next/standalone/server.js.
  output: 'standalone',
};

export default nextConfig;
