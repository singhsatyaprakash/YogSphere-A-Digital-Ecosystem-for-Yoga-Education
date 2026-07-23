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

export function formatUSD(amount: number) {
  return "$" + new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
}

/** Whole rupees — Razorpay amounts are always rounded to ₹1. */
export function formatINR(amount: number) {
  return "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount);
}

/**
 * Razorpay charges INR in integer paise. Rounding the conversion to whole
 * rupees keeps the amount shown to the buyer and the amount charged identical.
 * Lives here rather than lib/pricing.ts so the admin settings form and the
 * checkout buy box (both client components) can preview conversions.
 */
export function usdToInr(amountUSD: number, rate: number) {
  return Math.round(amountUSD * rate);
}

export function inrToPaise(inr: number) {
  return Math.round(inr * 100);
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

/** Clock-style time for the video scrubber: "1:05" or "1:23:45". */
export function formatTime(totalSec: number) {
  if (!Number.isFinite(totalSec) || totalSec < 0) totalSec = 0;
  const s = Math.floor(totalSec % 60);
  const m = Math.floor((totalSec / 60) % 60);
  const h = Math.floor(totalSec / 3600);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** Gradient presets from the mockups, keyed for course thumbnails. */
export const THUMB_GRADIENTS: Record<string, string> = {
  navy: "linear-gradient(135deg,#1a2b4a,#2f4776)",
  plum: "linear-gradient(135deg,#734875,#9a6b9c)",
  gold: "linear-gradient(135deg,#c89b3c,#dcb968)",
  blue: "linear-gradient(135deg,#1e6fb8,#57a4dd)",
  terracotta: "linear-gradient(135deg,#c15a2f,#e0885c)",
};

export function thumbGradient(key?: string | null) {
  return THUMB_GRADIENTS[key ?? "navy"] ?? THUMB_GRADIENTS.navy;
}
