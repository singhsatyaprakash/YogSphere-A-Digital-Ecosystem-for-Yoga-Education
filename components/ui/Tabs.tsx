"use client";

import { cn } from "@/lib/utils";

export function Tabs<T extends string>({
  tabs,
  active,
  onChange,
  className,
}: {
  tabs: { value: T; label: string }[];
  active: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-[10px] bg-navy-soft p-1",
        className
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={cn(
            "cursor-pointer rounded-[8px] px-3.5 py-1.5 text-[12.5px] font-semibold transition-all",
            active === tab.value
              ? "bg-white text-navy shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
              : "text-ink-muted hover:text-navy"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
