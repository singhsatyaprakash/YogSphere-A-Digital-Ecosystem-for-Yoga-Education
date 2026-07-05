import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { formatINR, thumbGradient } from "@/lib/utils";
import type { CourseCardData } from "@/lib/serializers";
import { SectionHead } from "./SectionHead";

function CourseCard({ course, popular }: { course: CourseCardData; popular?: boolean }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-[16px] border border-sand bg-white shadow-card transition-all hover:-translate-y-1 hover:shadow-card-lg">
      <div
        className="relative flex h-24 items-center justify-center"
        style={{ background: thumbGradient(course.thumbnail) }}
      >
        <span className="text-lg font-bold tracking-wide text-white/95">
          {course.level ?? course.title}
        </span>
        {popular && (
          <span className="absolute right-3 top-3 rounded-[20px] bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-saffron-dark">
            Most Popular
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="mb-1.5 text-[16.5px] font-bold text-navy">
          {course.title}
        </h3>
        <p className="mb-4 min-h-[34px] text-[13px] leading-relaxed text-ink-muted">
          {course.subtitle}
        </p>
        <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] font-medium text-ink-soft">
          <span>{course.durationLabel}</span>
          <span>·</span>
          <span>{course.totalLessons} lessons</span>
          <span>·</span>
          <span>{course.instructor.name}</span>
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-sand pt-4">
          <span>
            <span className="text-xl font-bold text-navy">
              {formatINR(course.priceINR)}
            </span>
            {course.compareAtPriceINR ? (
              <span className="ml-2 text-[12.5px] text-ink-muted line-through">
                {formatINR(course.compareAtPriceINR)}
              </span>
            ) : null}
          </span>
          <Link
            href={`/courses/${course.slug}`}
            className="rounded-[9px] bg-navy px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-navy-light"
          >
            Enroll
          </Link>
        </div>
      </div>
    </div>
  );
}

export function CoursesGrid({ courses }: { courses: CourseCardData[] }) {
  return (
    <section id="courses" className="mx-auto max-w-[1180px] scroll-mt-16 px-5 py-[78px] md:px-8">
      <SectionHead
        badge="Our Programs"
        title="Choose Your Path"
        subtitle="From your first 100 hours to advanced 300-hour certification — plus meditation and Ayurveda tracks to deepen your practice."
      />
      <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            popular={course.slug === "200-hour-yttc"}
          />
        ))}

        {/* WhatsApp guidance card */}
        <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-sand bg-white p-8 text-center shadow-card">
          <span className="mb-3 text-4xl">🙏</span>
          <h3 className="mb-2 text-[16.5px] font-bold text-navy">
            Not sure which course?
          </h3>
          <p className="mb-5 text-[13px] leading-relaxed text-ink-muted">
            Message us on WhatsApp and our team will help you pick the right
            path for your practice and goals.
          </p>
          <a
            href="https://wa.me/919286477047"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[9px] bg-wa-green px-5 py-2.5 text-[13px] font-semibold text-white transition-all hover:-translate-y-px hover:bg-wa-green-dark"
          >
            <MessageCircle size={16} /> Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
