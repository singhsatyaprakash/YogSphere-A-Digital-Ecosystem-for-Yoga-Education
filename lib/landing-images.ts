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

/**
 * Alt-text rule for everything in this file: describe the photograph, and keep
 * one description per file. The same photo appears in several registries (
 * nature.jpg is a course thumbnail, a landing slot and an Instagram tile), and
 * when those drift apart the same picture gets announced three different ways
 * on one site. Where a caption already states the fact — a teacher's name under
 * their portrait — the alt describes the image instead of repeating the words.
 */
export const LANDING_IMAGES = {
  hero: {
    // Cropped to ~1.2 landscape so the whole graduating group stays in frame at
    // every breakpoint — see the hero image heights in components/landing/Hero.tsx.
    src: "/images/hero-images/hero-main.jpeg",
    alt: "Graduating students of YogSphere Yoga Vidya School holding their teacher training certificates, with the Himalayan foothills of Rishikesh behind them",
  },
  cta: {
    src: "/images/cta.jpg",
    alt: "Yoga practice outdoors at golden hour, silhouetted against a low sun",
  },
  nature: {
    src: "/images/nature.jpg",
    alt: "Misty Himalayan foothills above Rishikesh",
  },
} satisfies Record<string, LandingImage>;

/**
 * Instructor portraits, keyed by slug used in Instructors.tsx. Each card prints
 * the teacher's name and role directly beneath the photo, so the alt names the
 * shot rather than repeating that heading word for word — it still carries the
 * name for image search without a screen reader announcing it twice.
 */
export const INSTRUCTOR_IMAGES: Record<string, LandingImage> = {
  "teacher-1": {
    src: "/images/teachers/Yogi-Pramod-Sahoo.png",
    alt: "Portrait of Yogi Pramod Sahoo, yoga teacher at YogSphere Yoga Vidya School",
  },
  "teacher-2": {
    src: "/images/teachers/Yogi-Kusagra-img.webp",
    alt: "Portrait of Yogi Kushagra, yoga teacher at YogSphere Yoga Vidya School",
  },
  "teacher-3": {
    src: "/images/teachers/Yogi-Lakhi-Ram-img.webp",
    alt: "Portrait of Yogi Lakhi Ram, yoga teacher at YogSphere Yoga Vidya School",
  },
};

/**
 * Student portraits for testimonials. Intentionally empty alt: these are small
 * round avatars beside the reviewer's name and country, both of which are real
 * text in the card. They illustrate the quote rather than adding information,
 * so an empty alt lets a screen reader read the testimonial once instead of
 * prefixing each with a stock phrase — all three previously read the identical
 * "Graduate yoga teacher".
 */
export const STUDENT_IMAGES: Record<string, LandingImage> = {
  "student-1": { src: "/images/student-1.jpg", alt: "" },
  "student-2": { src: "/images/student-2.jpg", alt: "" },
  "student-3": { src: "/images/student-3.jpg", alt: "" },
};

/**
 * Course-thumbnail photos keyed by the same `thumbnail` value stored on each
 * course (navy / plum / gold / blue / terracotta). Falls back to a color
 * gradient (see `thumbGradient`) when a key has no photo.
 */
export const COURSE_THUMB_IMAGES: Record<string, LandingImage> = {
  navy: { src: "/images/pose.jpg", alt: "Student holding a standing yoga asana" },
  plum: { src: "/images/meditation.jpg", alt: "Student seated cross-legged in meditation" },
  gold: { src: "/images/breath.jpg", alt: "Student practising seated pranayama breathing" },
  // Same file as `plum`, so it carries the same description — these two keys are
  // different course colours, not different photographs.
  blue: { src: "/images/meditation.jpg", alt: "Student seated cross-legged in meditation" },
  // Same file as LANDING_IMAGES.nature. "Nature and Ayurveda" described the
  // course category rather than the picture, which is not what alt text is for.
  terracotta: { src: "/images/nature.jpg", alt: "Misty Himalayan foothills above Rishikesh" },
};

export function courseThumbImage(key?: string | null): LandingImage | null {
  if (!key) return null;
  return COURSE_THUMB_IMAGES[key] ?? null;
}
