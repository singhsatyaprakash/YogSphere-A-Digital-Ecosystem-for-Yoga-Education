"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  key: string;
  label: string;
  icon: ReactNode;
  /** Link tab — navigates to this route. */
  href?: string;
  /** Action tab — runs on tap (e.g. open the auth modal). */
  onClick?: () => void;
  active?: boolean;
  /** Emphasised call-to-action styling (e.g. the "Enroll" tab). */
  accent?: boolean;
}

/**
 * Sticky, app-style bottom navigation bar shown only on mobile (`< lg`).
 * Generic: each tab is either a link (`href`) or an action (`onClick`).
 * Used by the public site (Navbar) and the student portal (Shell).
 */
export function MobileTabBar({ tabs }: { tabs: TabItem[] }) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 flex items-stretch border-t border-sand bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      {tabs.map((tab) => {
        const inner = (
          <>
            <span
              className={cn(
                "flex items-center justify-center [&>svg]:size-[22px]",
                tab.accent &&
                  "rounded-full bg-linear-to-br from-plum to-plum-dark px-3 py-1 text-white shadow-[0_8px_18px_-8px_rgba(115,72,117,0.75)]"
              )}
            >
              {tab.icon}
            </span>
            <span className="truncate leading-none">{tab.label}</span>
          </>
        );

        const className = cn(
          "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[10.5px] font-medium transition-colors",
          tab.accent
            ? "text-plum-dark"
            : tab.active
              ? "text-plum"
              : "text-navy/55 hover:text-navy"
        );

        if (tab.href) {
          return (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className={className}
            >
              {inner}
            </Link>
          );
        }

        return (
          <button
            key={tab.key}
            type="button"
            onClick={tab.onClick}
            className={cn(className, "cursor-pointer")}
          >
            {inner}
          </button>
        );
      })}
    </nav>
  );
}
