import Image from "next/image";
import { CheckCircle2, Award, Star, Globe2, Mountain } from "lucide-react";
import { LANDING_IMAGES } from "@/lib/landing-images";
import { OmMark, Mandala, LotusMark, MountainDivider } from "./Motifs";
import { Reveal } from "./Reveal";

const STATS = [
  { value: "3,000+", label: "Alumni Worldwide" },
  { value: "15+", label: "Years Teaching" },
  { value: "40+", label: "Countries" },
  { value: "4.9", label: "Student Rating" },
];

// These badges are the only place the accreditations are stated — no caption
// accompanies them — so each alt has to carry the credential on its own. Naming
// them as badges also stops the row reading as five bare numbers in sequence.
const RYS_LOGOS = [
  {
    src: "/images/site-assets/rys-logos/rys-main.png",
    alt: "Yoga Alliance Registered Yoga School accreditation badge",
  },
  {
    src: "/images/site-assets/rys-logos/rys-100.png",
    alt: "Yoga Alliance RYS 100-hour accreditation badge",
  },
  {
    src: "/images/site-assets/rys-logos/rys-200.png",
    alt: "Yoga Alliance RYS 200-hour accreditation badge",
  },
  {
    src: "/images/site-assets/rys-logos/rys-300.png",
    alt: "Yoga Alliance RYS 300-hour accreditation badge",
  },
  {
    src: "/images/site-assets/rys-logos/rys-500.png",
    alt: "Yoga Alliance RYS 500-hour accreditation badge",
  },
];

/**
 * The hero photo in its organic frame, with the floating trust card and lotus
 * accent. Shared so the mobile (in-content) and desktop (right column) versions
 * use the exact same design. `imgClassName` sets the per-placement height.
 * Render inside a `relative` wrapper (the floating elements anchor to it).
 *
 * The heights callers pass are load-bearing: the photo is a wide group shot, so
 * a box much taller than it is wide would crop the students at each end out of
 * frame. Keep the rendered box at roughly 1.15–1.2 (width ÷ height).
 */
function HeroVisual({ imgClassName }: { imgClassName: string }) {
  return (
    <>
      <div className="relative overflow-hidden rounded-[28px] rounded-tr-[110px] border border-white/60 shadow-card-lg">
        <Image
          src={LANDING_IMAGES.hero.src}
          alt={LANDING_IMAGES.hero.alt}
          width={1440}
          height={1200}
          priority
          className={`w-full object-cover ${imgClassName}`}
        />
        <div className="absolute inset-0 bg-linear-to-t from-navy/25 via-transparent to-transparent" />
      </div>
      {/* floating trust card */}
      <div className="absolute -bottom-6 -left-6 flex items-center gap-3 rounded-2xl border border-sand bg-white/95 px-5 py-3.5 shadow-card-lg backdrop-blur-sm">
        <span className="flex size-10 items-center justify-center rounded-full bg-sage-soft">
          <CheckCircle2 size={19} className="text-sage" />
        </span>
        <span>
          <p className="text-[13px] font-bold text-navy">Learn at Your Pace</p>
          <p className="text-[11px] text-ink-muted">Lifetime access · All devices</p>
        </span>
      </div>
      {/* lotus accent */}
      <span className="absolute -right-4 -top-5 flex size-14 items-center justify-center rounded-full border border-gold/30 bg-white/95 shadow-card">
        <LotusMark className="h-7 w-7 text-plum" />
      </span>
    </>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-linen">
      {/* soft plum wash + faint mandala */}
      <div className="pointer-events-none absolute -left-24 top-10 size-[380px] rounded-full bg-[radial-gradient(circle,rgba(115,72,117,0.10),transparent_70%)]" />
      <div className="pointer-events-none absolute -right-16 -top-10 size-[340px] rounded-full bg-[radial-gradient(circle,rgba(200,155,60,0.10),transparent_70%)]" />
      <Mandala className="pointer-events-none absolute -right-20 top-24 hidden h-[360px] w-[360px] text-plum/6 lg:block" />

      <div className="relative mx-auto grid max-w-[1180px] items-center gap-16 px-5 pb-6 pt-8 md:px-8 md:pb-8 md:pt-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative">
          {/* Yoga Alliance RYS 200 certification seal */}

          <div className="mb-3">
            <span className="mb-0 flex w-fit items-center gap-2.5 rounded-full border border-plum/15 bg-white/60 px-4 py-2 text-[12.5px] font-medium tracking-wide text-plum-dark backdrop-blur-sm">
              <OmMark className="h-4 w-4 text-plum" />
              Yoga Alliance Certified · Rishikesh, India
            </span>
          </div>

          {/* Yoga Alliance RYS credential logos.
              Five badges sit on one row, so the phone size is the binding
              constraint: 5 × 44px + 4 × 8px of gap + the section's 40px of
              padding still clears a 320px viewport. Sizes must only ever step
              UP at wider breakpoints — the row has no room to wrap, so a base
              size larger than the sm: size clips the last badge. */}
          <div className="mb-6 flex items-center gap-2 sm:gap-3 md:gap-4">
            {RYS_LOGOS.map((logo) => (
              <Image
                key={logo.src}
                src={logo.src}
                alt={logo.alt}
                width={1000}
                height={1000}
                className="h-11 w-auto shrink-0 sm:h-14 md:h-16"
              />
            ))}
          </div>

          {/* Mobile hero image — same design as desktop, shown in the content flow */}
          <div className="relative mx-2 mb-12 mt-2 lg:hidden">
            <HeroVisual imgClassName="h-[280px]" />
          </div>

          <h1 className="mb-5 font-serif text-[44px] font-medium leading-[1.08] tracking-tight text-navy md:text-[60px]">
            Become a Certified
            <br />
            Yoga Teacher,{" "}
            <span className="italic text-plum">wherever you are.</span>
          </h1>
          <p className="mb-9 max-w-[470px] text-[15.5px] leading-[1.75] text-ink-soft">
            Authentic teacher training from YogSphere-Yoga Vidya School,
            Rishikesh — recorded courses taught by real Himalayan teachers,
            with certification that studios worldwide recognise.
          </p>
          <div className="mb-12 flex flex-wrap items-center gap-4">
            <a
              href="#courses"
              className="inline-flex items-center justify-center rounded-full bg-plum px-7 py-3.5 text-[14px] font-semibold text-white shadow-[0_10px_30px_-8px_rgba(115,72,117,0.55)] transition-all hover:-translate-y-0.5 hover:bg-plum-dark"
            >
              Explore Courses
            </a>
            <a
              href="#how"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-navy/20 px-7 py-3.5 text-[14px] font-semibold text-navy transition-all hover:-translate-y-0.5 hover:border-plum hover:text-plum-dark"
            >
              How It Works
            </a>
          </div>
          <div className="grid grid-cols-4">
            {STATS.map((s, i) => (
              <div
                key={s.label}
                className={
                  i === 0
                    ? "pr-3 md:pr-6"
                    : "border-l border-sand px-3 md:px-6"
                }
              >
                <p className="font-serif text-[24px] font-semibold leading-none text-plum md:text-[30px]">
                  {s.value}
                </p>
                <p className="mt-1.5 text-[10.5px] leading-tight tracking-wide text-ink-muted md:text-[12px]">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Visual — real photo in an organic frame (desktop right column) */}
        <Reveal className="relative hidden lg:block" delay={120}>
          <HeroVisual imgClassName="h-[430px]" />
        </Reveal>
      </div>

      {/* mountain silhouette footer */}
      <MountainDivider className="block h-9 w-full text-cream md:h-13" />
    </section>
  );
}

const TRUST_ITEMS = [
  {
    icon: Award,
    title: "Yoga Alliance Certified",
    subtitle: "Registered School · RYS 200",
    chip: "bg-gold-soft",
    iconColor: "text-gold-dark",
  },
  {
    icon: Star,
    title: "4.9 / 5 Rating",
    subtitle: "From 340+ student reviews",
    chip: "bg-gold-soft",
    iconColor: "text-gold-dark",
  },
  {
    icon: Globe2,
    title: "Students in 40+ Countries",
    subtitle: "A worldwide sangha",
    chip: "bg-plum-soft",
    iconColor: "text-plum",
  },
  {
    icon: Mountain,
    title: "15 Years in Rishikesh",
    subtitle: "Rooted in Tapovan, India",
    chip: "bg-sage-soft",
    iconColor: "text-sage",
  },
];

export function TrustBar() {
  return (
    <section className="border-b border-sand bg-cream pb-8 pt-2 md:pb-10 md:pt-3">
      <div className="mx-auto max-w-[1180px] px-5 md:px-8">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {TRUST_ITEMS.map(({ icon: Icon, title, subtitle, chip, iconColor }) => (
            <div
              key={title}
              className="group flex items-center gap-3.5 rounded-2xl border border-sand bg-white px-4 py-3.5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-plum/25 hover:shadow-card-lg"
            >
              <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${chip}`}
              >
                <Icon className={`size-5 ${iconColor}`} strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <p className="text-[14.5px] font-bold leading-tight text-navy">
                  {title}
                </p>
                <p className="mt-0.5 text-[12px] leading-snug text-ink-muted">
                  {subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
