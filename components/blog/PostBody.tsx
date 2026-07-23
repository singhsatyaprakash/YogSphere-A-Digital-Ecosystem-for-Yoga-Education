/**
 * Prose container for a WordPress post body. Styles descendants with the same
 * approach as components/legal/LegalDoc.tsx — no typography plugin — because the
 * markup arrives as a finished HTML string and can't be given classes directly.
 *
 * On `dangerouslySetInnerHTML`: this is a deliberate trust decision, not an
 * oversight. `contentHtml` is whatever the school's own authenticated WordPress
 * editors published — the same trust level as this app's own source. WordPress
 * already sanitises submitted content per user capability, and running headless
 * WP any other way would mean stripping the very markup (embeds, figures,
 * tables) that authors write posts in. If untrusted authors are ever given
 * publish rights on that WordPress, this needs a sanitiser in front of it.
 *
 * Images inside post bodies are plain <img> tags served by WordPress, so they
 * bypass next/image optimisation — the usual trade-off for headless WP content.
 */
export function PostBody({ html }: { html: string }) {
  return (
    <div
      className="space-y-5 text-[15px] leading-[1.8] text-ink-soft
        [&_h2]:mb-2 [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-[26px] [&_h2]:font-medium [&_h2]:leading-snug [&_h2]:text-navy
        [&_h3]:mb-2 [&_h3]:mt-8 [&_h3]:font-serif [&_h3]:text-[21px] [&_h3]:font-medium [&_h3]:text-navy
        [&_h2:first-child]:mt-0 [&_h3:first-child]:mt-0
        [&_a]:font-medium [&_a]:text-plum [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-plum-dark
        [&_strong]:font-semibold [&_strong]:text-navy
        [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:space-y-1.5 [&_ol]:space-y-1.5 [&_ul]:pl-6 [&_ol]:pl-6 [&_li]:marker:text-plum
        [&_blockquote]:border-l-4 [&_blockquote]:border-gold [&_blockquote]:bg-cream/60 [&_blockquote]:py-3 [&_blockquote]:pl-5 [&_blockquote]:pr-4 [&_blockquote]:font-serif [&_blockquote]:text-[17px] [&_blockquote]:italic [&_blockquote]:text-navy
        [&_img]:h-auto [&_img]:w-full [&_img]:rounded-[14px]
        [&_figure]:my-7 [&_figcaption]:mt-2 [&_figcaption]:text-center [&_figcaption]:text-[12.5px] [&_figcaption]:text-ink-muted
        [&_code]:rounded [&_code]:bg-cream [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px]
        [&_pre]:overflow-x-auto [&_pre]:rounded-[12px] [&_pre]:bg-navy [&_pre]:p-4 [&_pre]:text-[13px] [&_pre]:text-white
        [&_hr]:my-10 [&_hr]:border-sand
        [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_th]:border [&_th]:border-sand [&_th]:bg-cream [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_td]:border [&_td]:border-sand [&_td]:px-3 [&_td]:py-2
        [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_iframe]:rounded-[14px]"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
