import { ArrowRight } from "lucide-react";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";

const ROWS: { label: string; online: string; residential: string }[] = [
  {
    label: "Format",
    online: "Self-paced recorded video, lifetime access",
    residential: "27-day immersive, in-person",
  },
  {
    label: "Location",
    online: "Anywhere in the world",
    residential: "Tapovan, Rishikesh, India",
  },
  {
    label: "Starting price",
    online: "$299 (100-Hour)",
    residential: "Visit hariomyogavidyaschool.com",
  },
  {
    label: "Certification",
    online: "Yoga Alliance recognised (RYS 200/300)",
    residential: "Yoga Alliance recognised (RYS 200/300)",
  },
  {
    label: "Best for",
    online: "Working professionals, flexible schedules",
    residential: "Those who can travel for a full immersion",
  },
];

export function CompareFormats() {
  return (
    <section id="compare" className="mx-auto max-w-[1180px] scroll-mt-16 px-5 py-24 md:px-8">
      <SectionHead
        eyebrow="Which Format Is Right for You"
        title="Online vs. In-Person, Side by Side"
        subtitle="Same teachers, same Yoga Alliance certification — choose the format that fits your life."
      />

      <Reveal className="overflow-x-auto rounded-[22px] border border-sand shadow-card">
        <table className="w-full min-w-[560px] border-collapse bg-white text-left">
          <thead>
            <tr className="bg-navy text-white">
              <th className="px-5 py-4 font-serif text-[14px] font-medium">Feature</th>
              <th className="px-5 py-4 font-serif text-[14px] font-medium">
                Online — YogSphere Online
              </th>
              <th className="px-5 py-4 font-serif text-[14px] font-medium">
                Residential — Rishikesh
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label} className="border-b border-sand last:border-b-0">
                <td className="px-5 py-3.5 text-[13.5px] font-semibold text-navy">
                  {r.label}
                </td>
                <td className="px-5 py-3.5 text-[13.5px] text-ink-soft">
                  {r.online}
                </td>
                <td className="px-5 py-3.5 text-[13.5px] text-ink-soft">
                  {r.residential}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>

      <div className="mt-7 text-center">
        <a
          href="https://hariomyogavidyaschool.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-navy/20 px-7 py-3 text-[14px] font-semibold text-navy transition-all hover:-translate-y-0.5 hover:border-plum hover:text-plum-dark"
        >
          Explore Our Residential Courses in Rishikesh <ArrowRight size={15} />
        </a>
      </div>
    </section>
  );
}
