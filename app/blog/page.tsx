import type { Metadata } from "next";
import { getPosts } from "@/lib/wordpress";
import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { PageHero } from "@/components/landing/PageHero";
import { Footer } from "@/components/landing/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsApp";
import { BlogGrid } from "@/components/blog/BlogGrid";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Writing from YogSphere Yoga Vidya School — practice notes, philosophy, pranayama and Ayurveda from our teachers in Rishikesh.",
  alternates: { canonical: "/blog" },
};

export default async function BlogIndexPage() {
  // Never throws: an unset WORDPRESS_API_URL or an unreachable site yields [],
  // which BlogGrid renders as an empty state.
  const posts = await getPosts();

  return (
    <AuthModalProvider>
      <Navbar />
      <main>
        <PageHero
          eyebrow="From the School"
          title="Journal"
          subtitle="Practice notes, philosophy and teachings from our teachers in Rishikesh."
        />
        <BlogGrid posts={posts} />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </AuthModalProvider>
  );
}
