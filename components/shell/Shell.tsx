"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState, type ReactNode } from "react";
import { LogOut, Menu, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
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
  bottomSlot,
  children,
}: {
  navGroups: NavGroup[];
  brandSubtitle: string;
  userName: string;
  bottomSlot?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeItem = navGroups
    .flatMap((g) => g.items)
    .filter((item) => isActive(pathname, item))
    .sort((a, b) => b.href.length - a.href.length)[0];

  const sidebar = (
    <div className="flex h-full flex-col overflow-y-auto bg-navy px-[18px] py-[26px]">
      <Link href="/" className="mb-8 block px-2">
        <span className="text-[19px] font-bold text-white">
          Hari Om <span className="text-saffron">Online</span>
        </span>
        <span className="mt-0.5 block text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/45">
          {brandSubtitle}
        </span>
      </Link>

      <nav className="flex flex-1 flex-col gap-5">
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
                        ? "bg-saffron text-white"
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

        {/* Mobile drawer */}
        {drawerOpen && (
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
              <button
                type="button"
                className="flex size-10 cursor-pointer items-center justify-center rounded-[10px] text-navy lg:hidden"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>
              <h1 className="text-[17px] font-bold text-navy">
                {activeItem?.label ?? ""}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="relative flex size-[38px] items-center justify-center rounded-full bg-navy-soft text-navy">
                <Bell size={17} />
              </span>
              <Avatar name={userName} tone="saffron" />
            </div>
          </header>

          <main className="flex-1 px-4 pb-16 pt-7 md:px-9">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
