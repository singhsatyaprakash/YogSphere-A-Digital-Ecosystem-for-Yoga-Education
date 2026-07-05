import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function formatINR(amount: number) {
  return "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount);
}

export function formatUSD(amount: number) {
  return "$" + new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDuration(totalSec: number) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.round((totalSec % 3600) / 60);
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** Gradient presets from the mockups, keyed for course thumbnails. */
export const THUMB_GRADIENTS: Record<string, string> = {
  navy: "linear-gradient(135deg,#1a2b4a,#2f4776)",
  saffron: "linear-gradient(135deg,#e8861a,#f3a94f)",
  purple: "linear-gradient(135deg,#7b3fc4,#a878e0)",
  blue: "linear-gradient(135deg,#1e6fb8,#57a4dd)",
  terracotta: "linear-gradient(135deg,#c15a2f,#e0885c)",
};

export function thumbGradient(key?: string | null) {
  return THUMB_GRADIENTS[key ?? "navy"] ?? THUMB_GRADIENTS.navy;
}
