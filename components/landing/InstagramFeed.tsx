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
// Descriptions match lib/landing-images.ts for the files shared with it —
// pose, meditation, breath, nature and cta all appear in both, and one photo
// described two ways is how a site ends up announcing the same picture
// differently on two sections of the same page.
const TILES = [
  { src: "/images/pose.jpg", alt: "Student holding a standing yoga asana" },
  { src: "/images/meditation.jpg", alt: "Student seated cross-legged in meditation" },
  { src: "/images/breath.jpg", alt: "Student practising seated pranayama breathing" },
  { src: "/images/nature.jpg", alt: "Misty Himalayan foothills above Rishikesh" },
  { src: "/images/hero.jpg", alt: "Group yoga practice at sunrise on the banks of the Ganges in Rishikesh" },
  {
    src: "/images/cta.jpg",
    alt: "Yoga practice outdoors at golden hour, silhouetted against a low sun",
  },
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
