import Image from "next/image";
import Link from "next/link";
import { PlayCircle, ArrowRight } from "lucide-react";
import { LANDING_IMAGES } from "@/lib/landing-images";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { LeafSprig } from "./Motifs";
import { Reveal } from "./Reveal";

export interface SamplePreview {
  courseSlug: string;
  lessonId: string;
  lessonTitle: string;
}

/**
 * "Watch a Free Lesson" — embeds a real free-preview lesson (public via
 * /api/video/[lessonId]) so visitors can try the teaching before enrolling.
 * Falls back to a poster + link when no published course has a preview video.
 */
export function SampleLesson({ preview }: { preview: SamplePreview | null }) {
  const curriculumHref = preview ? `/courses/${preview.courseSlug}` : "/courses";

  return (
    <section id="sample" className="scroll-mt-16 bg-linen py-24">
      <div className="mx-auto grid max-w-[1180px] items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
        <Reveal>
          <span className="mb-4 inline-flex items-center gap-2.5 text-[13px] font-medium uppercase tracking-[0.22em] text-gold-dark">
            <LeafSprig className="h-2.5 w-8 text-gold" />
            Try Before You Enroll
          </span>
          <h2 className="mb-5 font-serif text-[34px] font-medium leading-[1.15] tracking-tight text-navy md:text-[42px]">
            Watch a Free Lesson
          </h2>
          <p className="mb-8 max-w-[460px] text-[15px] leading-relaxed text-ink-soft">
            Get a real feel for our teaching before you commit — this is an
            actual lesson from our Yoga Teacher Training, taught by our Rishikesh
            faculty.
          </p>
          <Link
            href={curriculumHref}
            className="inline-flex items-center gap-2 rounded-full bg-navy px-7 py-3.5 text-[14px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-plum"
          >
            See Full Curriculum <ArrowRight size={15} />
          </Link>
        </Reveal>

        <Reveal delay={120}>
          {preview ? (
            <div className="overflow-hidden rounded-[18px] bg-[#0e1626] shadow-card-lg">
              <VideoPlayer
                src={`/api/video/${preview.lessonId}`}
                title={preview.lessonTitle}
                posterTime={60}
                className="aspect-video w-full"
              />
            </div>
          ) : (
            <Link
              href="/courses"
              className="group relative block aspect-video overflow-hidden rounded-[18px] border border-white/60 shadow-card-lg"
              aria-label="Explore our courses"
            >
              <Image
                src={LANDING_IMAGES.hero.src}
                // Empty on purpose. This is the placeholder shown when no free
                // preview lesson exists, and the wrapping link already carries
                // aria-label="Explore our courses". Reusing the hero's alt here
                // announced a sentence about graduating students holding
                // certificates over what reads as a play button — describing the
                // borrowed photo rather than what activating the link does.
                alt=""
                width={720}
                height={405}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-navy/60 via-navy/10 to-transparent" />
              <span className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-plum shadow-card-lg transition-transform group-hover:scale-110">
                <PlayCircle size={30} />
              </span>
            </Link>
          )}
        </Reveal>
      </div>
    </section>
  );
}
