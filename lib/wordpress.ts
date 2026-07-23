/**
 * Headless WordPress client — the blog's only seam.
 *
 * WordPress is the CMS: posts are written and published there, and this app just
 * renders them. Nothing about the blog is stored in Mongo and nothing is authored
 * in /admin.
 *
 * Reads are cached for REVALIDATE_SECONDS, so a published edit appears within
 * that window and cached pages keep serving while WordPress is unreachable.
 *
 * Every function DEGRADES rather than throws — an unset `WORDPRESS_API_URL`, a
 * dead host or a malformed response yields an empty list or null, mirroring the
 * try/catch-to-empty-array pattern in app/courses/page.tsx. That matters because
 * the WordPress site does not exist yet: /blog must render an empty state today,
 * not a 500.
 */

/** How long a fetched response stays fresh. 10 minutes. */
export const REVALIDATE_SECONDS = 600;

/** Posts shown on the index. No pagination UI yet — see the blog docs. */
export const POSTS_PER_PAGE = 24;

/** Site root, e.g. "https://blog.hariomonline.com" (no trailing slash). */
function siteUrl(): string | null {
  const raw = process.env.WORDPRESS_API_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/+$/, "");
}

/** True once a WordPress site has been configured. */
export function isBlogConfigured(): boolean {
  return siteUrl() !== null;
}

/** Hostname of the configured site, for next.config's image remotePatterns. */
export function wordpressHostname(): string | null {
  const base = siteUrl();
  if (!base) return null;
  try {
    return new URL(base).hostname;
  } catch {
    return null;
  }
}

/* ---------------------------------------------------------------- *
 * Wire types — only the fields actually used, not the whole WP schema
 * ---------------------------------------------------------------- */

interface WPRendered {
  rendered: string;
}

interface WPMedia {
  source_url?: string;
  alt_text?: string;
  media_details?: { width?: number; height?: number };
}

/** Yoast exposes `yoast_head_json`; Rank Math's REST shape is similar. */
interface WPSeoHead {
  title?: string;
  description?: string;
  og_title?: string;
  og_description?: string;
  og_image?: { url?: string }[];
  canonical?: string;
}

interface WPPostRaw {
  id: number;
  slug: string;
  date: string;
  modified?: string;
  link?: string;
  title?: WPRendered;
  excerpt?: WPRendered;
  content?: WPRendered;
  yoast_head_json?: WPSeoHead;
  rank_math_head_json?: WPSeoHead;
  _embedded?: { "wp:featuredmedia"?: WPMedia[] };
}

/* ---------------------------------------------------------------- *
 * Public shapes
 * ---------------------------------------------------------------- */

export interface BlogImage {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface BlogPostSummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  image: BlogImage | null;
}

export interface BlogPost extends BlogPostSummary {
  /** Raw HTML from WordPress — see the trust note in components/blog/PostBody. */
  contentHtml: string;
  modified: string;
  seo: {
    title?: string;
    description?: string;
    ogImage?: string;
    canonical?: string;
  };
}

/* ---------------------------------------------------------------- *
 * Formatting helpers
 * ---------------------------------------------------------------- */

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

/**
 * WordPress returns titles and excerpts with HTML entities already applied
 * (`Yoga&#8217;s roots`). These land in React text nodes, which don't decode
 * entities, so they'd render literally without this.
 */
export function decodeEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&([a-z]+);/gi, (match, name: string) => ENTITIES[name.toLowerCase()] ?? match);
}

/** Excerpts arrive as HTML (`<p>…</p>`); cards want plain text. */
export function stripHtml(input: string): string {
  return decodeEntities(input.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
}

function featuredImage(post: WPPostRaw): BlogImage | null {
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  if (!media?.source_url) return null;
  return {
    src: media.source_url,
    alt: media.alt_text ? decodeEntities(media.alt_text) : "",
    width: media.media_details?.width,
    height: media.media_details?.height,
  };
}

function toSummary(post: WPPostRaw): BlogPostSummary {
  return {
    id: post.id,
    slug: post.slug,
    title: decodeEntities(post.title?.rendered ?? "Untitled"),
    excerpt: stripHtml(post.excerpt?.rendered ?? ""),
    date: post.date,
    image: featuredImage(post),
  };
}

function toPost(post: WPPostRaw): BlogPost {
  const seoHead = post.yoast_head_json ?? post.rank_math_head_json;
  return {
    ...toSummary(post),
    contentHtml: post.content?.rendered ?? "",
    modified: post.modified ?? post.date,
    seo: {
      title: seoHead?.title ?? seoHead?.og_title,
      description: seoHead?.description ?? seoHead?.og_description,
      ogImage: seoHead?.og_image?.[0]?.url,
      canonical: seoHead?.canonical,
    },
  };
}

/* ---------------------------------------------------------------- *
 * Fetching
 * ---------------------------------------------------------------- */

async function wpFetch<T>(path: string): Promise<T | null> {
  const base = siteUrl();
  if (!base) return null; // No WordPress configured yet — not an error.
  try {
    const res = await fetch(`${base}/wp-json/wp/v2/${path}`, {
      next: { revalidate: REVALIDATE_SECONDS },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      console.error(`WordPress ${path} responded ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.error(`WordPress ${path} request failed:`, err);
    return null;
  }
}

/** Latest published posts for the index. Empty array when unavailable. */
export async function getPosts(
  { perPage = POSTS_PER_PAGE }: { perPage?: number } = {}
): Promise<BlogPostSummary[]> {
  const posts = await wpFetch<WPPostRaw[]>(
    `posts?per_page=${perPage}&status=publish&_embed=wp:featuredmedia`
  );
  if (!Array.isArray(posts)) return [];
  return posts.map(toSummary);
}

/** A single post by slug, or null when missing / unavailable. */
export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const posts = await wpFetch<WPPostRaw[]>(
    `posts?slug=${encodeURIComponent(slug)}&_embed=wp:featuredmedia`
  );
  if (!Array.isArray(posts) || posts.length === 0) return null;
  return toPost(posts[0]!);
}

/**
 * Slugs + modified dates for the sitemap.
 *
 * Capped at 100 — WordPress's maximum `per_page`. Past 100 posts the sitemap
 * silently lists only the newest 100; paging through would need the
 * X-WP-TotalPages header, which is the same work as index pagination.
 */
export async function getAllPostSlugs(): Promise<
  { slug: string; modified: string }[]
> {
  const posts = await wpFetch<WPPostRaw[]>(
    "posts?per_page=100&status=publish&_fields=slug,modified"
  );
  if (!Array.isArray(posts)) return [];
  return posts.map((p) => ({ slug: p.slug, modified: p.modified ?? "" }));
}
