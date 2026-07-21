import Link from "next/link";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Megaphone,
  PlayCircle,
  TrendingUp,
} from "lucide-react";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Progress } from "@/models/Progress";
import { Certificate } from "@/models/Certificate";
import { Announcement } from "@/models/Announcement";
import { serializeCourseCard } from "@/lib/serializers";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import { CourseThumb } from "@/components/ui/CourseThumb";
import { DashboardTour } from "@/components/shell/DashboardTour";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const session = await auth();
  if (!session?.user) return null;
  const userId = session.user.id;

  await dbConnect();
  const purchases = await Purchase.find({
    userId,
    status: "completed",
  }).sort({ createdAt: -1 });
  const courseIds = purchases.map((p) => p.courseId);

  const [ownedCourses, progresses, certCount, announcements, recommended] =
    await Promise.all([
      Course.find({ _id: { $in: courseIds } }),
      Progress.find({ userId, courseId: { $in: courseIds } }),
      Certificate.countDocuments({ userId, status: "approved" }),
      Announcement.find({ audience: "all" })
        .sort({ pinned: -1, createdAt: -1 })
        .limit(3),
      Course.find({ isPublished: true, _id: { $nin: courseIds } })
        .sort({ order: 1 })
        .limit(3),
    ]);

  const progressMap = new Map(
    progresses.map((p) => [String(p.courseId), p])
  );

  const enrolled = courseIds
    .map((id) => ownedCourses.find((c) => String(c._id) === String(id)))
    .filter(Boolean)
    .map((doc) => {
      const card = serializeCourseCard(doc);
      const prog = progressMap.get(card.id);
      const done = prog?.completedLessonIds.length ?? 0;
      const percent = card.totalLessons
        ? Math.round((done / card.totalLessons) * 100)
        : 0;
      return { card, done, percent };
    });

  const totalLessonsDone = progresses.reduce(
    (n, p) => n + p.completedLessonIds.length,
    0
  );
  const inProgress = enrolled.filter((e) => e.percent < 100);
  const firstName = (session.user.name ?? "Student").split(" ")[0];

  const stats = [
    {
      label: "Courses Enrolled",
      value: enrolled.length,
      icon: <BookOpen size={17} />,
      bg: "bg-plum-soft text-plum-dark",
    },
    {
      label: "Lessons Completed",
      value: totalLessonsDone,
      icon: <CheckCircle2 size={17} />,
      bg: "bg-wa-green-soft text-wa-green-dark",
    },
    {
      label: "Courses Finished",
      value: enrolled.filter((e) => e.percent >= 100).length,
      icon: <TrendingUp size={17} />,
      bg: "bg-[#e3f0fb] text-[#1e6fb8]",
    },
    {
      label: "Certificates",
      value: certCount,
      icon: <Award size={17} />,
      bg: "bg-gold-soft text-gold-dark",
    },
  ];

  return (
    <div>
      <DashboardTour firstName={firstName} />

      <div className="mb-7">
        <h2 className="text-[22px] font-bold text-navy">
          Namaste, {firstName} 🙏
        </h2>
        <p className="text-[13.5px] text-ink-muted">
          {inProgress.length > 0
            ? "Pick up where you left off — your practice is waiting."
            : "Ready to begin your journey?"}
        </p>
      </div>

      {/* Stats */}
      <div
        data-tour="stats"
        className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4"
      >
        {stats.map((s) => (
          <Card key={s.label} className="flex items-center gap-3.5 p-4">
            <span
              className={`flex size-[38px] shrink-0 items-center justify-center rounded-[9px] ${s.bg}`}
            >
              {s.icon}
            </span>
            <span>
              <p className="text-[20px] font-bold leading-tight text-navy">
                {s.value}
              </p>
              <p className="text-[11.5px] text-ink-muted">{s.label}</p>
            </span>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          {/* Continue learning */}
          <section data-tour="continue">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-navy">
                Continue Learning
              </h3>
              <Link
                href="/app/courses"
                className="text-[12.5px] font-semibold text-plum-dark hover:underline"
              >
                View all →
              </Link>
            </div>
            {enrolled.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="mb-3 text-[14px] font-semibold text-navy">
                  You haven&apos;t enrolled in any course yet.
                </p>
                <Link href="/#courses">
                  <Button>Browse Courses</Button>
                </Link>
              </Card>
            ) : (
              <div className="space-y-3">
                {(inProgress.length > 0 ? inProgress : enrolled)
                  .slice(0, 3)
                  .map(({ card, done, percent }) => (
                    <Card
                      key={card.id}
                      className="flex flex-wrap items-center gap-4 p-4"
                    >
                      <CourseThumb
                        imageSrc={card.featuredImageSrc}
                        thumbnail={card.thumbnail}
                        label={card.level ?? ""}
                        className="h-[72px] w-24 shrink-0 rounded-[10px]"
                        labelClassName="text-[13px] font-bold text-white/95"
                      />
                      <div className="min-w-[180px] flex-1">
                        <p className="text-[14px] font-bold text-navy">
                          {card.title}
                        </p>
                        <p className="mb-2 text-[12px] text-ink-muted">
                          {card.instructor.name} · {done}/{card.totalLessons}{" "}
                          lessons
                        </p>
                        <div className="flex items-center gap-3">
                          <ProgressBar percent={percent} className="flex-1" />
                          <span className="text-[12px] font-bold text-navy">
                            {percent}%
                          </span>
                        </div>
                      </div>
                      <Link href={`/app/courses/${card.slug}`}>
                        <Button size="sm">
                          <PlayCircle size={14} />
                          {percent > 0 ? "Resume" : "Start"}
                        </Button>
                      </Link>
                    </Card>
                  ))}
              </div>
            )}
          </section>

          {/* Recommended */}
          {recommended.length > 0 && (
            <section>
              <h3 className="mb-4 text-[16px] font-bold text-navy">
                Recommended for You
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recommended.map((doc) => {
                  const card = serializeCourseCard(doc);
                  return (
                    <Card key={card.id} className="flex flex-col overflow-hidden">
                      <CourseThumb
                        imageSrc={card.featuredImageSrc}
                        thumbnail={card.thumbnail}
                        label={card.level ?? ""}
                        className="h-[84px]"
                        labelClassName="text-[15px] font-bold text-white/95"
                      />
                      <div className="flex flex-1 flex-col p-4">
                        <p className="mb-1 text-[13.5px] font-bold text-navy">
                          {card.title}
                        </p>
                        <p className="mb-3 text-[11.5px] text-ink-muted">
                          {card.durationLabel}
                        </p>
                        <Link
                          href={`/courses/${card.slug}`}
                          className="mt-auto"
                        >
                          <Button variant="navy" size="sm" className="w-full">
                            Enroll Now
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right rail: announcements */}
        <aside data-tour="announcements">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone size={16} className="text-plum" /> Announcements
              </CardTitle>
            </CardHeader>
            <CardBody className="space-y-4">
              {announcements.length === 0 ? (
                <p className="text-[13px] text-ink-muted">
                  No announcements yet.
                </p>
              ) : (
                announcements.map((a) => (
                  <div
                    key={String(a._id)}
                    className="border-b border-sand pb-4 last:border-0 last:pb-0"
                  >
                    <p className="text-[13.5px] font-bold text-navy">
                      {a.title}
                    </p>
                    <p className="mb-1 mt-1 line-clamp-3 text-[12.5px] leading-relaxed text-ink-soft">
                      {a.body}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {formatDate(a.createdAt)}
                    </p>
                  </div>
                ))
              )}
              <Link
                href="/app/community"
                className="block text-[12.5px] font-semibold text-plum-dark hover:underline"
              >
                View all in Community →
              </Link>
            </CardBody>
          </Card>
        </aside>
      </div>
    </div>
  );
}
