import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "d8woh22woc6bf.cloudfront.net",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/our-community",
        destination: "/our-communities",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
