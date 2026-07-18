/**
 * Shared constants + helpers for student profile images.
 *
 * Uploaded avatars live in the private S3 bucket under PROFILE_IMAGE_PREFIX and
 * are served back through the proxy route /api/avatar/[userId] (no CloudFront
 * signing, no expiry). The stored `User.avatarUrl` holds the S3 key; external
 * Google photo URLs (http…) are intentionally ignored by `avatarSrc`.
 *
 * Plain module (no server-only): `avatarSrc` builds a URL string and is safe to
 * call from client components too.
 */

export const PROFILE_IMAGE_PREFIX = "application_uploads/profile_images/";

/** Allowed upload content types → file extension. */
export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const MAX_AVATAR_BYTES = 4 * 1024 * 1024; // 4 MB

/** True when `key` is one of our uploaded-avatar S3 keys (not a Google URL). */
export function isProfileImageKey(value?: string | null): value is string {
  return Boolean(value && value.startsWith(PROFILE_IMAGE_PREFIX));
}

/**
 * Build the S3 key for a freshly uploaded avatar. Unique per upload (timestamp)
 * so replacing a photo produces a new key — the proxy URL's `?v=` changes with
 * it, busting any cached copy.
 */
export function profileImageKey(userId: string, contentType: string): string {
  const ext = ALLOWED_IMAGE_TYPES[contentType] ?? "jpg";
  return `${PROFILE_IMAGE_PREFIX}${userId}-${Date.now()}.${ext}`;
}

/** The unique version token embedded in a key (the `<ts>` between `-` and `.`). */
function keyVersion(key: string): string {
  const base = key.slice(key.lastIndexOf("/") + 1); // "<userId>-<ts>.<ext>"
  const dash = base.lastIndexOf("-");
  const dot = base.lastIndexOf(".");
  if (dash === -1 || dot === -1 || dot <= dash) return "1";
  return base.slice(dash + 1, dot) || "1";
}

/**
 * Stable, non-expiring `<img>` src for a user's avatar, or `undefined` to fall
 * back to initials. Returns the proxy URL only for our uploaded S3 keys; stored
 * Google URLs (http…) are ignored by design.
 */
export function avatarSrc(
  userId: string,
  avatarUrl?: string | null
): string | undefined {
  if (!isProfileImageKey(avatarUrl)) return undefined;
  return `/api/avatar/${userId}?v=${keyVersion(avatarUrl)}`;
}
