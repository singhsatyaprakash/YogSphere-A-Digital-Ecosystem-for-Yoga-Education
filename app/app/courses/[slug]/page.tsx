import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Progress } from "@/models/Progress";
import { Review } from "@/models/Review";
import { serializeCourse, serializeLessonWatch } from "@/lib/serializers";
import { CoursePlayer } from "@/components/student/CoursePlayer";

export const dynamic = "force-dynamic";

export default async function StudentCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();
  if (!session?.user) redirect(`/login?callbackUrl=/app/courses/${slug}`);

  await dbConnect();
  const doc = await Course.findOne({ slug, isPublished: true });
  if (!doc) notFound();
  const course = serializeCourse(doc);

  const isAdmin = session.user.role === "admin";
  const owned =
    isAdmin ||
    Boolean(
      await Purchase.exists({
        userId: session.user.id,
        courseId: course.id,
        status: "completed",
      })
    );

  const hasPreview = course.modules.some((m) =>
    m.lessons.some((l) => l.isFreePreview)
  );
  if (!owned && !hasPreview) redirect(`/courses/${slug}`);

  const [progress, hasReview] = owned
    ? await Promise.all([
        Progress.findOne({ userId: session.user.id, courseId: course.id }),
        Review.exists({ userId: session.user.id, courseId: course.id }),
      ])
    : [null, null];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[18px] font-bold text-navy">{course.title}</h2>
          <p className="text-[12.5px] text-ink-muted">
            {course.instructor.name}
            {course.instructor.title ? ` · ${course.instructor.title}` : ""}
          </p>
        </div>
        <Link
          href="/app/courses"
          className="text-[13px] font-semibold text-ink-muted hover:text-navy"
        >
          ← My Courses
        </Link>
      </div>
      <CoursePlayer
        course={course}
        owned={owned}
        initialCompleted={progress?.completedLessonIds ?? []}
        initialLastLessonId={progress?.lastLessonId ?? null}
        initialLessonWatch={serializeLessonWatch(progress)}
        hasReview={Boolean(hasReview)}
      />
    </div>
  );
}
