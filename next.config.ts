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
      {
        source: "/services/implementation/assurtiv",
        destination: "/services/implementation",
        permanent: true,
      },
      {
        source: "/implementation/assurtiv",
        destination: "/services/implementation",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
