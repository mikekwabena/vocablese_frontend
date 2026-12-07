import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
