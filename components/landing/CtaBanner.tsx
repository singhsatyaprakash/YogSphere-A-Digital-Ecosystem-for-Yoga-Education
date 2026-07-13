"use client";

import Image from "next/image";
import { useAuthModal } from "./AuthModalProvider";
import { LANDING_IMAGES } from "@/lib/landing-images";
import { OmMark, Mandala } from "./Motifs";

export function CtaBanner() {
  const { openAuth } = useAuthModal();
  return (
    <section className="mx-auto max-w-[1180px] px-5 py-24 md:px-8">
      <div className="relative overflow-hidden rounded-[32px] px-8 py-20 text-center text-white">
        {/* imagery + plum wash */}
        <Image
          src={LANDING_IMAGES.cta.src}
          alt={LANDING_IMAGES.cta.alt}
          fill
          sizes="(max-width: 1180px) 100vw, 1180px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-br from-plum/90 via-plum/80 to-plum-dark/90" />
        <Mandala className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 text-white/10" />
        <Mandala
          className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 text-white/8"
          petals={12}
        />

        <div className="relative mx-auto max-w-[600px]">
          <OmMark className="mx-auto mb-6 h-10 w-10 text-gold" strokeWidth={1.4} />
          <h2 className="mb-4 font-serif text-[36px] font-medium leading-tight tracking-tight md:text-[48px]">
            Your yoga teaching journey begins today.
          </h2>
          <p className="mx-auto mb-9 max-w-[520px] text-[15px] leading-relaxed text-white/85">
            Join 3,000+ graduates who trained with Rishikesh&apos;s own teachers —
            from anywhere in the world.
          </p>
          <button
            type="button"
            onClick={() => openAuth("signup")}
            className="cursor-pointer rounded-full bg-white px-9 py-3.5 text-[14px] font-semibold text-plum-dark shadow-[0_10px_30px_-8px_rgba(0,0,0,0.4)] transition-all hover:-translate-y-0.5 hover:bg-cream"
          >
            Begin Your Training
          </button>
        </div>
      </div>
    </section>
  );
}
