import { LeafSprig } from "./Motifs";

export function SectionHead({
  eyebrow,
  title,
  subtitle,
}: {
  /** Small serif label above the title (formerly `badge`). */
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto mb-14 max-w-[640px] text-center">
      <span className="mb-4 inline-flex items-center gap-2.5 text-[13px] font-medium uppercase tracking-[0.22em] text-gold-dark">
        <LeafSprig className="h-2.5 w-8 -scale-x-100 text-gold" />
        {eyebrow}
        <LeafSprig className="h-2.5 w-8 text-gold" />
      </span>
      <h2 className="font-serif text-[34px] font-medium leading-[1.15] tracking-tight text-navy md:text-[42px]">
        {title}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-4 max-w-[540px] text-[15px] leading-relaxed text-ink-muted">
          {subtitle}
        </p>
      )}
    </div>
  );
}
