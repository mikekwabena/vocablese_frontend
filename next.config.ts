import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    localPatterns: [
      { pathname: "/**", search: "" },
      { pathname: "/images/side-bar/card-matcher.png", search: "?v=2" },
      { pathname: "/images/side-bar/word-stacker.png", search: "?v=2" },
    ],
    remotePatterns: [
      { protocol: "https", hostname: "img.clerk.com" },
      { protocol: "https", hostname: "images.clerk.dev" },
    ],
  },
  async redirects() {
    return [
      {
        source: "/train-review",
        destination: "/train_review",
        permanent: false,
      },
      {
        source: "/journey_v2",
        destination: "/train_review",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
