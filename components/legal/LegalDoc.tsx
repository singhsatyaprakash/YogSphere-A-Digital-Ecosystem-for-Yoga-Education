/**
 * Shared prose container for the legal pages (privacy, terms, refund, cookies,
 * disclaimer). Pages write semantic markup (h2 / p / ul / a / strong) and this
 * wrapper styles the descendants consistently — no typography plugin needed.
 */
export function LegalDoc({
  lastUpdated,
  children,
}: {
  lastUpdated: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto max-w-[820px] px-5 py-16 md:px-8 md:py-20">
      <p className="mb-8 text-[13px] font-medium uppercase tracking-wide text-ink-muted">
        Last updated: {lastUpdated}
      </p>
      <div
        className="space-y-5 text-[14.5px] leading-relaxed text-ink-soft
          [&_h2]:mb-2 [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-[22px] [&_h2]:font-medium [&_h2]:text-navy
          [&_h2:first-child]:mt-0
          [&_a]:font-medium [&_a]:text-plum [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-plum-dark
          [&_strong]:font-semibold [&_strong]:text-navy
          [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6 [&_li]:marker:text-plum"
      >
        {children}
      </div>
    </section>
  );
}
