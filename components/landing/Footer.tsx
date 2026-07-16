import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { LotusMark } from "./Motifs";

function FacebookIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const PROGRAMS = [
  { label: "100-Hour YTTC", href: "/courses/100-hour-yttc" },
  { label: "200-Hour YTTC", href: "/courses/200-hour-yttc" },
  { label: "300-Hour YTTC", href: "/courses/300-hour-yttc" },
  { label: "Meditation & Pranayama", href: "/courses/meditation-pranayama" },
];

const PLATFORM = [
  { label: "All Courses", href: "/courses" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Student Login", href: "/login" },
];

export function Footer() {
  return (
    <footer className="bg-navy pb-[26px] pt-14 text-[#8f97ae]">
      <div className="mx-auto max-w-[1180px] px-5 md:px-8">
        <div className="grid gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="mb-3 flex items-center gap-2.5 font-serif text-[22px] font-semibold text-white">
              <LotusMark className="h-7 w-8 text-gold" />
              Hari Om <span className="text-plum-soft">Online</span>
            </p>
            <p className="mb-5 max-w-[300px] text-[13px] leading-relaxed">
              The online school of Hari Om Yoga Vidya School, Tapovan,
              Rishikesh. Authentic yoga teacher training — anywhere in the
              world.
            </p>
            <div className="flex gap-3">
              {[
                {
                  icon: <FacebookIcon />,
                  label: "Facebook",
                  href: "https://www.facebook.com/hariomyogavidyaschool",
                },
                {
                  icon: <InstagramIcon />,
                  label: "Instagram",
                  href: "https://www.instagram.com/hariomyogavidya/",
                },
                {
                  icon: <XIcon />,
                  label: "X",
                  href: "https://x.com/hoyogaschool",
                },
                {
                  icon: <MessageCircle size={15} />,
                  label: "WhatsApp",
                  href: "https://wa.me/919286477047",
                },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-plum"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-3.5 text-[13px] font-bold uppercase tracking-wide text-white">
              Programs
            </p>
            <ul className="space-y-2.5 text-[13px]">
              {PROGRAMS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="transition-colors hover:text-plum">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3.5 text-[13px] font-bold uppercase tracking-wide text-white">
              Platform
            </p>
            <ul className="space-y-2.5 text-[13px]">
              {PLATFORM.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="transition-colors hover:text-plum">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3.5 text-[13px] font-bold uppercase tracking-wide text-white">
              Contact
            </p>
            <ul className="space-y-2.5 text-[13px]">
              <li>WhatsApp: +91 92864 77047</li>
              <li>info@hariomyogavidyaschool.com</li>
              <li>Tapovan, Rishikesh, India</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-[12px] sm:flex-row">
          <p>© 2026 Hari Om Yoga Vidya School. All rights reserved.</p>
          <p>Yoga Alliance Registered School · RYS 200</p>
        </div>
      </div>
      {/* Clearance so the fixed mobile bottom bar never covers the copyright row */}
      <div className="h-16 lg:hidden" aria-hidden />
    </footer>
  );
}
