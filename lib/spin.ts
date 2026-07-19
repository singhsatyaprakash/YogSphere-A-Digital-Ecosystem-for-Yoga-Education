import "server-only";
import { randomInt } from "node:crypto";
import { Coupon } from "@/models/Coupon";

/**
 * Spin-to-Win server logic. The outcome and coupon are decided here (never on
 * the client) so the wheel can't be gamed. Odds are weighted so a small
 * discount is common and a large one is rare.
 */

/** Wheel segments, in display order (also used client-side for the visual). */
export const SPIN_SEGMENTS = [5, 10, 15, 20, 25] as const;

/** Weight per percent — higher = more likely. Sum is 100 so these read as %. */
const SPIN_WEIGHTS: Record<number, number> = {
  5: 50, // very common
  10: 28,
  15: 14,
  20: 6,
  25: 2, // very rare
};

/** Days a won coupon stays valid. */
export const SPIN_COUPON_TTL_DAYS = 7;

/** Weighted random pick of a discount percent using a crypto RNG. */
export function pickSpinPercent(): number {
  const total = Object.values(SPIN_WEIGHTS).reduce((a, b) => a + b, 0);
  let r = randomInt(0, total); // 0 .. total-1
  for (const pct of SPIN_SEGMENTS) {
    const w = SPIN_WEIGHTS[pct];
    if (r < w) return pct;
    r -= w;
  }
  return SPIN_SEGMENTS[0];
}

/** Random uppercase alphanumeric string of length `n` (no ambiguous chars). */
function randomCode(n: number): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no O/0/I/1
  let out = "";
  for (let i = 0; i < n; i++) out += alphabet[randomInt(0, alphabet.length)];
  return out;
}

/**
 * Create a single-use percentage coupon for a spin win and return its code.
 * Mirrors the admin-created coupon shape so checkout's applyCoupon honors it:
 * percent off, valid on all courses (courseIds: []), one redemption, 7-day TTL.
 * Retries on the rare duplicate-code collision.
 */
export async function createSpinCoupon(percent: number): Promise<string> {
  const expiresAt = new Date(
    Date.now() + SPIN_COUPON_TTL_DAYS * 24 * 60 * 60 * 1000
  );

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = `SPIN-${randomCode(6)}`;
    try {
      await Coupon.create({
        code,
        discountType: "percent",
        discountValue: percent,
        courseIds: [],
        maxRedemptions: 1,
        isActive: true,
        expiresAt,
      });
      return code;
    } catch (err: unknown) {
      // Duplicate code (unique index) — try a fresh code. Rethrow anything else.
      if (
        typeof err === "object" &&
        err !== null &&
        (err as { code?: number }).code === 11000
      ) {
        continue;
      }
      throw err;
    }
  }
  throw new Error("Could not generate a unique coupon code");
}
