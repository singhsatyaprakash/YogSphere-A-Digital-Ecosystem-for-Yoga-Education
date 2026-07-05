import Link from "next/link";
import { BookOpen } from "lucide-react";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Progress } from "@/models/Progress";
import { serializeCourseCard } from "@/lib/serializers";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Badge, CATEGORY_TONE } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { thumbGradient } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MyCoursesPage() {
  const session = await auth();
  if (!session?.user) return null; // layout redirects

  await dbConnect();
  const purchases = await Purchase.find({
    userId: session.user.id,
    status: "completed",
  }).sort({ createdAt: -1 });

  const courseIds = purchases.map((p) => p.courseId);
  const [courses, progresses] = await Promise.all([
    Course.find({ _id: { $in: courseIds } }),
    Progress.find({ userId: session.user.id, courseId: { $in: courseIds } }),
  ]);

  const progressMap = new Map(
    progresses.map((p) => [String(p.courseId), p.completedLessonIds.length])
  );

  const items = courseIds
    .map((id) => courses.find((c) => String(c._id) === String(id)))
    .filter(Boolean)
    .map((doc) => {
      const card = serializeCourseCard(doc);
      const done = progressMap.get(card.id) ?? 0;
      const percent = card.totalLessons
        ? Math.round((done / card.totalLessons) * 100)
        : 0;
      return { card, done, percent };
    });

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen size={28} />}
        title="You haven't enrolled in any courses yet"
        description="Browse our programs and start your yoga teaching journey today."
        action={
          <Link href="/#courses">
            <Button>Browse Courses</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-[22px] sm:grid-cols-2 xl:grid-cols-3">
      {items.map(({ card, done, percent }) => (
        <Card key={card.id} className="flex flex-col overflow-hidden">
          <div
            className="flex h-[110px] items-center justify-center"
            style={{ background: thumbGradient(card.thumbnail) }}
          >
            <span className="text-lg font-bold tracking-wide text-white/95">
              {card.level ?? card.category.toUpperCase()}
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <div className="mb-2">
              <Badge tone={CATEGORY_TONE[card.category] ?? "gray"}>
                {card.category}
              </Badge>
            </div>
            <h3 className="mb-1 text-[15.5px] font-bold text-navy">
              {card.title}
            </h3>
            <p className="mb-4 text-[12.5px] text-ink-muted">
              {card.instructor.name}
            </p>
            <div className="mb-1.5 flex items-center gap-3">
              <ProgressBar percent={percent} className="flex-1" />
              <span className="text-[12px] font-bold text-navy">
                {percent}%
              </span>
            </div>
            <p className="mb-4 text-[11.5px] text-ink-muted">
              {done} of {card.totalLessons} lessons completed
            </p>
            <Link href={`/app/courses/${card.slug}`} className="mt-auto">
              <Button
                variant={percent >= 100 ? "green" : "primary"}
                className="w-full"
              >
                {percent >= 100
                  ? "Review Course"
                  : percent > 0
                    ? "Resume Learning"
                    : "Start Learning"}
              </Button>
            </Link>
          </div>
        </Card>
      ))}
    </div>
  );
}
