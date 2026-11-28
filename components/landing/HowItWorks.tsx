import { UserPlus, PlayCircle, Leaf, Award } from "lucide-react";
import { SectionHead } from "./SectionHead";
import { Mandala } from "./Motifs";
import { Reveal } from "./Reveal";

const STEPS = [
  {
    icon: UserPlus,
    title: "Enroll & Get Access",
    text: "Pick your course, pay securely, and get instant access to your student dashboard.",
  },
  {
    icon: PlayCircle,
    title: "Learn from Recordings",
    text: "Watch structured video lessons at your own pace — anytime, on any device.",
  },
  {
    icon: Leaf,
    title: "Practice & Progress",
    text: "Follow the curriculum module by module and track your completion as you grow.",
  },
  {
    icon: Award,
    title: "Get Certified",
    text: "Finish your final module and receive your Yoga Alliance recognised certificate.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative scroll-mt-16 overflow-hidden bg-white py-24">
      <Mandala className="pointer-events-none absolute -left-28 -top-20 h-80 w-80 text-plum/5" />
      <Mandala
        className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 text-gold/5"
        petals={12}
      />
      <div className="relative mx-auto max-w-[1180px] px-5 md:px-8">
        <SectionHead
          eyebrow="The Journey"
          title="How YogSphere Online Works"
          subtitle="Four steps from your first lesson to a certificate that opens doors."
        />
        <div className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* connecting line */}
          <div className="pointer-events-none absolute left-0 right-0 top-9 hidden h-px bg-linear-to-r from-transparent via-sand to-transparent lg:block" />
          {STEPS.map((step, i) => (
            <Reveal key={step.title} className="relative text-center" delay={i * 90}>
              <span className="relative mx-auto mb-5 flex size-[72px] items-center justify-center rounded-full border border-plum/15 bg-linen text-plum">
                <step.icon size={26} strokeWidth={1.6} />
                <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-gold font-serif text-[13px] font-semibold text-white">
                  {i + 1}
                </span>
              </span>
              <h3 className="mb-2 font-serif text-[20px] font-medium text-navy">
                {step.title}
              </h3>
              <p className="mx-auto max-w-[240px] text-[13.5px] leading-relaxed text-ink-muted">
                {step.text}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
