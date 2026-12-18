import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    localPatterns: [
      { pathname: "/**", search: "" },
      { pathname: "/images/side-bar/card-matcher.png", search: "?v=2" },
      { pathname: "/images/side-bar/word-stacker.png", search: "?v=2" },
    ],
  },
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
