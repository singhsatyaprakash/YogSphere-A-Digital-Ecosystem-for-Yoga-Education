"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Menu, X, MessageCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthModal } from "./AuthModalProvider";
import { LotusMark } from "./Motifs";

const NAV_LINKS = [
  { href: "#courses", label: "Courses" },
  { href: "#how", label: "How It Works" },
  { href: "#instructors", label: "Instructors" },
  { href: "#stories", label: "Stories" },
];

export function Navbar() {
  const { openAuth } = useAuthModal();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dashboardHref = session?.user?.role === "admin" ? "/admin" : "/app";

  return (
    <header className="sticky top-0 z-50">
      {/* Utility bar */}
      <div className="hidden bg-linear-to-r from-plum-dark via-plum to-plum-dark text-white md:block">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-8 py-2 text-[12px]">
          <span className="inline-flex items-center gap-2 text-white/90">
            <LotusMark className="h-3.5 w-4 text-gold-soft" strokeWidth={1.6} />
            Yoga Alliance Registered School · RYS 200
          </span>
          <a
            href="https://wa.me/919286477047"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-medium text-white/90 transition-colors hover:text-gold-soft"
          >
            <MessageCircle size={13} /> +91 92864 77047
          </a>
        </div>
      </div>

      {/* Main bar */}
      <div
        className={cn(
          "border-b transition-all duration-300",
          scrolled
            ? "border-sand/70 bg-cream/90 shadow-[0_6px_24px_-16px_rgba(26,43,74,0.45)] backdrop-blur-[12px]"
            : "border-transparent bg-linen/70 backdrop-blur-[6px]"
        )}
      >
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-5 py-3.5 md:px-8">
          <Link href="/" className="group flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-linear-to-br from-plum to-plum-dark text-white shadow-[0_8px_18px_-8px_rgba(115,72,117,0.7)] ring-1 ring-white/40 transition-transform duration-300 group-hover:scale-105">
              <LotusMark className="h-6 w-7" />
            </span>
            <span className="leading-none">
              <span className="block font-serif text-[23px] font-semibold tracking-tight text-navy">
                Hari Om <span className="text-plum">Online</span>
              </span>
              <span className="mt-1 block text-[9.5px] font-medium uppercase tracking-[0.25em] text-gold-dark">
                Yoga Vidya School · Rishikesh
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="relative py-1 text-[14px] font-medium text-ink-soft transition-colors after:absolute after:-bottom-0.5 after:left-0 after:h-[1.5px] after:w-0 after:rounded-full after:bg-gold after:transition-all after:duration-300 hover:text-plum-dark hover:after:w-full"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {session?.user ? (
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-[13.5px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-plum"
              >
                Go to Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuth("login")}
                  className="cursor-pointer rounded-full px-5 py-2.5 text-[13.5px] font-semibold text-navy transition-colors hover:text-plum-dark"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => openAuth("signup")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-linear-to-br from-plum to-plum-dark px-6 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(115,72,117,0.75)] transition-all hover:-translate-y-0.5"
                >
                  Enroll Now <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            className="flex size-10 cursor-pointer items-center justify-center rounded-full text-navy transition-colors hover:bg-plum-soft lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-sand bg-cream px-5 pb-5 pt-3 lg:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-ink-soft transition-colors hover:bg-plum-soft hover:text-plum-dark"
                >
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 flex gap-3">
              {session?.user ? (
                <Link
                  href={dashboardHref}
                  className="flex-1 rounded-full bg-navy px-5 py-3 text-center text-[14px] font-semibold text-white"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    className="flex-1 rounded-full border border-sand px-5 py-3 text-[14px] font-semibold text-navy"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuth("login");
                    }}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    className="flex-1 rounded-full bg-linear-to-br from-plum to-plum-dark px-5 py-3 text-[14px] font-semibold text-white"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuth("signup");
                    }}
                  >
                    Enroll Now
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
