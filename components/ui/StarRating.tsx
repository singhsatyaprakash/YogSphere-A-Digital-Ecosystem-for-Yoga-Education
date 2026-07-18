"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Star rating — interactive input when `onChange` is given, otherwise a
 * read-only display. Read-only mode supports half-ish rounding for averages
 * (rounds to the nearest whole star) and an optional review count.
 */
export function StarRating({
  value,
  onChange,
  size = 18,
  count,
  className,
}: {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  count?: number;
  className?: string;
}) {
  const [hover, setHover] = useState(0);
  const interactive = typeof onChange === "function";
  const shown = interactive && hover ? hover : value;

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => {
          const filled = n <= Math.round(shown);
          const star = (
            <Star
              size={size}
              className={cn(
                "transition-colors",
                filled ? "fill-gold text-gold" : "fill-none text-sand"
              )}
              strokeWidth={filled ? 0 : 1.5}
            />
          );
          if (!interactive) return <span key={n}>{star}</span>;
          return (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              className="cursor-pointer p-0.5 transition-transform hover:scale-110"
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              onClick={() => onChange?.(n)}
            >
              {star}
            </button>
          );
        })}
      </span>
      {typeof count === "number" && (
        <span className="text-[12.5px] text-ink-muted">
          {value.toFixed(1)} ({count})
        </span>
      )}
    </span>
  );
}
