import Image from "next/image";
import { SectionHead } from "./SectionHead";
import { Reveal } from "./Reveal";

const IG_URL = "https://www.instagram.com/hariomyogavidya/";

function InstagramGlyph() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

// Static grid reusing existing lifestyle photos. Swap for a live Instagram
// embed (e.g. Elfsight/SnapWidget) once API access is set up.
const TILES = [
  { src: "/images/pose.jpg", alt: "Yoga asana practice" },
  { src: "/images/meditation.jpg", alt: "Seated meditation" },
  { src: "/images/breath.jpg", alt: "Pranayama breathing practice" },
  { src: "/images/nature.jpg", alt: "Himalayan nature" },
  { src: "/images/hero.jpg", alt: "Yoga at sunrise in Rishikesh" },
  { src: "/images/cta.jpg", alt: "Outdoor yoga at golden hour" },
];

export function InstagramFeed() {
  return (
    <section className="scroll-mt-16 bg-linen py-24">
      <div className="mx-auto max-w-[1180px] px-5 md:px-8">
        <SectionHead eyebrow="@hariomyogavidya" title="Follow the Journey" />
        <Reveal className="grid grid-cols-3 gap-2.5 sm:gap-3 md:grid-cols-6">
          {TILES.map((t) => (
            <a
              key={t.src}
              href={IG_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View on Instagram"
              className="group relative block aspect-square overflow-hidden rounded-[14px]"
            >
              <Image
                src={t.src}
                alt={t.alt}
                width={300}
                height={300}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-plum/0 text-white/0 transition-all duration-300 group-hover:bg-plum/45 group-hover:text-white">
                <InstagramGlyph />
              </div>
            </a>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
