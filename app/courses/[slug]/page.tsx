import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  CheckCircle2,
  Clock,
  Lock,
  PlayCircle,
  User,
} from "lucide-react";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { serializeCourse } from "@/lib/serializers";
import { getFxRate, inrToUsd } from "@/lib/fx";
import { formatINR, formatDuration, thumbGradient, initials } from "@/lib/utils";
import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Badge, CATEGORY_TONE } from "@/components/ui/Badge";
import { PayPalCheckout } from "@/components/checkout/PayPalCheckout";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    await dbConnect();
    const doc = await Course.findOne({ slug, isPublished: true });
    if (doc) return { title: doc.title, description: doc.subtitle ?? undefined };
  } catch {
    // metadata is best-effort
  }
  return { title: "Course" };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  await dbConnect();
  const doc = await Course.findOne({ slug, isPublished: true });
  if (!doc) notFound();
  const course = serializeCourse(doc);

  const session = await auth();
  const owned = session?.user
    ? Boolean(
        await Purchase.exists({
          userId: session.user.id,
          courseId: course.id,
          status: "completed",
        })
      )
    : false;

  const fxRate = await getFxRate();
  const approxUSD = Number(inrToUsd(course.priceINR, fxRate));

  return (
    <AuthModalProvider>
      <Navbar />
      <main>
        {/* Header */}
        <section className="bg-[linear-gradient(160deg,#1a2b4a_0%,#22355c_55%,#2a3f68_100%)] py-14 text-white">
          <div className="mx-auto grid max-w-[1180px] gap-10 px-5 md:px-8 lg:grid-cols-[1fr_360px]">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <Badge tone={CATEGORY_TONE[course.category] ?? "gray"}>
                  {course.category}
                </Badge>
                {course.level && (
                  <span className="rounded-[20px] bg-white/10 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide">
                    {course.level}
                  </span>
                )}
              </div>
              <h1 className="mb-3 text-[28px] font-bold leading-tight tracking-tight md:text-[36px]">
                {course.title}
              </h1>
              {course.subtitle && (
                <p className="mb-5 max-w-[560px] text-[15px] text-[#c3cadd]">
                  {course.subtitle}
                </p>
              )}
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[#c3cadd]">
                <span className="inline-flex items-center gap-1.5">
                  <User size={15} /> {course.instructor.name}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <PlayCircle size={15} /> {course.totalLessons} lessons
                </span>
                {course.durationLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={15} /> {course.durationLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-12 md:px-8 lg:grid-cols-[1fr_360px]">
          {/* Left: description + curriculum */}
          <div>
            <h2 className="mb-3 text-xl font-bold text-navy">
              About This Course
            </h2>
            <p className="mb-8 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-soft">
              {course.description}
            </p>

            {course.features.length > 0 && (
              <>
                <h2 className="mb-3 text-xl font-bold text-navy">
                  What You&apos;ll Get
                </h2>
                <ul className="mb-8 grid gap-2.5 sm:grid-cols-2">
                  {course.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-wa-green-dark"
                      />
                      <span className="text-[13.5px] text-ink-soft">{f}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <h2 className="mb-4 text-xl font-bold text-navy">Curriculum</h2>
            <div className="space-y-3">
              {course.modules.map((mod, mi) => (
                <details
                  key={mod.id}
                  open={mi === 0}
                  className="group rounded-[14px] border border-sand bg-white shadow-card"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-4 text-[14.5px] font-semibold text-navy [&::-webkit-details-marker]:hidden">
                    <span>
                      {mi + 1}. {mod.title}
                    </span>
                    <span className="text-[12px] font-medium text-ink-muted">
                      {mod.lessons.length} lessons
                    </span>
                  </summary>
                  <ul className="border-t border-sand px-5 py-3">
                    {mod.lessons.map((lesson) => (
                      <li
                        key={lesson.id}
                        className="flex items-center gap-3 py-2 text-[13.5px] text-ink-soft"
                      >
                        {lesson.isFreePreview ? (
                          <PlayCircle
                            size={16}
                            className="shrink-0 text-saffron"
                          />
                        ) : (
                          <Lock size={14} className="shrink-0 text-ink-muted/60" />
                        )}
                        <span className="flex-1">{lesson.title}</span>
                        {lesson.isFreePreview && (
                          <span className="rounded-[20px] bg-saffron-soft px-2 py-0.5 text-[10px] font-bold uppercase text-saffron-dark">
                            Free Preview
                          </span>
                        )}
                        {lesson.durationSec > 0 && (
                          <span className="text-[11.5px] text-ink-muted">
                            {formatDuration(lesson.durationSec)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>

          {/* Right: buy box */}
          <aside>
            <div className="sticky top-24 overflow-hidden rounded-[16px] border border-sand bg-white shadow-card-lg">
              <div
                className="flex h-28 items-center justify-center"
                style={{ background: thumbGradient(course.thumbnail) }}
              >
                <span className="text-xl font-bold tracking-wide text-white/95">
                  {course.level ?? course.title}
                </span>
              </div>
              <div className="p-6">
                <div className="mb-5 flex items-baseline gap-2.5">
                  <span className="text-[28px] font-bold text-navy">
                    {formatINR(course.priceINR)}
                  </span>
                  {course.compareAtPriceINR ? (
                    <span className="text-[14px] text-ink-muted line-through">
                      {formatINR(course.compareAtPriceINR)}
                    </span>
                  ) : null}
                </div>

                {owned ? (
                  <Link
                    href={`/app/courses/${course.slug}`}
                    className="block w-full rounded-[10px] bg-wa-green py-3 text-center text-sm font-bold text-white transition-colors hover:bg-wa-green-dark"
                  >
                    You own this course — Start Learning →
                  </Link>
                ) : session?.user ? (
                  <PayPalCheckout
                    courseId={course.id}
                    amountINR={course.priceINR}
                    approxUSD={approxUSD}
                  />
                ) : (
                  <div>
                    <p className="mb-3 text-center text-[12px] text-ink-muted">
                      {formatINR(course.priceINR)} ≈ ${approxUSD} — charged in
                      USD via PayPal
                    </p>
                    <Link
                      href={`/login?callbackUrl=/courses/${course.slug}`}
                      className="block w-full rounded-[10px] bg-saffron py-3 text-center text-sm font-bold text-white transition-colors hover:bg-saffron-dark"
                    >
                      Log in to Enroll
                    </Link>
                    <p className="mt-2.5 text-center text-[12px] text-ink-muted">
                      New here?{" "}
                      <Link
                        href={`/login?tab=signup&callbackUrl=/courses/${course.slug}`}
                        className="font-semibold text-saffron-dark hover:underline"
                      >
                        Create an account
                      </Link>
                    </p>
                  </div>
                )}

                <div className="mt-5 border-t border-sand pt-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-navy text-[13px] font-semibold text-white">
                      {initials(course.instructor.name || "H O")}
                    </span>
                    <span>
                      <p className="text-[13px] font-bold text-navy">
                        {course.instructor.name}
                      </p>
                      {course.instructor.title && (
                        <p className="text-[11.5px] text-ink-muted">
                          {course.instructor.title}
                        </p>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </AuthModalProvider>
  );
}
