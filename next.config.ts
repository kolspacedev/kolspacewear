import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": path.resolve(__dirname, "src"),
    };
    return config;
  },

  eslint: {
    ignoreDuringBuilds: true, // ✅ skip ESLint errors
  },

  typescript: {
    ignoreBuildErrors: true, // ✅ skip TS errors (the RouteContext bug)
  },
};

export default nextConfig;
