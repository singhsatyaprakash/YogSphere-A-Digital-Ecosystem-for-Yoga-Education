import "server-only";
import { Coupon } from "@/models/Coupon";

/**
 * No payment gateway can charge $0, so a discount is never allowed to take the
 * total below this floor. A coupon that would make a course free instead
 * charges this minimum. Also clears Razorpay's ₹1 floor at any sane USD→INR
 * rate.
 */
export const MIN_CHARGE_USD = 0.5;

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

/**
 * Parses an expiry value from an admin form. A "YYYY-MM-DD" date input is
 * treated as end of that day (UTC). Returns undefined for empty input, or
 * null when the value is unparseable.
 */
export function parseExpiry(v?: string): Date | undefined | null {
  if (!v) return undefined;
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T23:59:59.999Z` : v;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

export type CouponResult =
  | {
      ok: true;
      code: string;
      discountType: "percent" | "fixed" | "full";
      discountValue: number;
      discountUSD: number;
      finalUSD: number;
    }
  | { ok: false; error: string };

/**
 * Validates a coupon against a course and computes the discounted total.
 * The single source of truth shared by the checkout validate endpoint and the
 * gateway create-order routes — the discount is always recomputed server-side
 * from the DB course price, never trusted from the client.
 */
export async function applyCoupon(
  code: string,
  course: { _id: unknown; priceUSD: number }
): Promise<CouponResult> {
  const normalized = String(code ?? "").trim().toUpperCase();
  if (!normalized) return { ok: false, error: "Enter a coupon code" };

  const coupon = await Coupon.findOne({ code: normalized });
  if (!coupon || !coupon.isActive) {
    return { ok: false, error: "Invalid coupon code" };
  }
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
    return { ok: false, error: "This coupon has expired" };
  }
  if (
    coupon.maxRedemptions != null &&
    coupon.timesRedeemed >= coupon.maxRedemptions
  ) {
    return { ok: false, error: "This coupon has reached its redemption limit" };
  }
  if (
    coupon.courseIds?.length &&
    !coupon.courseIds.some((id: unknown) => String(id) === String(course._id))
  ) {
    return { ok: false, error: "This coupon isn't valid for this course" };
  }

  // "full" = free: waive the entire price, bypassing the minimum-charge floor.
  // The checkout enrolls via /api/coupons/free-enroll instead of a gateway.
  if (coupon.discountType === "full") {
    return {
      ok: true,
      code: normalized,
      discountType: "full",
      discountValue: coupon.discountValue,
      discountUSD: round2(course.priceUSD),
      finalUSD: 0,
    };
  }

  const rawDiscount =
    coupon.discountType === "percent"
      ? course.priceUSD * (coupon.discountValue / 100)
      : coupon.discountValue;

  // Never let the charge fall below the gateway floor.
  const finalUSD = Math.max(round2(course.priceUSD - rawDiscount), MIN_CHARGE_USD);
  const discountUSD = round2(course.priceUSD - finalUSD);

  return {
    ok: true,
    code: normalized,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountUSD,
    finalUSD,
  };
}
