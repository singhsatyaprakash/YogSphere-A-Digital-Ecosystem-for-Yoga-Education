import { Mandala } from "./Motifs";

/** Shared hero band for marketing pages (About / Courses / Contact). */
export function PageHero({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(160deg,#1a2b4a_0%,#26395e_58%,#5c3a5e_128%)] px-5 py-20 text-center md:px-8 md:py-28">
      <Mandala className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 text-white/[0.06]" />
      <Mandala
        className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 text-white/[0.06]"
        petals={12}
      />
      <div className="relative mx-auto max-w-[720px]">
        <span className="mb-4 inline-block text-[13px] font-medium uppercase tracking-[0.22em] text-gold-soft">
          {eyebrow}
        </span>
        <h1 className="font-serif text-[38px] font-medium leading-[1.12] tracking-tight text-white md:text-[52px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mx-auto mt-5 max-w-[560px] text-[15.5px] leading-relaxed text-white/75">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
