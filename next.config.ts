import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    authInterrupts: true,
    serverActions: {
      bodySizeLimit: "4mb"
    }
  },
  images: {
    remotePatterns: []
  }
};

export default nextConfig;
