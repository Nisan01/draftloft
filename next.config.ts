import type { NextConfig } from "next";

const nextConfig: NextConfig = {
   // Dev logs print every server action's arguments; Publish sends whole images, which floods the terminal.
   logging: { serverFunctions: false },
   allowedDevOrigins: ['192.168.117.1', '192.168.1.131', '192.168.169.1'],
   images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
   },
};

export default nextConfig;
