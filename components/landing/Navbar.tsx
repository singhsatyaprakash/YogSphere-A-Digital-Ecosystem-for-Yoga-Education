"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuthModal } from "./AuthModalProvider";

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

  return (
    <header className="sticky top-0 z-50 border-b border-sand bg-cream/90 backdrop-blur-[10px]">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between px-5 py-4 md:px-8">
        <Link href="/" className="text-[21px] font-bold text-navy">
          Hari Om <span className="text-saffron">Online</span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[13.5px] font-semibold text-ink-soft transition-colors hover:text-saffron-dark"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {session?.user ? (
            <Link href={session.user.role === "admin" ? "/admin" : "/app"}>
              <Button variant="navy">Go to Dashboard</Button>
            </Link>
          ) : (
            <>
              <Button variant="ghost" onClick={() => openAuth("login")}>
                Log In
              </Button>
              <Button onClick={() => openAuth("signup")}>Enroll Now</Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="flex size-10 cursor-pointer items-center justify-center rounded-[10px] text-navy lg:hidden"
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
                className="rounded-[9px] px-3 py-2.5 text-[14px] font-semibold text-ink-soft hover:bg-navy-soft"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex gap-3">
            {session?.user ? (
              <Link
                href={session.user.role === "admin" ? "/admin" : "/app"}
                className="flex-1"
              >
                <Button variant="navy" className="w-full">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Button
                  variant="ghost"
                  className="flex-1"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuth("login");
                  }}
                >
                  Log In
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuth("signup");
                  }}
                >
                  Enroll Now
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
