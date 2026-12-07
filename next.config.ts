import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: true,
  allowedDevOrigins: ["127.0.0.1"],
  async rewrites() {
    return [
      { source: "/_app/health", destination: "/api/health/" },
      { source: "/_app/health/", destination: "/api/health/" },
    ];
  },
};

export default nextConfig;
