import type { Metadata } from "next";
import { Heart, Compass, Sparkles, Users, Award, MapPin, Mountain, Leaf } from "lucide-react";
import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { PageHero } from "@/components/landing/PageHero";
import { SectionHead } from "@/components/landing/SectionHead";
import { Reveal } from "@/components/landing/Reveal";
import { Instructors } from "@/components/landing/Instructors";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { Footer } from "@/components/landing/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsApp";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "YogSphere Yoga Vidya School — rooted in tradition, transforming lives through yoga. 15+ years of authentic teaching from Tapovan, Rishikesh, with 3,000+ students trained worldwide.",
  alternates: { canonical: "/about" },
};

const STATS = [
  { value: "15+", label: "Years of Teaching" },
  { value: "3,000+", label: "Yogis Trained" },
  { value: "4.9★", label: "Student Rating" },
  { value: "RYS 200", label: "Yoga Alliance" },
];

const VALUES = [
  {
    icon: Heart,
    title: "Empower With Wisdom",
    text: "We share the depth of authentic yogic knowledge so every student is grounded in tradition, not just technique.",
  },
  {
    icon: Compass,
    title: "Guide Transformation",
    text: "Our teaching supports genuine personal change — helping you live yoga on and off the mat.",
  },
  {
    icon: Sparkles,
    title: "Unlock Inner Strength",
    text: "Beyond posture, we help you discover inner strength, peace and harmony that lasts a lifetime.",
  },
];

const REASONS = [
  {
    icon: Users,
    title: "Small, Personalized Classes",
    text: "Intimate groups mean real attention, feedback and mentorship from your teachers.",
  },
  {
    icon: Award,
    title: "Yoga Alliance Certified",
    text: "A Registered Yoga School (RYS) meeting global standards — your certification is recognized worldwide.",
  },
  {
    icon: Mountain,
    title: "Rooted in Rishikesh",
    text: "Learn where it all began — the spiritual birthplace of yoga, in Tapovan by the Ganges.",
  },
  {
    icon: Leaf,
    title: "Experienced Instructors",
    text: "Teachers with authentic knowledge and years of dedicated practice in the Himalayan tradition.",
  },
  {
    icon: Sparkles,
    title: "Immersive Experiences",
    text: "From meditation by the Ganges to daily sadhana, our training goes far beyond the classroom.",
  },
  {
    icon: Heart,
    title: "Teacher-Centered Care",
    text: "A compassionate, student-first approach where your growth and wellbeing come first.",
  },
];

export default function AboutPage() {
  return (
    <AuthModalProvider>
      <Navbar />
      <main>
        <PageHero
          eyebrow="Who We Are"
          title="Rooted in Tradition, Transforming Lives Through Yoga"
          subtitle="Guiding your transformation with tradition and care — a place where yoga becomes your way of life."
        />

        {/* Our Story */}
        <section className="mx-auto max-w-[760px] px-5 py-20 md:px-8 md:py-24">
          <Reveal>
            <SectionHead
              eyebrow="Our Story"
              title="A Legacy of Yoga Excellence"
            />
            <div className="space-y-5 text-center text-[15px] leading-relaxed text-ink-soft">
              <p>
                Founded more than fifteen years ago and inspired by the ancient
                teachings of the Himalayan yogis, YogSphere Yoga Vidya School was
                born from a simple vision: to create a space where seekers could
                come to heal, grow and discover their true selves.
              </p>
              <p>
                What began as a small gathering in Tapovan, Rishikesh has grown
                into a global community of over 3,000 students. To us, yoga is
                not just a practice but a way of living — a union of mental,
                physical and spiritual transformation that you carry with you
                long after you leave the mat.
              </p>
            </div>
          </Reveal>
        </section>

        {/* Stats band */}
        <section className="bg-navy py-14">
          <div className="mx-auto grid max-w-[1180px] grid-cols-2 gap-8 px-5 md:grid-cols-4 md:px-8">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-serif text-[40px] font-semibold leading-none text-gold">
                  {s.value}
                </p>
                <p className="mt-2 text-[12.5px] font-medium uppercase tracking-wide text-white/70">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Mission / Values */}
        <section className="mx-auto max-w-[1180px] px-5 py-20 md:px-8 md:py-24">
          <SectionHead
            eyebrow="Guided by Tradition, Rooted in Compassion"
            title="Our Mission"
            subtitle="Everything we teach is in service of three simple aims."
          />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={(i % 3) * 90}>
                <div className="h-full rounded-[20px] border border-sand bg-white p-8 text-center shadow-card">
                  <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-plum-soft text-plum">
                    <v.icon size={24} strokeWidth={1.6} />
                  </span>
                  <h3 className="mb-2 font-serif text-[22px] font-medium text-navy">
                    {v.title}
                  </h3>
                  <p className="text-[13.5px] leading-relaxed text-ink-muted">
                    {v.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Why choose us */}
        <section className="bg-linen py-20 md:py-24">
          <div className="mx-auto max-w-[1180px] px-5 md:px-8">
            <SectionHead
              eyebrow="Why Thousands Choose Us"
              title="An Authentic Path, Thoughtfully Guided"
              subtitle="The details that make learning with us different."
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {REASONS.map((r, i) => (
                <Reveal key={r.title} delay={(i % 3) * 90}>
                  <div className="flex h-full gap-4 rounded-[18px] border border-sand bg-white p-6 shadow-card">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold-dark">
                      <r.icon size={20} strokeWidth={1.6} />
                    </span>
                    <div>
                      <h3 className="mb-1 font-serif text-[18px] font-medium text-navy">
                        {r.title}
                      </h3>
                      <p className="text-[13px] leading-relaxed text-ink-muted">
                        {r.text}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Teachers */}
        <Instructors />

        {/* Location note */}
        <section className="mx-auto max-w-[760px] px-5 pb-20 text-center md:px-8">
          <Reveal>
            <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-plum-soft text-plum">
              <MapPin size={22} strokeWidth={1.6} />
            </span>
            <h2 className="mb-3 font-serif text-[28px] font-medium text-navy md:text-[32px]">
              Learn Yoga Where It All Began
            </h2>
            <p className="text-[15px] leading-relaxed text-ink-soft">
              Our home is Tapovan, Rishikesh — the spiritual birthplace of yoga,
              nestled in the Himalayan foothills beside the sacred Ganges. Now,
              through our online school, that same authentic training reaches
              students anywhere in the world.
            </p>
          </Reveal>
        </section>

        <CtaBanner />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </AuthModalProvider>
  );
}
