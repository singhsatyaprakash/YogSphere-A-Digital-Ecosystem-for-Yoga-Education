"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LogOut, Menu, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { MobileTabBar, type TabItem } from "@/components/ui/MobileTabBar";
import { ToastProvider } from "@/components/ui/Toast";

export interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  /** Also mark active for deeper paths (e.g. /app/courses/[slug]) */
  matchPrefix?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

function isActive(pathname: string, item: NavItem) {
  return item.matchPrefix
    ? pathname === item.href || pathname.startsWith(item.href + "/")
    : pathname === item.href;
}

export function Shell({
  navGroups,
  brandSubtitle,
  userName,
  userAvatarUrl,
  bottomSlot,
  mobileNav = "drawer",
  children,
}: {
  navGroups: NavGroup[];
  brandSubtitle: string;
  userName: string;
  userAvatarUrl?: string;
  bottomSlot?: ReactNode;
  /**
   * Mobile navigation style. "drawer" (default) keeps the hamburger + slide-in
   * drawer. "bottombar" replaces it with a sticky app-style bottom tab bar and
   * moves overflow items + Log Out into an account menu on the avatar.
   */
  mobileNav?: "drawer" | "bottombar";
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeItem = navGroups
    .flatMap((g) => g.items)
    .filter((item) => isActive(pathname, item))
    .sort((a, b) => b.href.length - a.href.length)[0];

  // Close the account menu when clicking outside it.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  // Bottom bar carries the first 4 destinations; the rest (e.g. Settings) plus
  // Log Out live in the avatar account menu.
  const flatItems = navGroups.flatMap((g) => g.items);
  const barItems = flatItems.slice(0, 4);
  const overflowItems = flatItems.slice(4);
  const bottomTabs: TabItem[] = barItems.map((item) => ({
    key: item.href,
    label: item.label,
    icon: item.icon,
    href: item.href,
    active: activeItem?.href === item.href,
  }));

  const sidebar = (
    <div className="flex h-full flex-col overflow-y-auto bg-navy px-[18px] py-[26px]">
      <Link href="/" className="mb-8 block px-2">
        <span className="text-[19px] font-bold text-white">
          YogSphere <span className="text-plum">Online</span>
        </span>
        <span className="mt-0.5 block text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/45">
          {brandSubtitle}
        </span>
      </Link>

      <nav data-tour="nav" className="flex flex-1 flex-col gap-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/35">
              {group.label}
            </p>
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = activeItem?.href === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                      active
                        ? "bg-plum text-white"
                        : "text-white/70 hover:bg-white/8 hover:text-white"
                    )}
                  >
                    <span className="shrink-0 [&>svg]:size-[18px]">
                      {item.icon}
                    </span>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-6 flex flex-col gap-2">
        {bottomSlot}
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium text-[#e9a5a5] transition-colors hover:bg-white/8"
        >
          <LogOut size={18} />
          Log Out
        </button>
      </div>
    </div>
  );

  return (
    <ToastProvider>
      <div className="flex min-h-screen w-full">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-[248px] lg:block">
          {sidebar}
        </aside>

        {/* Mobile drawer (drawer mode only) */}
        {mobileNav === "drawer" && drawerOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setDrawerOpen(false)}
            />
            <aside className="absolute inset-y-0 left-0 w-[270px] shadow-card-lg">
              {sidebar}
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col lg:ml-[248px]">
          {/* Topbar */}
          <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between gap-4 border-b border-sand bg-white px-4 md:px-9">
            <div className="flex items-center gap-3">
              {mobileNav === "drawer" && (
                <button
                  type="button"
                  className="flex size-10 cursor-pointer items-center justify-center rounded-[10px] text-navy lg:hidden"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open menu"
                >
                  <Menu size={22} />
                </button>
              )}
              <h1 className="text-[17px] font-bold text-navy">
                {activeItem?.label ?? ""}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label="Go to home page"
                className="relative flex size-[38px] items-center justify-center rounded-full bg-navy-soft text-navy transition-colors hover:bg-navy hover:text-white"
              >
                <Home size={17} />
              </Link>
              {mobileNav === "bottombar" ? (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    data-tour="account"
                    onClick={() => setMenuOpen((o) => !o)}
                    className="flex cursor-pointer rounded-full"
                    aria-label="Account menu"
                    aria-expanded={menuOpen}
                  >
                    <Avatar name={userName} src={userAvatarUrl} tone="plum" />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-[14px] border border-sand bg-white p-1.5 shadow-card-lg">
                      <p className="truncate px-3 py-2 text-[13px] font-semibold text-navy">
                        {userName}
                      </p>
                      {overflowItems.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium text-navy/80 transition-colors hover:bg-navy-soft"
                        >
                          <span className="shrink-0 [&>svg]:size-[18px]">
                            {item.icon}
                          </span>
                          {item.label}
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium text-[#c05656] transition-colors hover:bg-navy-soft"
                      >
                        <LogOut size={18} />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Avatar name={userName} src={userAvatarUrl} tone="plum" />
              )}
            </div>
          </header>

          <main
            className={cn(
              "flex-1 px-4 pt-7 md:px-9",
              mobileNav === "bottombar" ? "pb-24 lg:pb-16" : "pb-16"
            )}
          >
            {children}
          </main>
        </div>
      </div>

      {mobileNav === "bottombar" && <MobileTabBar tabs={bottomTabs} />}
    </ToastProvider>
  );
}
