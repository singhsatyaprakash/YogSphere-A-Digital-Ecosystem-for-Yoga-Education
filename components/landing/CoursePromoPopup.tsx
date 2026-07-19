"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { formatUSD, thumbGradient } from "@/lib/utils";
import { courseThumbImage } from "@/lib/landing-images";
import type { CourseCardData } from "@/lib/serializers";

const SEEN_KEY = "promo-popup-seen";
const DELAY_MS = 10_000;

/**
 * Marketing popup for a single course, shown 10s after landing. Appears once
 * per browser session (sessionStorage guard).
 */
export function CoursePromoPopup({ course }: { course: CourseCardData }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(SEEN_KEY)) return;
    const t = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem(SEEN_KEY, "1");
    }, DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  const photo = courseThumbImage(course.thumbnail);
  const discount =
    course.compareAtPriceUSD && course.compareAtPriceUSD > course.priceUSD
      ? Math.round((1 - course.priceUSD / course.compareAtPriceUSD) * 100)
      : null;

  return (
    <Modal open={open} onClose={() => setOpen(false)} className="p-0 overflow-hidden">
      {/* Image */}
      <div className="relative h-44 w-full overflow-hidden">
        {course.featuredImageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={course.featuredImageSrc}
            alt={course.title}
            className="h-full w-full object-cover"
          />
        ) : photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            width={480}
            height={280}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full" style={{ background: thumbGradient(course.thumbnail) }} />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-navy/70 via-navy/10 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-gold px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
          {discount ? `Save ${discount}%` : "Featured Course"}
        </span>
        {course.level && (
          <span className="absolute bottom-3 left-4 font-serif text-[19px] font-medium tracking-wide text-white">
            {course.level}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-7">
        <span className="mb-2 inline-block text-[12px] font-semibold uppercase tracking-[0.18em] text-plum">
          Enroll today 🙏
        </span>
        <h2 className="mb-1.5 font-serif text-[24px] font-medium leading-tight text-navy">
          {course.title}
        </h2>
        {course.subtitle && (
          <p className="mb-4 text-[13.5px] leading-relaxed text-ink-muted">
            {course.subtitle}
          </p>
        )}

        <div className="mb-5 flex items-baseline gap-2.5">
          <span className="font-serif text-[28px] font-semibold text-navy">
            {formatUSD(course.priceUSD)}
          </span>
          {course.compareAtPriceUSD ? (
            <span className="text-[14px] text-ink-muted line-through">
              {formatUSD(course.compareAtPriceUSD)}
            </span>
          ) : null}
        </div>

        <Link
          href={`/courses/${course.slug}`}
          onClick={() => setOpen(false)}
          className="flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-linear-to-br from-plum to-plum-dark py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(115,72,117,0.75)] transition-all hover:-translate-y-0.5"
        >
          View Course <ArrowRight size={16} />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="mt-2.5 w-full cursor-pointer text-center text-[12.5px] font-medium text-ink-muted transition-colors hover:text-navy"
        >
          Maybe later
        </button>
      </div>
    </Modal>
  );
}
