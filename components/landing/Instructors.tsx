import { SectionHead } from "./SectionHead";
import { initials, thumbGradient } from "@/lib/utils";

const INSTRUCTORS = [
  {
    name: "Yogi Pramod Sahoo",
    role: "Senior Instructor · 100/200-Hr YTTC",
    gradient: "navy",
    text: "Over 15 years guiding students through classical Hatha and alignment-based practice in Rishikesh.",
  },
  {
    name: "Yogini Pooja Ji",
    role: "Meditation & Pranayama Lead",
    gradient: "saffron",
    text: "Specialist in breathwork and meditation, known for making subtle practices accessible to everyone.",
  },
  {
    name: "Yogi Abhishek Negi Ji",
    role: "Advanced YTTC Instructor",
    gradient: "purple",
    text: "Leads the advanced training tracks with a focus on strong practice and confident teaching.",
  },
];

export function Instructors() {
  return (
    <section id="instructors" className="scroll-mt-16 bg-white py-[78px]">
      <div className="mx-auto max-w-[1180px] px-5 md:px-8">
        <SectionHead
          badge="Meet Your Teachers"
          title="Learn From Rishikesh's Own"
          subtitle="Real teachers from Tapovan, Rishikesh — the same faculty who teach our in-person trainings."
        />
        <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
          {INSTRUCTORS.map((p) => (
            <div
              key={p.name}
              className="rounded-[16px] border border-sand bg-cream/60 p-7 text-center"
            >
              <span
                className="mx-auto mb-4 flex size-[100px] items-center justify-center rounded-full text-2xl font-bold text-white"
                style={{ background: thumbGradient(p.gradient) }}
              >
                {initials(p.name)}
              </span>
              <h3 className="text-[16px] font-bold text-navy">{p.name}</h3>
              <p className="mb-3 text-[12.5px] font-semibold text-saffron-dark">
                {p.role}
              </p>
              <p className="text-[13px] leading-relaxed text-ink-muted">
                {p.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
