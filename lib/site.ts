/**
 * The site's public origin — the single source of truth for every absolute URL
 * a crawler sees: canonical tags, Open Graph images, sitemap entries and the
 * Sitemap directive in robots.txt.
 *
 * Kept in one place because these have to agree. A canonical pointing at a
 * different host than the sitemap is how a site ends up with two competing
 * versions of every page in the index, and that mismatch is invisible locally.
 * Changing domain is now a one-line env edit.
 */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim();
  return (raw || "http://localhost:3000").replace(/\/+$/, "");
}
