import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * Served at /robots.txt from the site root. Generated rather than dropped in
 * public/ so the Sitemap directive is built from NEXT_PUBLIC_APP_URL and can
 * never drift from the domain the sitemap itself advertises.
 *
 * What is blocked and why:
 *  - /admin, /app  — the admin console and the signed-in student dashboard.
 *    Both are auth-gated, so a crawler only ever sees a login redirect; letting
 *    it spend crawl budget there is pure waste.
 *  - /api/         — JSON endpoints, nothing indexable.
 *  - /session-ended — a redirect interstitial with no content of its own.
 *
 * The two /api/ exceptions matter: course and teacher photos are served through
 * same-origin proxy routes (see lib/course-image.ts) and rendered as plain
 * <img src="/api/course-image/...">, so a blanket /api/ block would hide every
 * course image from Google Images and from the Course rich result. Allow wins
 * over Disallow here because it is the longer, more specific match.
 *
 * /login and /forgot-password are deliberately NOT listed. They are low value,
 * but robots.txt only stops crawling — it does not remove a URL from the index,
 * and a blocked page that someone links to gets indexed with no snippet at all.
 * Those two carry `robots: { index: false }` in their own metadata instead,
 * which Google can only act on if it is allowed to fetch them.
 */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/course-image/", "/api/teacher-image/"],
        disallow: ["/admin", "/app", "/api/", "/session-ended"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
