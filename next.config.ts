import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      {
        source: "/journey",
        destination: "/dashboard",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
