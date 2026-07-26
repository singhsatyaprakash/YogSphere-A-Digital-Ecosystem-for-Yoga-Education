import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { getPostBySlug } from "@/lib/wordpress";
import { formatDate } from "@/lib/utils";
import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsApp";
import { PostBody } from "@/components/blog/PostBody";

/**
 * Metadata prefers whatever SEO plugin the WordPress site runs (Yoast or Rank
 * Math, both read in lib/wordpress), and falls back to the post's own excerpt
 * and featured image so a plain WordPress install still gets sensible tags.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Article not found" };

  const title = post.seo.title ?? post.title;
  const description = post.seo.description ?? post.excerpt.slice(0, 200);
  const image = post.seo.ogImage ?? post.image?.src;

  return {
    title,
    description,
    // Always the frontend URL — deliberately NOT post.seo.canonical. Yoast and
    // Rank Math emit a self-canonical pointing at the WordPress host, which in a
    // headless setup is the CMS, not where readers land. Honouring it would tell
    // Google the real article lives on the WordPress domain and deindex /blog
    // here, while app/sitemap.ts submits these very URLs — the two would
    // contradict each other.
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: post.date,
      modifiedTime: post.modified,
      images: image ? [image] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <AuthModalProvider>
      <Navbar />
      <main>
        <article className="mx-auto max-w-[820px] px-5 py-14 md:px-8 md:py-20">
          <Link
            href="/blog"
            className="text-[13px] font-semibold text-ink-muted transition-colors hover:text-plum-dark"
          >
            ← All articles
          </Link>

          <header className="mb-9 mt-5">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-muted">
              <CalendarDays size={14} />
              {formatDate(post.date)}
            </span>
            <h1 className="mt-3 font-serif text-[34px] font-medium leading-[1.15] tracking-tight text-navy md:text-[44px]">
              {post.title}
            </h1>
          </header>

          {post.image && (
            <Image
              src={post.image.src}
              alt={post.image.alt || post.title}
              width={post.image.width ?? 1200}
              height={post.image.height ?? 675}
              priority
              className="mb-10 h-auto w-full rounded-[18px] border border-sand object-cover shadow-card"
            />
          )}

          <PostBody html={post.contentHtml} />
        </article>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </AuthModalProvider>
  );
}
