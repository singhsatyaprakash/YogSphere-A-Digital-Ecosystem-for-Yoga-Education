import Image from "next/image";
import { SectionHead } from "./SectionHead";
import { INSTRUCTOR_IMAGES } from "@/lib/landing-images";
import { Reveal } from "./Reveal";

const INSTRUCTORS = [
  {
    name: "Yogi Pramod Sahoo",
    role: "Senior Instructor · 100/200-Hr YTTC",
    photo: "teacher-1",
    text: "Over 15 years guiding students through classical Hatha and alignment-based practice in Rishikesh.",
  },
  {
    name: "Yogini Pooja Ji",
    role: "Meditation & Pranayama Lead",
    photo: "teacher-2",
    text: "Specialist in breathwork and meditation, known for making subtle practices accessible to everyone.",
  },
  {
    name: "Yogi Abhishek Negi Ji",
    role: "Advanced YTTC Instructor",
    photo: "teacher-3",
    text: "Leads the advanced training tracks with a focus on strong practice and confident teaching.",
  },
];

export function Instructors() {
  return (
    <section id="instructors" className="scroll-mt-16 bg-linen py-24">
      <div className="mx-auto max-w-[1180px] px-5 md:px-8">
        <SectionHead
          eyebrow="Meet Your Teachers"
          title="Learn From Rishikesh's Own"
          subtitle="Real teachers from Tapovan, Rishikesh — the same faculty who guide our in-person trainings."
        />
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {INSTRUCTORS.map((p, i) => {
            const img = INSTRUCTOR_IMAGES[p.photo];
            return (
              <Reveal
                key={p.name}
                delay={i * 100}
                className="group overflow-hidden rounded-[22px] border border-sand bg-white text-center shadow-card transition-shadow duration-300 hover:shadow-card-lg"
              >
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    width={480}
                    height={480}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-navy/40 to-transparent" />
                </div>
                <div className="p-7">
                  <h3 className="font-serif text-[23px] font-medium leading-tight text-navy">
                    {p.name}
                  </h3>
                  <p className="mb-3 mt-1 text-[12.5px] font-semibold uppercase tracking-wide text-gold-dark">
                    {p.role}
                  </p>
                  <p className="text-[13.5px] leading-relaxed text-ink-muted">
                    {p.text}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
