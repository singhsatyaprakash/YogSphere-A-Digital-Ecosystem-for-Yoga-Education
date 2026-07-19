import Link from "next/link";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { formatUSD, thumbGradient } from "@/lib/utils";
import { courseThumbImage } from "@/lib/landing-images";
import { tagPillClass } from "@/lib/course-tags";
import type { CourseCardData } from "@/lib/serializers";
import { SectionHead } from "./SectionHead";
import { LotusMark } from "./Motifs";
import { Reveal } from "./Reveal";

function CourseCard({ course }: { course: CourseCardData }) {
  const photo = courseThumbImage(course.thumbnail);
  return (
    <div className="group flex flex-col overflow-hidden rounded-[20px] border border-sand bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-lg">
      <div className="relative h-44 overflow-hidden">
        {course.featuredImageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={course.featuredImageSrc}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            width={480}
            height={280}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full" style={{ background: thumbGradient(course.thumbnail) }} />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-navy/70 via-navy/10 to-transparent" />
        <span className="absolute bottom-3 left-4 font-serif text-[19px] font-medium tracking-wide text-white">
          {course.level ?? course.title}
        </span>
        {course.tags.length > 0 && (
          <div className="absolute right-3 top-3 flex max-w-[70%] flex-wrap justify-end gap-1.5">
            {course.tags.map((t) => (
              <span
                key={t}
                className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide shadow-sm ${tagPillClass(t)}`}
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="mb-1.5 font-serif text-[22px] font-medium leading-tight text-navy">
          {course.title}
        </h3>
        <p className="mb-4 min-h-[34px] text-[13.5px] leading-relaxed text-ink-muted">
          {course.subtitle}
        </p>
        <div className="mb-5 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] font-medium text-ink-soft">
          <span>{course.durationLabel}</span>
          <span className="text-sand">·</span>
          <span>{course.totalLessons} lessons</span>
          <span className="text-sand">·</span>
          <span>{course.instructor.name}</span>
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-sand pt-4">
          <span>
            <span className="font-serif text-[24px] font-semibold text-navy">
              {formatUSD(course.priceUSD)}
            </span>
            {course.compareAtPriceUSD ? (
              <span className="ml-2 text-[12.5px] text-ink-muted line-through">
                {formatUSD(course.compareAtPriceUSD)}
              </span>
            ) : null}
          </span>
          <Link
            href={`/courses/${course.slug}`}
            className="rounded-full bg-navy px-5 py-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-plum"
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
    <section id="courses" className="mx-auto max-w-[1180px] scroll-mt-16 px-5 py-24 md:px-8">
      <SectionHead
        eyebrow="Our Programs"
        title="Choose Your Path"
        subtitle="From your first 100 hours to advanced 300-hour certification — plus meditation and Ayurveda tracks to deepen your practice."
      />
      <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course, i) => (
          <Reveal key={course.id} delay={(i % 3) * 90}>
            <CourseCard course={course} />
          </Reveal>
        ))}

        {/* WhatsApp guidance card */}
        <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-plum/25 bg-plum-soft/40 p-8 text-center">
          <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-white text-plum shadow-card">
            <LotusMark className="h-8 w-8" />
          </span>
          <h3 className="mb-2 font-serif text-[21px] font-medium text-navy">
            Not sure which course?
          </h3>
          <p className="mb-5 text-[13.5px] leading-relaxed text-ink-muted">
            Message us on WhatsApp and our team will help you choose the right
            path for your practice and goals.
          </p>
          <a
            href="https://wa.me/919286477047"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-wa-green px-5 py-2.5 text-[13px] font-semibold text-white transition-all hover:-translate-y-px hover:bg-wa-green-dark"
          >
            <MessageCircle size={16} /> Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
