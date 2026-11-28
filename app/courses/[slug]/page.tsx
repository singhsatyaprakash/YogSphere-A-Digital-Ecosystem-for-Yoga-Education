import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, Clock, PlayCircle, Timer, User } from "lucide-react";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Review } from "@/models/Review";
import { getSettings } from "@/models/Settings";
import { serializeCourse, serializeReviewPublic } from "@/lib/serializers";
import { computePlatformFee } from "@/lib/pricing";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { formatUSD, formatDate, formatDuration, initials } from "@/lib/utils";
import { tagPillClass } from "@/lib/course-tags";
import { CourseThumb } from "@/components/ui/CourseThumb";
import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { CourseCurriculum } from "@/components/landing/CourseCurriculum";
import { CourseTeachers } from "@/components/landing/CourseTeachers";
import { StarRating } from "@/components/ui/StarRating";
import { Badge, CATEGORY_TONE } from "@/components/ui/Badge";
import { CourseCheckout } from "@/components/checkout/CourseCheckout";
import { VideoPlayer } from "@/components/ui/VideoPlayer";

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
    if (doc)
      return {
        title: doc.title,
        description: doc.subtitle ?? undefined,
        alternates: { canonical: `/courses/${slug}` },
      };
  } catch {
    // metadata is best-effort
  }
  // Unpublished, missing, or a DB blip — the page itself calls notFound(), so
  // leave the canonical off rather than pointing at a URL that 404s.
  return { title: "Course" };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  await dbConnect();
  const doc = await Course.findOne({ slug, isPublished: true }).populate(
    "teachers.teacherId",
    "name title profileImageKey bio specialization experienceYears"
  );
  if (!doc) notFound();
  const course = serializeCourse(doc);
  const courseTeachers = course.teachers.filter((t) => t.name);

  // Approved reviews + aggregate rating.
  const reviewDocs = await Review.find({ courseId: doc._id, status: "approved" })
    .populate("userId", "name")
    .sort({ createdAt: -1 })
    .limit(50);
  const reviews = reviewDocs.map(serializeReviewPublic);
  const reviewCount = reviews.length;
  const avgRating = reviewCount
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
    : 0;

  // First free-preview lesson that actually has a video (in curriculum order).
  const previewLesson =
    course.modules
      .flatMap((m) => m.lessons)
      .find((l) => l.isFreePreview && l.hasVideo) ?? null;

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

  // Platform fee (global) shown as a checkout line item on top of the price.
  const settings = await getSettings();
  const baseFeeUSD = computePlatformFee(
    course.priceUSD,
    settings.platformFeeType,
    settings.platformFeeValue
  );
  const baseTotalUSD = Math.round((course.priceUSD + baseFeeUSD) * 100) / 100;
  const platformFeeLabel: string = settings.platformFeeLabel ?? "Platform fee";

  // Razorpay is offered only once the admin has set a conversion rate and the
  // server keys are present — otherwise checkout falls back to PayPal alone.
  const usdToInrRate: number = settings.usdToInrRate ?? 0;
  const razorpayEnabled = usdToInrRate > 0 && isRazorpayConfigured();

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
                {course.tags.map((t) => (
                  <span
                    key={t}
                    className={`rounded-[20px] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide ${tagPillClass(t)}`}
                  >
                    {t}
                  </span>
                ))}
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
                {/* Total video runtime, summed from the lessons. Distinct from
                    durationLabel below, which is the programme length. */}
                {course.totalDurationSec > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Timer size={15} />{" "}
                    {formatDuration(course.totalDurationSec)} of video
                  </span>
                )}
                {course.durationLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={15} /> {course.durationLabel}
                  </span>
                )}
                {reviewCount > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <StarRating value={avgRating} size={15} />
                    {avgRating.toFixed(1)} ({reviewCount})
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-12 md:px-8 lg:grid-cols-[1fr_360px]">
          {/* Left: description + curriculum */}
          <div>
            {previewLesson && (
              <div className="mb-8">
                <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-navy">
                  <PlayCircle size={20} className="text-plum" />
                  Free Preview
                </h2>
                <div className="overflow-hidden rounded-[14px] bg-[#0e1626] shadow-card">
                  <VideoPlayer
                    src={`/api/video/${previewLesson.id}`}
                    title={previewLesson.title}
                    posterTime={60}
                    className="aspect-video w-full"
                  />
                </div>
              </div>
            )}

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

            {courseTeachers.length > 0 && (
              <CourseTeachers teachers={courseTeachers} />
            )}

            <h2 className="mb-4 text-xl font-bold text-navy">Curriculum</h2>
            <CourseCurriculum modules={course.modules} />

            {reviewCount > 0 && (
              <div className="mt-10">
                <h2 className="mb-4 flex flex-wrap items-center gap-2 text-xl font-bold text-navy">
                  Student Reviews
                  <span className="inline-flex items-center gap-1.5 text-[14px] font-normal text-ink-muted">
                    <StarRating value={avgRating} size={15} />
                    {avgRating.toFixed(1)} · {reviewCount} review
                    {reviewCount > 1 ? "s" : ""}
                  </span>
                </h2>
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-[12px] border border-sand bg-white p-4 shadow-card"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <p className="text-[13.5px] font-bold text-navy">
                          {r.authorName}
                        </p>
                        <StarRating value={r.rating} size={14} />
                      </div>
                      {r.comment && (
                        <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-ink-soft">
                          {r.comment}
                        </p>
                      )}
                      <p className="mt-1.5 text-[11.5px] text-ink-muted">
                        {formatDate(r.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: buy box */}
          <aside>
            <div className="sticky top-24 overflow-hidden rounded-[16px] border border-sand bg-white shadow-card-lg">
              <CourseThumb
                imageSrc={course.featuredImageSrc}
                thumbnail={course.thumbnail}
                label={course.level ?? course.title}
                className="h-28"
                labelClassName="text-xl font-bold tracking-wide text-white/95"
              />
              <div className="p-6">
                <div className="mb-5 flex items-baseline gap-2.5">
                  <span className="text-[28px] font-bold text-navy">
                    {formatUSD(course.priceUSD)}
                  </span>
                  {course.compareAtPriceUSD ? (
                    <span className="text-[14px] text-ink-muted line-through">
                      {formatUSD(course.compareAtPriceUSD)}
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
                  <CourseCheckout
                    courseId={course.id}
                    courseTitle={course.title}
                    amountUSD={course.priceUSD}
                    platformFeeLabel={platformFeeLabel}
                    baseFeeUSD={baseFeeUSD}
                    baseTotalUSD={baseTotalUSD}
                    razorpayEnabled={razorpayEnabled}
                    usdToInrRate={usdToInrRate}
                    schoolName={settings.schoolName ?? "YogSphere Yoga Vidya School"}
                    buyerName={session.user.name}
                    buyerEmail={session.user.email}
                  />
                ) : (
                  <div>
                    <p className="mb-3 text-center text-[12px] text-ink-muted">
                      {formatUSD(course.priceUSD)} —{" "}
                      {razorpayEnabled
                        ? "pay securely with PayPal or Razorpay (UPI, cards, netbanking)"
                        : "charged securely via PayPal"}
                    </p>
                    <Link
                      href={`/login?callbackUrl=/courses/${course.slug}`}
                      className="block w-full rounded-[10px] bg-plum py-3 text-center text-sm font-bold text-white transition-colors hover:bg-plum-dark"
                    >
                      Log in to Enroll
                    </Link>
                    <p className="mt-2.5 text-center text-[12px] text-ink-muted">
                      New here?{" "}
                      <Link
                        href={`/login?tab=signup&callbackUrl=/courses/${course.slug}`}
                        className="font-semibold text-plum-dark hover:underline"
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
