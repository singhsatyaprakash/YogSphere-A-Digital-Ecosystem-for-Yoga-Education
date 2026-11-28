import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Clock, MessageCircle } from "lucide-react";
import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { PageHero } from "@/components/landing/PageHero";
import { Footer } from "@/components/landing/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsApp";
import { ConversionEvent } from "@/components/analytics/ConversionEvent";

// noindex rather than a robots.txt Disallow: a blocked URL can still be indexed
// (bare, with no snippet) if anything links to it, whereas a crawlable noindex
// keeps it out for good. A confirmation page has no search value and would look
// like thin content, but it must stay crawlable so it can pass link equity —
// hence follow. It is also deliberately absent from app/sitemap.ts.
export const metadata: Metadata = {
  title: "Thank You",
  robots: { index: false, follow: true },
};

const NEXT_STEPS = [
  {
    icon: Clock,
    title: "We'll reply shortly",
    body: "Our team reads every message. You'll usually hear back within one working day.",
  },
  {
    icon: Mail,
    title: "Check your inbox",
    body: "Our reply will come to the email address you gave us — do peek in the spam folder just in case.",
  },
  {
    icon: MessageCircle,
    title: "In a hurry?",
    body: "Message us on WhatsApp at +91 92864 77047 and we'll help you right away.",
  },
];

export default function ThankYouPage() {
  return (
    <AuthModalProvider>
      {/* Conversion signal for GTM / GA4 / Yandex goals. */}
      <ConversionEvent event="contact_form_submitted" />
      <Navbar />
      <main>
        <PageHero
          eyebrow="Thank You"
          title="Message Received"
          subtitle="Thank you for reaching out to YogSphere Yoga Vidya School. Your message is with our team and we'll get back to you soon."
        />

        <section className="mx-auto max-w-[820px] px-5 py-20 md:px-8 md:py-24">
          <div className="rounded-[22px] border border-sand bg-white p-8 text-center shadow-card-lg md:p-11">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-plum/10 text-3xl">
              🙏
            </div>
            <h2 className="font-serif text-[28px] font-medium text-navy">
              Namaste, and thank you
            </h2>
            <p className="mx-auto mt-3 max-w-[520px] text-[14.5px] leading-relaxed text-ink-muted">
              We&apos;ve received your enquiry and one of our teachers will be in
              touch personally. In the meantime, feel free to explore our
              courses.
            </p>

            <div className="mt-9 grid gap-4 text-left sm:grid-cols-3">
              {NEXT_STEPS.map((s) => (
                <div
                  key={s.title}
                  className="rounded-[16px] border border-sand bg-[#fdfcfa] p-5"
                >
                  <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-plum-soft text-plum">
                    <s.icon size={18} strokeWidth={1.6} />
                  </span>
                  <p className="mb-1 text-[13.5px] font-semibold text-navy">
                    {s.title}
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-ink-muted">
                    {s.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/courses"
                className="inline-flex items-center justify-center rounded-[9px] bg-plum px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-px hover:bg-plum-dark"
              >
                Browse Our Courses
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-[9px] border border-sand bg-transparent px-6 py-3 text-sm font-semibold text-navy transition-all hover:-translate-y-px hover:border-navy/40 hover:bg-navy-soft/50"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </AuthModalProvider>
  );
}
