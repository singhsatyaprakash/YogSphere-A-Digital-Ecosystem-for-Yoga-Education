import Link from "next/link";
import Image from "next/image";
import { CalendarDays, PenLine } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { BlogPostSummary } from "@/lib/wordpress";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/landing/Reveal";

function PostCard({ post }: { post: BlogPostSummary }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-sand bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-lg"
    >
      <div className="relative h-48 overflow-hidden bg-cream">
        {post.image ? (
          <Image
            src={post.image.src}
            alt={post.image.alt || post.title}
            width={post.image.width ?? 640}
            height={post.image.height ?? 360}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#1a2b4a,#5c3a5e)]">
            <PenLine size={26} className="text-white/60" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <span className="mb-2 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-ink-muted">
          <CalendarDays size={13} />
          {formatDate(post.date)}
        </span>
        <h3 className="mb-2 font-serif text-[21px] font-medium leading-tight text-navy transition-colors group-hover:text-plum-dark">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="line-clamp-3 text-[13.5px] leading-relaxed text-ink-soft">
            {post.excerpt}
          </p>
        )}
        <span className="mt-auto pt-5 text-[13px] font-semibold text-plum-dark">
          Read article →
        </span>
      </div>
    </Link>
  );
}

export function BlogGrid({ posts }: { posts: BlogPostSummary[] }) {
  return (
    <section className="mx-auto max-w-[1180px] px-5 py-16 md:px-8 md:py-20">
      {posts.length === 0 ? (
        <EmptyState
          icon={<PenLine size={28} />}
          title="No articles yet"
          description="New writing from the school will appear here soon."
        />
      ) : (
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <Reveal key={post.id} delay={i * 60} className="h-full">
              <PostCard post={post} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
