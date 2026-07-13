import Image from "next/image";
import { SectionHead } from "./SectionHead";
import { INSTRUCTOR_IMAGES } from "@/lib/landing-images";
import { Reveal } from "./Reveal";

type Instructor = {
  name: string;
  role: string;
  photo: string;
  text: string;
  badge?: string;
};

const INSTRUCTORS: Instructor[] = [
  {
    name: "Yogi Pramod Sahoo",
    role: "Director",
    photo: "teacher-1",
    text: "Pramod Ji, a seasoned yogi with over 7 years of dedicated practice in an ashram. He has taught yoga in various countries and is passionate about sharing the transformative power of yoga with his students. With a strong foundation in traditional yoga practices, he offers a holistic approach to yoga, combining ancient wisdom with modern techniques.",
  },
  {
    name: "Yogi Kushagra",
    role: "Kundalini",
    badge: "Head Teacher",
    photo: "teacher-2",
    text: "Kushagra Ji, a seasoned yogi with over 6 years of experience, holds a Bachelor's and Master's degree in Yogic Science & DNYS. He is well-versed in Hatha Yoga, Kundalini, Pranayama, and Yog Therapy, drawing from both traditional and modern yogic practices.",
  },
  {
    name: "Yogi Lakhi Ram",
    role: "Meditation, Pranayama",
    photo: "teacher-3",
    text: "Lakhi Ram, hailing from a Himalayan village, has been practicing yoga since childhood. He learned from sages and has a deep understanding of Shatkarma, Asana, Pranayama, and Meditation. He is passionate about sharing his knowledge and experience with others.",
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
                  {p.badge && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#f6dccb] px-3 py-1 text-[11px] font-semibold text-[#b06740] shadow-sm">
                      {p.badge}
                    </span>
                  )}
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
