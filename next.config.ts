import type { NextConfig } from "next";

const nextConfig: NextConfig = {
   poweredByHeader: false,
   // Basic protection on every page: no framing by other sites (clickjacking), no type sniffing,
   // no full addresses leaked to other sites, and no camera, microphone or location access.
   async headers() {
     return [
       {
         source: "/:path*",
         headers: [
           { key: "X-Frame-Options", value: "SAMEORIGIN" },
           { key: "X-Content-Type-Options", value: "nosniff" },
           { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
           { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
           { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
         ],
       },
     ];
   },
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
