/**
 * Central registry of landing-page imagery.
 *
 * Every landing photo is a *swappable slot*: to use the school's own
 * photography, just replace the file at `src` (keep the same path) or point
 * these entries at new files under `public/images/`. Alt text lives here too.
 *
 * Current photos are license-free (Unsplash, free for commercial use).
 */
export type LandingImage = { src: string; alt: string };

export const LANDING_IMAGES = {
  hero: {
    src: "/images/hero.jpg",
    alt: "Yogi practicing at sunrise by the Ganga in Rishikesh",
  },
  cta: {
    src: "/images/cta.jpg",
    alt: "Calm outdoor yoga practice at golden hour",
  },
  nature: {
    src: "/images/nature.jpg",
    alt: "Misty Himalayan foothills above Rishikesh",
  },
} satisfies Record<string, LandingImage>;

/** Instructor portraits, keyed by slug used in Instructors.tsx. */
export const INSTRUCTOR_IMAGES: Record<string, LandingImage> = {
  "teacher-1": { src: "/images/teacher-1.jpg", alt: "Portrait of a senior yoga instructor" },
  "teacher-2": { src: "/images/teacher-2.jpg", alt: "Portrait of a meditation and pranayama teacher" },
  "teacher-3": { src: "/images/teacher-3.jpg", alt: "Portrait of an advanced yoga instructor" },
};

/** Student portraits for testimonials. */
export const STUDENT_IMAGES: Record<string, LandingImage> = {
  "student-1": { src: "/images/student-1.jpg", alt: "Graduate yoga teacher" },
  "student-2": { src: "/images/student-2.jpg", alt: "Graduate yoga teacher" },
  "student-3": { src: "/images/student-3.jpg", alt: "Graduate yoga teacher" },
};

/**
 * Course-thumbnail photos keyed by the same `thumbnail` value stored on each
 * course (navy / plum / gold / blue / terracotta). Falls back to a color
 * gradient (see `thumbGradient`) when a key has no photo.
 */
export const COURSE_THUMB_IMAGES: Record<string, LandingImage> = {
  navy: { src: "/images/pose.jpg", alt: "Yoga asana practice" },
  plum: { src: "/images/meditation.jpg", alt: "Seated meditation" },
  gold: { src: "/images/breath.jpg", alt: "Pranayama breathing practice" },
  blue: { src: "/images/meditation.jpg", alt: "Meditation practice" },
  terracotta: { src: "/images/nature.jpg", alt: "Nature and Ayurveda" },
};

export function courseThumbImage(key?: string | null): LandingImage | null {
  if (!key) return null;
  return COURSE_THUMB_IMAGES[key] ?? null;
}
