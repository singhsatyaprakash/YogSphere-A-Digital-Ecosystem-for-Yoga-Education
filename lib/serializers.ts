/**
 * Shapes Mongoose docs into plain JSON-safe objects for client components.
 * The lesson video field (filePath) is ALWAYS stripped here —
 * video is only ever reachable through /api/video/[lessonId].
 */

export interface PublicLesson {
  id: string;
  title: string;
  order: number;
  durationSec: number;
  isFreePreview: boolean;
  description?: string;
  hasVideo: boolean;
}

export interface PublicModule {
  id: string;
  title: string;
  order: number;
  lessons: PublicLesson[];
}

export interface PublicCourse {
  id: string;
  title: string;
  slug: string;
  subtitle?: string;
  description: string;
  category: string;
  level?: string;
  durationLabel: string;
  priceUSD: number;
  compareAtPriceUSD?: number;
  thumbnail: string;
  features: string[];
  instructor: { name: string; title?: string };
  modules: PublicModule[];
  totalLessons: number;
  totalDurationSec: number;
  isPublished: boolean;
  order: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeCourse(doc: any): PublicCourse {
  const c = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(c._id),
    title: c.title,
    slug: c.slug,
    subtitle: c.subtitle ?? undefined,
    description: c.description ?? "",
    category: c.category,
    level: c.level ?? undefined,
    durationLabel: c.durationLabel ?? "",
    priceUSD: c.priceUSD,
    compareAtPriceUSD: c.compareAtPriceUSD ?? undefined,
    thumbnail: c.thumbnail ?? "navy",
    features: c.features ?? [],
    instructor: {
      name: c.instructor?.name ?? "",
      title: c.instructor?.title ?? undefined,
    },
    modules: (c.modules ?? [])
      .slice()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((m: any) => ({
        id: String(m._id),
        title: m.title,
        order: m.order ?? 0,
        lessons: (m.lessons ?? [])
          .slice()
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((l: any) => ({
            id: String(l._id),
            title: l.title,
            order: l.order ?? 0,
            durationSec: l.durationSec ?? 0,
            isFreePreview: Boolean(l.isFreePreview),
            description: l.description ?? undefined,
            hasVideo: Boolean(l.filePath),
          })),
      })),
    totalLessons: c.totalLessons ?? 0,
    totalDurationSec: c.totalDurationSec ?? 0,
    isPublished: Boolean(c.isPublished),
    order: c.order ?? 0,
  };
}

/** Admin view — lessons include video wiring (S3 filePath). */
export interface AdminLesson extends PublicLesson {
  filePath?: string;
}

export interface AdminCourse extends Omit<PublicCourse, "modules"> {
  modules: (Omit<PublicModule, "lessons"> & { lessons: AdminLesson[] })[];
}

interface RawLesson {
  _id: unknown;
  filePath?: string;
}

interface RawModule {
  _id: unknown;
  lessons?: RawLesson[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeCourseAdmin(doc: any): AdminCourse {
  const c = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const rawModules: RawModule[] = c.modules ?? [];
  const base = serializeCourse(doc);
  return {
    ...base,
    modules: base.modules.map((m) => {
      const rawModule = rawModules.find((rm) => String(rm._id) === m.id);
      return {
        ...m,
        lessons: m.lessons.map((l) => {
          const rawLesson = (rawModule?.lessons ?? []).find(
            (rl) => String(rl._id) === l.id
          );
          return {
            ...l,
            filePath: rawLesson?.filePath ?? undefined,
          };
        }),
      };
    }),
  };
}

export interface AdminCoupon {
  id: string;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  courseIds: string[];
  maxRedemptions?: number;
  timesRedeemed: number;
  expiresAt?: string;
  isActive: boolean;
  createdAt: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeCoupon(doc: any): AdminCoupon {
  const c = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(c._id),
    code: c.code,
    discountType: c.discountType,
    discountValue: c.discountValue,
    courseIds: (c.courseIds ?? []).map((id: unknown) => String(id)),
    maxRedemptions: c.maxRedemptions ?? undefined,
    timesRedeemed: c.timesRedeemed ?? 0,
    expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString() : undefined,
    isActive: Boolean(c.isActive),
    createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : "",
  };
}

/** Card-level course data (no curriculum) for grids. */
export type CourseCardData = Omit<PublicCourse, "modules">;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeCourseCard(doc: any): CourseCardData {
  const full: Partial<PublicCourse> = { ...serializeCourse(doc) };
  delete full.modules;
  return full as CourseCardData;
}
