"use client";

import { cn } from "@/lib/utils";

export function Toggle({
  on,
  onChange,
  label,
  className,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn(
        "relative h-[22px] w-10 cursor-pointer rounded-full transition-colors",
        on ? "bg-wa-green" : "bg-sand",
        className
      )}
    >
      <span
        className={cn(
          "absolute top-[3px] size-4 rounded-full bg-white shadow transition-all",
          on ? "left-[21px]" : "left-[3px]"
        )}
      />
    </button>
  );
}
