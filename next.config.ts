import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["three", "@react-three/fiber", "@react-three/postprocessing"],
  },
};

export default nextConfig;