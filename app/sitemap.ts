import type { MetadataRoute } from "next";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { getAllPostSlugs } from "@/lib/wordpress";
import { siteUrl } from "@/lib/site";

/**
 * Regenerate hourly. This route is otherwise generated once at build time and
 * cached forever, which has two consequences worth avoiding: a course published
 * after the last deploy would never reach the sitemap, and — because
 * coursePaths() swallows errors and returns [] — a database that happened to be
 * unreachable during the build would pin an empty sitemap in place until the
 * next deploy. An hourly rebuild makes both self-healing.
 */
export const revalidate = 3600;

/** Marketing pages that always exist, with a rough priority ordering. */
const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/courses", priority: 0.9 },
  { path: "/blog", priority: 0.8 },
  { path: "/about", priority: 0.7 },
  { path: "/contact", priority: 0.6 },
  { path: "/privacy-policy", priority: 0.3 },
  { path: "/terms-and-conditions", priority: 0.3 },
  { path: "/refund-policy", priority: 0.3 },
  { path: "/cookie-policy", priority: 0.3 },
  { path: "/disclaimer", priority: 0.3 },
];

/** Published courses. Degrades to [] so a DB blip can't break the sitemap. */
async function coursePaths(): Promise<{ slug: string; updatedAt?: Date }[]> {
  try {
    await dbConnect();
    const docs = await Course.find({ isPublished: true }).select("slug updatedAt");
    return docs.map((c: { slug: string; updatedAt?: Date }) => ({
      slug: c.slug,
      updatedAt: c.updatedAt,
    }));
  } catch (err) {
    console.error("Sitemap: failed to load courses:", err);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();

  // getAllPostSlugs never throws — an unset WORDPRESS_API_URL or an unreachable
  // site yields [] — so the blog half degrades the same way coursePaths() does.
  const [courses, posts] = await Promise.all([coursePaths(), getAllPostSlugs()]);

  return [
    ...STATIC_ROUTES.map((r) => ({
      url: `${base}${r.path}`,
      changeFrequency: "monthly" as const,
      priority: r.priority,
    })),
    ...courses.map((c) => ({
      url: `${base}/courses/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...posts.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: p.modified ? new Date(p.modified) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
