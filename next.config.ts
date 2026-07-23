import type { NextConfig } from "next";
import { wordpressHostname } from "./lib/wordpress";

// Blog featured images are served from the headless WordPress site, so
// next/image needs its hostname allow-listed. The site may not be configured
// yet — no URL simply means no remote patterns, never a build failure.
const wpHost = wordpressHostname();

const nextConfig: NextConfig = {
  // Allow the profile-image multipart upload (≤4 MB) plus headroom. Note: App
  // Router route handlers stream the body, so the hard limit is enforced in the
  // route itself; this documents the intended ceiling and covers Server Actions.
  experimental: {
    serverActions: { bodySizeLimit: "5mb" },
  },
  images: {
    remotePatterns: wpHost
      ? [
          { protocol: "https", hostname: wpHost },
          // WordPress serves media from the same host; allow a bare www variant
          // so a site reachable either way doesn't 400 on images.
          {
            protocol: "https",
            hostname: wpHost.startsWith("www.") ? wpHost.slice(4) : `www.${wpHost}`,
          },
        ]
      : [],
  },
};

export default nextConfig;
