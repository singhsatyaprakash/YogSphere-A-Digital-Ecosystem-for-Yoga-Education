import Link from "next/link";
import { Award, GraduationCap, Lock } from "lucide-react";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Progress } from "@/models/Progress";
import { Certificate } from "@/models/Certificate";
import { User } from "@/models/User";
import { isProfileImageKey } from "@/lib/avatar";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { RequestCertificateButton } from "@/components/student/CertificateActions";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CertificatesPage() {
  const session = await auth();
  if (!session?.user) return null;
  const userId = session.user.id;

  await dbConnect();
  const purchases = await Purchase.find({ userId, status: "completed" });
  const courseIds = purchases.map((p) => p.courseId);

  const [courses, progresses, certificates, account] = await Promise.all([
    Course.find({ _id: { $in: courseIds } }),
    Progress.find({ userId, courseId: { $in: courseIds } }),
    Certificate.find({ userId }),
    User.findById(userId).select("avatarUrl"),
  ]);

  const hasProfileImage = isProfileImageKey(account?.avatarUrl);

  const progressMap = new Map(
    progresses.map((p) => [String(p.courseId), p.completedLessonIds.length])
  );
  const certMap = new Map(certificates.map((c) => [String(c.courseId), c]));

  const items = courses.map((course) => {
    const id = String(course._id);
    const total = course.totalLessons ?? 0;
    const done = progressMap.get(id) ?? 0;
    const percent = total ? Math.round((done / total) * 100) : 0;
    return { course, percent, cert: certMap.get(id) };
  });

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Award size={28} />}
        title="No certificates yet"
        description="Enroll in a course and complete all lessons to earn your certificate."
        action={
          <Link href="/#courses">
            <Button>Browse Courses</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-[22px] sm:grid-cols-2">
      {items.map(({ course, percent, cert }) => {
        const earned = cert?.status === "approved";
        const pending = cert?.status === "pending";
        const complete = percent >= 100;
        return (
          <Card
            key={String(course._id)}
            className={`p-7 text-center ${
              earned
                ? "border-2 border-plum-soft"
                : "border-dashed opacity-90"
            }`}
          >
            <span
              className={`mx-auto mb-4 flex size-16 items-center justify-center rounded-full ${
                earned
                  ? "bg-plum-soft text-plum-dark"
                  : "bg-navy-soft text-ink-muted"
              }`}
            >
              {earned ? <GraduationCap size={28} /> : <Lock size={24} />}
            </span>
            <h3 className="mb-1 text-[16px] font-bold text-navy">
              {course.title}
            </h3>

            {earned ? (
              <>
                <p className="mb-1 text-[12.5px] text-ink-muted">
                  Certificate No. {cert!.certificateNo} · Issued{" "}
                  {cert!.approvedAt ? formatDate(cert!.approvedAt) : ""}
                </p>
                <div className="mt-4 flex justify-center gap-2.5">
                  <Link href={`/app/certificates/${cert!._id}`}>
                    <Button size="sm" variant="navy">
                      View & Download
                    </Button>
                  </Link>
                </div>
              </>
            ) : pending ? (
              <>
                <p className="mb-3 text-[12.5px] text-ink-muted">
                  Your certificate is awaiting approval from the school.
                </p>
                <Pill tone="amber">Pending Approval</Pill>
              </>
            ) : cert?.status === "rejected" ? (
              <p className="text-[12.5px] text-ink-muted">
                Your request was not approved. Please contact the school.
              </p>
            ) : complete ? (
              <>
                <p className="mb-4 text-[12.5px] text-ink-muted">
                  You&apos;ve completed the course — request your certificate!
                </p>
                <RequestCertificateButton
                  courseId={String(course._id)}
                  hasProfileImage={hasProfileImage}
                />
              </>
            ) : (
              <p className="text-[12.5px] text-ink-muted">
                Complete all lessons to unlock ({percent}% done)
              </p>
            )}
          </Card>
        );
      })}
    </div>
  );
}
