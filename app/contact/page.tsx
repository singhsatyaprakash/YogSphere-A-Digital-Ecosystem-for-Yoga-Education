import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { PageHero } from "@/components/landing/PageHero";
import { ContactForm } from "@/components/landing/ContactForm";
import { Footer } from "@/components/landing/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsApp";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with YogSphere Yoga Vidya School, Tapovan, Rishikesh. Call, WhatsApp or email us — we're available 24/7 and would love to hear from you.",
  alternates: { canonical: "/contact" },
};

const DETAILS = [
  {
    icon: MapPin,
    label: "Visit Us",
    lines: ["Tapovan, Rishikesh", "Uttarakhand 249192, India"],
  },
  {
    icon: Phone,
    label: "Call / WhatsApp",
    lines: ["+91 92864 77047", "+91 63977 17494"],
  },
  {
    icon: Mail,
    label: "Email Us",
    lines: ["contact@hariomyogavidyaschool.com"],
  },
  {
    icon: Clock,
    label: "Availability",
    lines: ["We're available 24/7"],
  },
];

const SOCIALS = [
  { label: "Facebook", href: "https://www.facebook.com/hariomyogavidyaschool", path: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z", fill: false },
  { label: "Instagram", href: "https://www.instagram.com/hariomyogavidya/", path: "M12 2.2c3.2 0 3.6 0 4.85.07 1.17.05 1.8.25 2.23.42.56.22.96.48 1.38.9.42.42.68.82.9 1.38.17.42.37 1.06.42 2.23.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.05 1.17-.25 1.8-.42 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.17-1.06.37-2.23.42-1.27.06-1.65.07-4.85.07s-3.58 0-4.85-.07c-1.17-.05-1.8-.25-2.23-.42a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.17-.42-.37-1.06-.42-2.23C2.21 15.58 2.2 15.2 2.2 12s0-3.58.07-4.85c.05-1.17.25-1.8.42-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.17 1.06-.37 2.23-.42C8.42 2.21 8.8 2.2 12 2.2Zm0 3.05A6.75 6.75 0 1 0 18.75 12 6.75 6.75 0 0 0 12 5.25Zm0 11.13A4.38 4.38 0 1 1 16.38 12 4.38 4.38 0 0 1 12 16.38Zm6.9-11.4a1.58 1.58 0 1 1-1.57-1.58 1.58 1.58 0 0 1 1.57 1.58Z", fill: true },
  { label: "X", href: "https://x.com/hoyogaschool", path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z", fill: true },
  { label: "WhatsApp", href: "https://wa.me/919286477047", path: "M16.004 0h-.008C7.174 0 0 7.176 0 16c0 3.5 1.128 6.744 3.048 9.376L1.05 31.3l6.128-1.96A15.9 15.9 0 0 0 16.004 32C24.826 32 32 24.822 32 16S24.826 0 16.004 0zm9.31 22.6c-.386 1.09-1.92 1.994-3.142 2.258-.836.178-1.928.32-5.604-1.204-4.7-1.948-7.726-6.724-7.962-7.034-.226-.31-1.9-2.53-1.9-4.826 0-2.296 1.166-3.424 1.636-3.904.386-.394.99-.574 1.57-.574.188 0 .356.01.508.018.45.02.676.046.972.752.368.884 1.264 3.18 1.372 3.412.11.232.22.546.03.856-.178.32-.334.492-.566.756-.232.264-.44.466-.672.75-.212.248-.452.514-.184.97.268.446 1.192 1.966 2.56 3.184 1.766 1.574 3.222 2.062 3.724 2.272.372.154.816.118 1.09-.178.348-.378.778-1.006 1.216-1.626.31-.442.702-.498 1.114-.34.42.148 2.664 1.256 3.12 1.484.456.23.756.34.868.53.11.19.11 1.096-.276 2.184z", fill: true, viewBox: "0 0 32 32" },
];

export default function ContactPage() {
  return (
    <AuthModalProvider>
      <Navbar />
      <main>
        <PageHero
          eyebrow="Get in Touch"
          title="Contact Us"
          subtitle="Have questions? We'd love to hear from you. Reach out any time — we're here to help you begin your journey."
        />

        <section className="mx-auto max-w-[1180px] px-5 py-20 md:px-8 md:py-24">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
            {/* Details */}
            <div>
              <h2 className="mb-2 font-serif text-[28px] font-medium text-navy">
                Let&apos;s Connect
              </h2>
              <p className="mb-8 text-[14px] leading-relaxed text-ink-muted">
                Whether you have a question about our courses, certification, or
                just want to say Namaste — our team is always happy to help.
              </p>

              <div className="space-y-4">
                {DETAILS.map((d) => (
                  <div
                    key={d.label}
                    className="flex gap-4 rounded-[16px] border border-sand bg-white p-5 shadow-card"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-plum-soft text-plum">
                      <d.icon size={20} strokeWidth={1.6} />
                    </span>
                    <div>
                      <p className="mb-1 text-[12px] font-semibold uppercase tracking-wide text-gold-dark">
                        {d.label}
                      </p>
                      {d.lines.map((line) => (
                        <p key={line} className="text-[14px] text-ink-soft">
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Socials */}
              <div className="mt-7">
                <p className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-ink-soft">
                  Follow Us
                </p>
                <div className="flex gap-3">
                  {SOCIALS.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex size-10 items-center justify-center rounded-full bg-navy text-white transition-colors hover:bg-plum"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox={s.viewBox ?? "0 0 24 24"}
                        fill={s.fill ? "currentColor" : "none"}
                        stroke={s.fill ? "none" : "currentColor"}
                        strokeWidth={s.fill ? undefined : 2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d={s.path} />
                      </svg>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="rounded-[22px] border border-sand bg-white p-7 shadow-card-lg md:p-9">
              <h2 className="mb-1 font-serif text-[26px] font-medium text-navy">
                Send Us a Message
              </h2>
              <p className="mb-6 text-[13.5px] text-ink-muted">
                Fill in the form and we&apos;ll get right back to you on WhatsApp.
              </p>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </AuthModalProvider>
  );
}
