/**
 * Shared constants + helpers for course featured images. Mirrors lib/teacher-image.ts:
 * keys live under a distinct prefix and are served through a PUBLIC proxy
 * (featured images appear on public home/courses pages to logged-out visitors).
 *
 * Plain module (no server-only): `courseImageSrc` builds a URL string and is
 * safe to call from client components too.
 */

import { ALLOWED_IMAGE_TYPES } from "@/lib/avatar";

export const COURSE_IMAGE_PREFIX = "application_uploads/courses_featured_images/";

/** True when `key` is one of our uploaded course-image S3 keys. */
export function isCourseImageKey(value?: string | null): value is string {
  return Boolean(value && value.startsWith(COURSE_IMAGE_PREFIX));
}

/**
 * Build the S3 key for a freshly uploaded featured image. Unique per upload
 * (timestamp) so replacing an image produces a new key — the proxy URL's `?v=`
 * changes with it, busting any cached copy.
 */
export function courseImageKey(courseId: string, contentType: string): string {
  const ext = ALLOWED_IMAGE_TYPES[contentType] ?? "jpg";
  return `${COURSE_IMAGE_PREFIX}${courseId}-${Date.now()}.${ext}`;
}

/** The unique version token embedded in a key (the `<ts>` between `-` and `.`). */
function keyVersion(key: string): string {
  const base = key.slice(key.lastIndexOf("/") + 1); // "<courseId>-<ts>.<ext>"
  const dash = base.lastIndexOf("-");
  const dot = base.lastIndexOf(".");
  if (dash === -1 || dot === -1 || dot <= dash) return "1";
  return base.slice(dash + 1, dot) || "1";
}

/**
 * Stable, non-expiring `<img>` src for a course's featured image, or `undefined`
 * to fall back to the preset photo/gradient. Returns the public proxy URL only
 * for our uploaded S3 keys.
 */
export function courseImageSrc(
  courseId: string,
  thumbnailImageKey?: string | null
): string | undefined {
  if (!isCourseImageKey(thumbnailImageKey)) return undefined;
  return `/api/course-image/${courseId}?v=${keyVersion(thumbnailImageKey)}`;
}
