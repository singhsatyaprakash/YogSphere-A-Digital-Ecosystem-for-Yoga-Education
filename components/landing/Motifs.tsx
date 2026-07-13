import type { SVGProps } from "react";

/**
 * Hand-drawn spiritual line-motifs for the landing page.
 * All inherit `currentColor` so tone is set via Tailwind `text-*`.
 * These replace the old emoji (🕉️ 🙏) and carry the calm/sacred voice.
 */

/** A simple lotus blossom — used as the brand mark and section accents. */
export function LotusMark({ strokeWidth = 1.4, ...props }: SVGProps<SVGSVGElement> & { strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 48 40"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {/* centre petal */}
      <path d="M24 6c-3.4 4.2-3.4 12.4 0 20 3.4-7.6 3.4-15.8 0-20Z" />
      {/* inner side petals */}
      <path d="M24 26c-4.4-3-7-8.2-7-14 4.2 1.4 6.8 5.2 7 14Z" />
      <path d="M24 26c4.4-3 7-8.2 7-14-4.2 1.4-6.8 5.2-7 14Z" />
      {/* outer side petals */}
      <path d="M24 27c-6.4-1-11.6-3.8-14.6-8.4 4.8-1 9.4.2 14.6 8.4Z" />
      <path d="M24 27c6.4-1 11.6-3.8 14.6-8.4-4.8-1-9.4.2-14.6 8.4Z" />
      {/* water line */}
      <path d="M8 30c3 2 6 3 8 3M40 30c-3 2-6 3-8 3" opacity="0.5" />
    </svg>
  );
}

/** The Om (ॐ) symbol as clean line-art. */
export function OmMark({ strokeWidth = 1.5, ...props }: SVGProps<SVGSVGElement> & { strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6 19c0-3 2.2-5.2 5-5.2 2.4 0 4.2 1.7 4.2 4.1 0 2.1-1.5 3.6-3.4 3.6-1.5 0-2.6-1-2.6-2.4" />
      <path d="M15.2 18.2c1.2-2.6 3.4-4.4 6-4.4 3 0 5 2.1 5 5.1 0 3-2.1 5.3-5.2 5.3-1.7 0-3-.7-3.9-1.8" />
      <path d="M9 12.5c1.8-1.7 4.3-2.1 6.2-1M20 8.4c.1 1.6-.9 2.9-2.4 3.2" />
      <circle cx="23.5" cy="9.2" r="1.1" fill="currentColor" stroke="none" />
      <path d="M22 5.6c1.9-.7 4 .1 5 1.8" opacity="0.7" />
    </svg>
  );
}

/** A small botanical sprig — quiet accent beside eyebrows/labels. */
export function LeafSprig({ strokeWidth = 1.3, ...props }: SVGProps<SVGSVGElement> & { strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 40 12"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M2 6h30" />
      <path d="M32 6c2 0 4-1 6-3-2.6-.3-4.6.6-6 3ZM32 6c2 0 4 1 6 3-2.6.3-4.6-.6-6-3Z" />
      <path d="M12 6c-.6-1.6-.4-3 .6-4.2M20 6c-.6-1.6-.4-3 .6-4.2M12 6c.6 1.6.4 3-.6 4.2M20 6c.6 1.6.4 3-.6 4.2" opacity="0.7" />
    </svg>
  );
}

/** Layered Himalayan mountain silhouette — section divider / hero backdrop. */
export function MountainDivider({ ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 1440 120" fill="none" preserveAspectRatio="none" aria-hidden="true" {...props}>
      <path
        d="M0 120 L0 78 L210 40 L360 74 L520 30 L680 70 L840 24 L1010 66 L1180 36 L1320 72 L1440 46 L1440 120 Z"
        fill="currentColor"
        opacity="0.55"
      />
      <path
        d="M0 120 L0 96 L180 66 L340 92 L520 58 L700 90 L900 60 L1080 92 L1260 66 L1440 90 L1440 120 Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** A concentric mandala ring — faint, large, decorative background accent. */
export function Mandala({ strokeWidth = 1, petals = 16, ...props }: SVGProps<SVGSVGElement> & { strokeWidth?: number; petals?: number }) {
  // Round coordinates so server and client serialize identical strings
  // (raw floats like 39.378221735089305 cause React hydration mismatches).
  const round = (n: number) => Math.round(n * 1000) / 1000;
  const petalNodes = Array.from({ length: petals }, (_, i) => {
    const angle = (i / petals) * Math.PI * 2;
    const x = round(100 + Math.cos(angle) * 70);
    const y = round(100 + Math.sin(angle) * 70);
    return <circle key={i} cx={x} cy={y} r="10" />;
  });
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      aria-hidden="true"
      {...props}
    >
      <circle cx="100" cy="100" r="86" />
      <circle cx="100" cy="100" r="70" opacity="0.7" />
      <circle cx="100" cy="100" r="40" opacity="0.7" />
      <circle cx="100" cy="100" r="22" />
      {petalNodes}
    </svg>
  );
}
