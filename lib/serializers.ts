/**
 * Shapes Mongoose docs into plain JSON-safe objects for client components.
 * The lesson video field (filePath) is ALWAYS stripped here —
 * video is only ever reachable through /api/video/[lessonId].
 */

import { teacherImageSrc } from "@/lib/teacher-image";
import { courseImageSrc } from "@/lib/course-image";
import type { LessonWatch } from "@/lib/lesson-progress";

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

/** A teacher attached to a course, with the topic they teach on it. */
export interface PublicCourseTeacher {
  teacherId: string;
  name: string;
  title?: string;
  imageSrc?: string;
  topic: string;
  bio?: string;
  specialization?: string;
  experienceYears?: number;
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
  featuredImageSrc?: string;
  features: string[];
  tags: string[];
  instructor: { name: string; title?: string };
  teachers: PublicCourseTeacher[];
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
    featuredImageSrc: courseImageSrc(String(c._id), c.thumbnailImageKey),
    features: c.features ?? [],
    tags: c.tags ?? [],
    instructor: {
      name: c.instructor?.name ?? "",
      title: c.instructor?.title ?? undefined,
    },
    // teacherId may be a populated Teacher doc (public detail page) or a raw
    // ObjectId (admin builder, which resolves names from teacherOptions instead).
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    teachers: (c.teachers ?? []).map((t: any) => {
      const tt = t.teacherId && typeof t.teacherId === "object" ? t.teacherId : null;
      return {
        teacherId: tt ? String(tt._id) : String(t.teacherId ?? ""),
        name: tt?.name ?? "",
        title: tt?.title || undefined,
        imageSrc: tt
          ? teacherImageSrc(String(tt._id), tt.profileImageKey)
          : undefined,
        topic: t.topic ?? "",
        bio: tt?.bio || undefined,
        specialization: tt?.specialization || undefined,
        experienceYears:
          typeof tt?.experienceYears === "number" ? tt.experienceYears : undefined,
      };
    }),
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

/* ---------------------------------------------------------------- *
 * Progress
 * ---------------------------------------------------------------- */

/**
 * Flattens a Progress doc's `lessonWatch` Map of subdocuments into a plain
 * object of raw numbers, so it can cross the server→client boundary.
 * Tolerates a missing doc (student has never opened the course) and a plain
 * object (a `.lean()` query returns one instead of a Map).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeLessonWatch(doc: any): Record<string, LessonWatch> {
  const raw = doc?.lessonWatch;
  if (!raw) return {};
  const entries: [string, unknown][] =
    raw instanceof Map ? [...raw.entries()] : Object.entries(raw);
  return Object.fromEntries(
    entries.map(([lessonId, w]) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const v = w as any;
      return [
        lessonId,
        {
          watchedSec: Number(v?.watchedSec) || 0,
          lastPositionSec: Number(v?.lastPositionSec) || 0,
        },
      ];
    })
  );
}

/* ---------------------------------------------------------------- *
 * Teachers
 * ---------------------------------------------------------------- */

export interface AdminTeacher {
  id: string;
  name: string;
  title: string;
  bio: string;
  specialization: string;
  experienceYears?: number;
  imageSrc?: string;
  isActive: boolean;
  order: number;
  createdAt: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeTeacher(doc: any): AdminTeacher {
  const t = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const id = String(t._id);
  return {
    id,
    name: t.name ?? "",
    title: t.title ?? "",
    bio: t.bio ?? "",
    specialization: t.specialization ?? "",
    experienceYears:
      typeof t.experienceYears === "number" ? t.experienceYears : undefined,
    imageSrc: teacherImageSrc(id, t.profileImageKey),
    isActive: Boolean(t.isActive),
    order: t.order ?? 0,
    createdAt: t.createdAt ? new Date(t.createdAt).toISOString() : "",
  };
}

export interface AdminCoupon {
  id: string;
  code: string;
  discountType: "percent" | "fixed" | "full";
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

/* ---------------------------------------------------------------- *
 * Support tickets & FAQ
 * ---------------------------------------------------------------- */

export interface TicketMessage {
  id: string;
  authorRole: "student" | "admin";
  body: string;
  createdAt: string;
}

export interface InternalNote {
  id: string;
  body: string;
  createdAt: string;
}

export interface StudentTicket {
  id: string;
  subject: string;
  category: string;
  status: "open" | "pending" | "resolved" | "closed";
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminTicket extends StudentTicket {
  student: { id: string; name: string; email: string };
  internalNotes: InternalNote[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serializeMessages(raw: any[]): TicketMessage[] {
  return (raw ?? []).map((m) => ({
    id: String(m._id),
    authorRole: m.authorRole,
    body: m.body,
    createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : "",
  }));
}

/** Student-facing ticket — NEVER includes internal notes. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeTicketStudent(doc: any): StudentTicket {
  const t = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(t._id),
    subject: t.subject,
    category: t.category ?? "other",
    status: t.status,
    messages: serializeMessages(t.messages),
    createdAt: t.createdAt ? new Date(t.createdAt).toISOString() : "",
    updatedAt: t.updatedAt ? new Date(t.updatedAt).toISOString() : "",
  };
}

/** Admin-facing ticket — includes internal notes and the student's identity.
 *  Expects `userId` populated with { name, email }. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeTicketAdmin(doc: any): AdminTicket {
  const t = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const u = t.userId && typeof t.userId === "object" ? t.userId : null;
  return {
    ...serializeTicketStudent(doc),
    student: {
      id: u ? String(u._id) : String(t.userId ?? ""),
      name: u?.name ?? "Unknown",
      email: u?.email ?? "",
    },
    internalNotes: (t.internalNotes ?? []).map(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (n: any) => ({
        id: String(n._id),
        body: n.body,
        createdAt: n.createdAt ? new Date(n.createdAt).toISOString() : "",
      })
    ),
  };
}

export interface PublicFaq {
  id: string;
  question: string;
  answer: string;
  order: number;
  isPublished: boolean;
  createdAt: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeFaq(doc: any): PublicFaq {
  const f = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(f._id),
    question: f.question,
    answer: f.answer,
    order: f.order ?? 0,
    isPublished: Boolean(f.isPublished),
    createdAt: f.createdAt ? new Date(f.createdAt).toISOString() : "",
  };
}

/* ---------------------------------------------------------------- *
 * Course reviews
 * ---------------------------------------------------------------- */

export interface PublicReview {
  id: string;
  rating: number;
  comment: string;
  authorName: string;
  createdAt: string;
}

/** Approved review for the public course page. Expects `userId` populated with { name }. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeReviewPublic(doc: any): PublicReview {
  const r = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const u = r.userId && typeof r.userId === "object" ? r.userId : null;
  return {
    id: String(r._id),
    rating: r.rating,
    comment: r.comment ?? "",
    authorName: u?.name ?? "Student",
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : "",
  };
}

export interface AdminReview {
  id: string;
  rating: number;
  comment: string;
  status: "pending" | "approved" | "rejected";
  student: { id: string; name: string; email: string };
  course: { id: string; title: string };
  createdAt: string;
}

/** Review for the admin queue. Expects `userId` + `courseId` populated. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeReviewAdmin(doc: any): AdminReview {
  const r = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const u = r.userId && typeof r.userId === "object" ? r.userId : null;
  const c = r.courseId && typeof r.courseId === "object" ? r.courseId : null;
  return {
    id: String(r._id),
    rating: r.rating,
    comment: r.comment ?? "",
    status: r.status,
    student: {
      id: u ? String(u._id) : String(r.userId ?? ""),
      name: u?.name ?? "Unknown",
      email: u?.email ?? "",
    },
    course: {
      id: c ? String(c._id) : String(r.courseId ?? ""),
      title: c?.title ?? "Deleted course",
    },
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : "",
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
