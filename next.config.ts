import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the profile-image multipart upload (≤4 MB) plus headroom. Note: App
  // Router route handlers stream the body, so the hard limit is enforced in the
  // route itself; this documents the intended ceiling and covers Server Actions.
  experimental: {
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default nextConfig;
