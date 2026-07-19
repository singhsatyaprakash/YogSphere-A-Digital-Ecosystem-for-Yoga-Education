/**
 * Promotional course tags ("badges") shown as pills on course cards and the
 * course detail header. Admins pick from PRESET_COURSE_TAGS or add custom text
 * in the course add/edit forms; tags are stored as a plain string[] on the
 * Course model. This module is the single source of truth for the preset list
 * and each tag's pill color, so the admin control and the public pills match.
 */

export const PRESET_COURSE_TAGS = [
  "Most Popular",
  "Best Value",
  "New",
  "Limited Seats",
  "Certified",
] as const;

// Distinct pill color per preset. Full literal class strings (not built by
// concatenation) so Tailwind keeps them in the build. Custom / unknown tags
// fall back to DEFAULT_TAG_CLASS.
const TAG_CLASSES: Record<string, string> = {
  "Most Popular": "bg-gold text-white",
  "Best Value": "bg-plum text-white",
  New: "bg-sage text-white",
  "Limited Seats": "bg-red-600 text-white",
  Certified: "bg-navy text-white",
};

const DEFAULT_TAG_CLASS = "bg-navy-soft text-navy"; // custom / unknown tags

/** Tailwind background + text color classes for a tag's pill. */
export function tagPillClass(tag: string): string {
  return TAG_CLASSES[tag] ?? DEFAULT_TAG_CLASS;
}

/** Max number of tags allowed per course (mirrors the API zod cap). */
export const MAX_COURSE_TAGS = 6;
