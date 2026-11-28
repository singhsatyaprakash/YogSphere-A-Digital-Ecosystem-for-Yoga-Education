import Image from "next/image";
import { Star } from "lucide-react";
import { SectionHead } from "./SectionHead";
import { STUDENT_IMAGES } from "@/lib/landing-images";
import { Reveal } from "./Reveal";

const STORIES = [
  {
    quote:
      "I trained with YogSphere online from London and the depth was incredible. The teachers treat you like family — I now teach at two studios here.",
    name: "Emma Wilson",
    country: "United Kingdom",
    photo: "student-1",
  },
  {
    quote:
      "The recorded format meant I could keep my job while training. The curriculum is authentic — real Rishikesh teaching, not a watered-down version.",
    name: "Vikram Sethi",
    country: "Canada",
    photo: "student-2",
  },
  {
    quote:
      "The certificate was accepted by Yoga Alliance without any issue. Best investment I've made in my practice and my new career.",
    name: "Carlos Rivera",
    country: "Mexico",
    photo: "student-3",
  },
];

export function Testimonials() {
  return (
    <section id="stories" className="mx-auto max-w-[1180px] scroll-mt-16 px-5 py-24 md:px-8">
      <SectionHead
        eyebrow="Student Stories"
        title="3,000+ Graduates, One Community"
      />
      <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {STORIES.map((s, i) => {
          const img = STUDENT_IMAGES[s.photo];
          return (
            <Reveal
              key={s.name}
              delay={i * 90}
              className="relative flex flex-col rounded-[22px] border border-sand bg-white p-8 shadow-card"
            >
              <span className="pointer-events-none absolute right-6 top-2 font-serif text-[70px] leading-none text-plum/10">
                &rdquo;
              </span>
              <div className="mb-4 flex gap-0.5 text-gold">
                {Array.from({ length: 5 }).map((_, n) => (
                  <Star key={n} size={15} className="fill-current" strokeWidth={0} />
                ))}
              </div>
              <p className="mb-6 flex-1 font-serif text-[19px] italic leading-[1.5] text-ink-soft">
                {s.quote}
              </p>
              <div className="flex items-center gap-3 border-t border-sand pt-5">
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={96}
                  height={96}
                  className="size-11 rounded-full object-cover ring-2 ring-plum-soft"
                />
                <span>
                  <p className="text-[14px] font-bold text-navy">{s.name}</p>
                  <p className="text-[11.5px] text-ink-muted">{s.country}</p>
                </span>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
