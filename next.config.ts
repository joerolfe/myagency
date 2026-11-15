import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Pin the project root to this folder. Without it, a stray lockfile higher up
  // (e.g. in the home directory) makes Turbopack resolve modules from the wrong place.
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
    ],
  },
  // Lets phones on the same Wi-Fi load the dev server via its LAN IP
  // (e.g. http://192.168.1.x:3000) instead of only localhost.
  allowedDevOrigins: ["192.168.1.*"],
};

export default nextConfig;
