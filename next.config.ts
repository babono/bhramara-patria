import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Video stills on the PK-236 page.
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
  redirects: async () => [{ source: "/tools", destination: "/pk-236", permanent: true }],
};

export default nextConfig;
