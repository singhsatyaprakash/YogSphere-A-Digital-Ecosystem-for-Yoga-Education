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
  async redirects() {
    return [
      // The Part 2 course shipped with "traning" misspelled in its slug. The
      // slug is renamed in Mongo (the source of truth); this keeps the old URL
      // alive for anything already pointing at it — indexed results, inbound
      // links, bookmarks. 308 so search engines transfer ranking to the new URL
      // rather than treating it as a temporary detour.
      //
      // Safe to drop once Search Console shows no impressions on the old URL,
      // realistically a year out. Until then it costs one routing rule.
      {
        source: "/courses/100-hour-teacher-traning-part-2",
        destination: "/courses/100-hour-teacher-training-part-2",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
