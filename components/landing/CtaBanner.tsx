"use client";

import { useAuthModal } from "./AuthModalProvider";

export function CtaBanner() {
  const { openAuth } = useAuthModal();
  return (
    <section className="mx-auto max-w-[1180px] px-5 py-[78px] md:px-8">
      <div className="rounded-[24px] bg-[linear-gradient(120deg,#e8861a,#c96f0f)] px-8 py-14 text-center text-white">
        <h2 className="mb-3 text-[26px] font-bold tracking-tight md:text-[32px]">
          Your Yoga Teaching Journey Starts Today.
        </h2>
        <p className="mx-auto mb-7 max-w-[520px] text-[14.5px] leading-relaxed text-white/85">
          Join 3,000+ graduates who trained with Rishikesh&apos;s own teachers —
          from anywhere in the world.
        </p>
        <button
          type="button"
          onClick={() => openAuth("signup")}
          className="cursor-pointer rounded-[10px] bg-white px-7 py-3 text-sm font-bold text-saffron-dark transition-all hover:-translate-y-px hover:bg-cream"
        >
          Enroll Now →
        </button>
      </div>
    </section>
  );
}
