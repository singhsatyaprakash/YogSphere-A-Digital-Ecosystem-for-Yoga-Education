/**
 * Shared constants + helpers for teacher profile images. Mirrors lib/avatar.ts
 * (student avatars) but keys live under a distinct prefix and are served through
 * a PUBLIC proxy (teacher photos appear on public course pages).
 *
 * Plain module (no server-only): `teacherImageSrc` builds a URL string and is
 * safe to call from client components too.
 */

import { ALLOWED_IMAGE_TYPES } from "@/lib/avatar";

export const TEACHER_IMAGE_PREFIX = "application_uploads/teachers_profile_images/";

/** True when `key` is one of our uploaded teacher-image S3 keys. */
export function isTeacherImageKey(value?: string | null): value is string {
  return Boolean(value && value.startsWith(TEACHER_IMAGE_PREFIX));
}

/**
 * Build the S3 key for a freshly uploaded teacher photo. Unique per upload
 * (timestamp) so replacing a photo produces a new key — the proxy URL's `?v=`
 * changes with it, busting any cached copy.
 */
export function teacherImageKey(teacherId: string, contentType: string): string {
  const ext = ALLOWED_IMAGE_TYPES[contentType] ?? "jpg";
  return `${TEACHER_IMAGE_PREFIX}${teacherId}-${Date.now()}.${ext}`;
}

/** The unique version token embedded in a key (the `<ts>` between `-` and `.`). */
function keyVersion(key: string): string {
  const base = key.slice(key.lastIndexOf("/") + 1); // "<teacherId>-<ts>.<ext>"
  const dash = base.lastIndexOf("-");
  const dot = base.lastIndexOf(".");
  if (dash === -1 || dot === -1 || dot <= dash) return "1";
  return base.slice(dash + 1, dot) || "1";
}

/**
 * Stable, non-expiring `<img>` src for a teacher's photo, or `undefined` to fall
 * back to initials. Returns the public proxy URL only for our uploaded S3 keys.
 */
export function teacherImageSrc(
  teacherId: string,
  profileImageKey?: string | null
): string | undefined {
  if (!isTeacherImageKey(profileImageKey)) return undefined;
  return `/api/teacher-image/${teacherId}?v=${keyVersion(profileImageKey)}`;
}
