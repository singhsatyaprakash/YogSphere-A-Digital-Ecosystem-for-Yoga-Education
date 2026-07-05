import { SectionHead } from "./SectionHead";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "Enroll & Get Access",
    text: "Pick your course, pay securely, and get instant access to your student dashboard.",
  },
  {
    title: "Learn from Recordings",
    text: "Watch structured video lessons at your own pace — anytime, on any device.",
  },
  {
    title: "Practice & Progress",
    text: "Follow the curriculum module by module and track your completion as you grow.",
  },
  {
    title: "Get Certified",
    text: "Finish your final module and receive your Yoga Alliance recognized certificate.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 border-y border-sand bg-white py-[78px]">
      <div className="mx-auto max-w-[1180px] px-5 md:px-8">
        <SectionHead
          badge="Simple Process"
          title="How Hari Om Online Works"
          subtitle="Four steps from your first lesson to a certificate that opens doors."
        />
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <div key={step.title} className="text-center">
              <span
                className={cn(
                  "mx-auto mb-4 flex size-[46px] items-center justify-center rounded-full text-lg font-bold text-white",
                  i % 2 === 0 ? "bg-navy" : "bg-saffron"
                )}
              >
                {i + 1}
              </span>
              <h3 className="mb-2 text-[15.5px] font-bold text-navy">
                {step.title}
              </h3>
              <p className="text-[13px] leading-relaxed text-ink-muted">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
