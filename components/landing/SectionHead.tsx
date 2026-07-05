export function SectionHead({
  badge,
  title,
  subtitle,
}: {
  badge: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto mb-12 max-w-[620px] text-center">
      <span className="mb-3 inline-block rounded-[20px] bg-saffron-soft px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-wide text-saffron-dark">
        {badge}
      </span>
      <h2 className="mb-3 text-[26px] font-bold tracking-tight text-navy md:text-[32px]">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[14.5px] leading-relaxed text-ink-muted">
          {subtitle}
        </p>
      )}
    </div>
  );
}
