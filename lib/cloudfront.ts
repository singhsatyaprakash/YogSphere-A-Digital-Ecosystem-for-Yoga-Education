import "server-only";

import { getSignedUrl } from "@aws-sdk/cloudfront-signer";

/**
 * Generates short-lived CloudFront signed URLs for course videos.
 *
 * Direct access to the CloudFront distribution is denied; the only way to play a
 * video is a URL signed here with our private key (RSA-SHA1, URL-safe base64 —
 * handled by @aws-sdk/cloudfront-signer). CloudFront verifies it against the
 * matching public key in the trusted key group. See docs/aws-secure-video-design-explained.md.
 */

const DEFAULT_TTL = 3600; // seconds

function cloudfrontConfig() {
  const domain = process.env.CLOUDFRONT_DOMAIN?.replace(/\/+$/, "");
  const keyPairId = process.env.CLOUDFRONT_KEY_PAIR_ID;
  const rawKey = process.env.CLOUDFRONT_PRIVATE_KEY;
  if (!domain || !keyPairId || !rawKey) {
    throw new Error(
      "CloudFront is not configured. Set CLOUDFRONT_DOMAIN, CLOUDFRONT_KEY_PAIR_ID and CLOUDFRONT_PRIVATE_KEY in .env.local"
    );
  }
  // Private key is stored base64-encoded so the PEM survives single-line env
  // storage. Fall back to using it verbatim if it already looks like a PEM.
  const privateKey = rawKey.includes("-----BEGIN")
    ? rawKey
    : Buffer.from(rawKey, "base64").toString("utf8");
  const ttl = Number(process.env.VIDEO_URL_TTL) || DEFAULT_TTL;
  return { domain, keyPairId, privateKey, ttl };
}

/**
 * Sign a video for time-limited playback.
 * @param filePath S3 key stored on the lesson, e.g. "videos/<uuid>/lesson.mp4".
 */
export function getSignedVideoUrl(filePath: string): string {
  const { domain, keyPairId, privateKey, ttl } = cloudfrontConfig();
  const url = `https://${domain}/${filePath.replace(/^\/+/, "")}`;
  const dateLessThan = new Date(Date.now() + ttl * 1000).toISOString();

  return getSignedUrl({ url, keyPairId, privateKey, dateLessThan });
}
