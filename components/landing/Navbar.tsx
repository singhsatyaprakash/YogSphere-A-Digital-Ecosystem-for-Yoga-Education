"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  MessageCircle,
  ArrowRight,
  Home,
  GraduationCap,
  Info,
  Mail,
  LayoutGrid,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthModal } from "./AuthModalProvider";
import { MobileTabBar, type TabItem } from "@/components/ui/MobileTabBar";
import { LotusMark } from "./Motifs";

type NavLink = {
  href: string;
  label: string;
  submenu?: { href: string; label: string }[];
};

const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  {
    href: "/courses",
    label: "Courses",
    submenu: [
      { href: "/courses/100-hour-yttc", label: "100-hour (Part 1)" },
      { href: "/courses/200-hour-yttc", label: "200-Hour YTTC" },
      {
        href: "/courses/100-hour-teacher-training-part-2",
        label: "100-hour (Part 2)",
      },
      { href: "/courses", label: "All Courses" },
    ],
  },
  { href: "/about", label: "About" },
  { href: "/#instructors", label: "Instructors" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const { openAuth } = useAuthModal();
  const { data: session } = useSession();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dashboardHref = session?.user?.role === "admin" ? "/admin" : "/app";

  const mobileTabs: TabItem[] = [
    {
      key: "home",
      label: "Home",
      icon: <Home />,
      href: "/",
      active: pathname === "/",
    },
    {
      key: "courses",
      label: "Courses",
      icon: <GraduationCap />,
      href: "/courses",
      active: pathname === "/courses" || pathname.startsWith("/courses/"),
    },
    {
      key: "about",
      label: "About",
      icon: <Info />,
      href: "/about",
      active: pathname === "/about",
    },
    {
      key: "contact",
      label: "Contact",
      icon: <Mail />,
      href: "/contact",
      active: pathname === "/contact",
    },
    session?.user
      ? {
          key: "dashboard",
          label: "Dashboard",
          icon: <LayoutGrid />,
          href: dashboardHref,
          accent: true,
        }
      : {
          key: "enroll",
          label: "Enroll",
          icon: <Sparkles />,
          onClick: () => openAuth("signup"),
          accent: true,
        },
  ];

  return (
    <>
      <header className="sticky top-0 z-50">
        {/* Utility bar */}
        <div className="hidden bg-linear-to-r from-plum-dark via-plum to-plum-dark text-white md:block">
          <div className="mx-auto flex max-w-[1180px] items-center justify-between px-8 py-2 text-[12px]">
            <span className="inline-flex items-center gap-2 text-white/90">
              <LotusMark
                className="h-3.5 w-4 text-gold-soft"
                strokeWidth={1.6}
              />
              Yoga Alliance Registered School · RYS 200
            </span>
            <a
              href="https://wa.me/919286477047"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-medium text-white/90 transition-colors hover:text-gold-soft"
            >
              <MessageCircle size={13} /> +91 99999 88777
            </a>
          </div>
        </div>

        {/* Main bar */}
        <div
          className={cn(
            "border-b transition-all duration-300",
            scrolled
              ? "border-sand/70 bg-cream/90 shadow-[0_6px_24px_-16px_rgba(26,43,74,0.45)] backdrop-blur-[12px]"
              : "border-transparent bg-linen/70 backdrop-blur-[6px]",
          )}
        >
          <div className="mx-auto flex max-w-[1180px] items-center justify-between px-5 py-3.5 md:px-8">
            {/* logo */}
            <Link
              href="/"
              className="flex items-center"
              aria-label="YogSphere - Online Yoga Classes — home"
            >
              <Image
                src="/images/site-assets/final-logo3.png"
                alt=" YogSphere — Online Yoga Classes"
                width={1600}
                height={519}
                priority
                className="h-11 w-auto md:h-12"
              />
            </Link>

            {/* Navbar Option */}
            <nav className="hidden items-center gap-8 lg:flex">
              {NAV_LINKS.map((l) =>
                l.submenu ? (
                  <div key={l.href} className="group/menu relative">
                    <Link
                      href={l.href}
                      className="relative inline-flex items-center gap-1 py-1 text-[14px] font-medium text-ink-soft transition-colors after:absolute after:-bottom-0.5 after:left-0 after:h-[1.5px] after:w-0 after:rounded-full after:bg-gold after:transition-all after:duration-300 hover:text-plum-dark hover:after:w-full"
                    >
                      {l.label}
                      <ChevronDown
                        size={14}
                        className="transition-transform duration-300 group-hover/menu:rotate-180"
                      />
                    </Link>
                    {/* pt-2 keeps a hover-bridge between the trigger and the panel */}
                    <div className="invisible absolute left-1/2 top-full z-50 w-56 -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 group-hover/menu:visible group-hover/menu:opacity-100 group-focus-within/menu:visible group-focus-within/menu:opacity-100">
                      <div className="overflow-hidden rounded-xl border border-sand/70 bg-cream/95 p-2 shadow-[0_20px_44px_-24px_rgba(26,43,74,0.55)] backdrop-blur-[12px]">
                        {l.submenu.map((s) => (
                          <Link
                            key={s.href}
                            href={s.href}
                            className="block rounded-lg px-4 py-2.5 text-[13.5px] font-medium text-ink-soft transition-colors hover:bg-plum/10 hover:text-plum-dark"
                          >
                            {s.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="relative py-1 text-[14px] font-medium text-ink-soft transition-colors after:absolute after:-bottom-0.5 after:left-0 after:h-[1.5px] after:w-0 after:rounded-full after:bg-gold after:transition-all after:duration-300 hover:text-plum-dark hover:after:w-full"
                  >
                    {l.label}
                  </Link>
                ),
              )}
            </nav>

            <div className="hidden items-center gap-2.5 lg:flex">
              {session?.user ? (
                //if user is logged in...
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-[13.5px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-plum"
                >
                  Go to Dashboard <ArrowRight size={15} />
                </Link>
              ) :
                (
                  // if user not logged in...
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
          </div>
        </div>
      </header>

      <MobileTabBar tabs={mobileTabs} />
    </>
  );
}
