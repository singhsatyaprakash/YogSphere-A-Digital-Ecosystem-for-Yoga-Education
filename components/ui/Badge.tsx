import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

type Tone = "green" | "saffron" | "purple" | "blue" | "terracotta" | "gray";

const tones: Record<Tone, string> = {
  green: "bg-[#e5f3ea] text-[#1f8b4c]",
  saffron: "bg-saffron-soft text-saffron-dark",
  purple: "bg-[#eee3fb] text-[#7b3fc4]",
  blue: "bg-[#e3f0fb] text-[#1e6fb8]",
  terracotta: "bg-[#fbe9e3] text-[#c15a2f]",
  gray: "bg-navy-soft text-ink-soft",
};

/** Course category → badge tone (mirrors mockup badge colors). */
export const CATEGORY_TONE: Record<string, Tone> = {
  yttc: "saffron",
  meditation: "blue",
  ayurveda: "terracotta",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ className, tone = "gray", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[20px] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

type PillTone = "green" | "amber" | "red" | "blue" | "gray";

const pillTones: Record<PillTone, string> = {
  green: "bg-wa-green-soft text-[#1f8b4c] before:bg-[#25d366]",
  amber: "bg-[#fdf1dd] text-[#b07a1e] before:bg-[#eaa73d]",
  red: "bg-[#fbe7e6] text-[#b0413e] before:bg-[#d9534f]",
  blue: "bg-[#e3f0fb] text-[#1e6fb8] before:bg-[#1e6fb8]",
  gray: "bg-navy-soft text-ink-muted before:bg-ink-muted",
};

export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: PillTone;
}

/** Status pill with a leading colored dot (admin tables). */
export function Pill({ className, tone = "gray", ...props }: PillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[20px] px-2.5 py-1 text-[11px] font-bold before:size-1.5 before:rounded-full before:content-['']",
        pillTones[tone],
        className
      )}
      {...props}
    />
  );
}
