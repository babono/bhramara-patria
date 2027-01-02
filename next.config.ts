import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Serve images as they are: they are already small, and Vercel's free plan stops
    // resizing (error 402) once its monthly limit is used up.
    unoptimized: true,
  },
  redirects: async () => [{ source: "/tools", destination: "/pk-236", permanent: true }],
};

export default nextConfig;
