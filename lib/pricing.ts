import "server-only";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { getSettings } from "@/models/Settings";
import { applyCoupon } from "@/lib/coupons";

export type PlatformFeeType = "none" | "percent" | "fixed";

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

/**
 * Computes the platform fee added on top of a subtotal.
 * - percent: a percentage of the subtotal (so, after any coupon discount)
 * - fixed: a flat USD amount
 * - none / anything else: no fee
 * The single source of truth shared by the checkout validate endpoint, the
 * gateway create-order routes, and the buy-box display.
 */
export function computePlatformFee(
  subtotalUSD: number,
  type: PlatformFeeType,
  value: number
): number {
  const fee =
    type === "percent"
      ? subtotalUSD * (value / 100)
      : type === "fixed"
        ? value
        : 0;
  return Math.max(round2(fee), 0);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type CourseDoc = any;

export type CheckoutQuote =
  | {
      ok: true;
      course: CourseDoc;
      /** Course price after any coupon discount, before the platform fee. */
      chargeUSD: number;
      appliedCode?: string;
      discountUSD?: number;
      platformFeeUSD: number;
      /** What the buyer actually pays: chargeUSD + platformFeeUSD. */
      totalUSD: number;
    }
  | { ok: false; status: number; error: string };

/**
 * Prices a checkout entirely server-side: validates the course, blocks
 * re-buying, recomputes the coupon discount from the DB course price, and adds
 * the admin-configured platform fee. A client-supplied price is never trusted.
 *
 * Shared by every payment gateway route so PayPal and Razorpay can never
 * disagree on what a course costs.
 */
export async function quoteCheckout({
  userId,
  courseId,
  couponCode,
}: {
  userId: string;
  courseId: string;
  couponCode?: string;
}): Promise<CheckoutQuote> {
  if (!Types.ObjectId.isValid(courseId)) {
    return { ok: false, status: 400, error: "Invalid course" };
  }

  await dbConnect();
  const course = await Course.findOne({ _id: courseId, isPublished: true });
  if (!course) {
    return { ok: false, status: 404, error: "Course not found" };
  }

  const alreadyOwned = await Purchase.exists({
    userId,
    courseId,
    status: "completed",
  });
  if (alreadyOwned) {
    return { ok: false, status: 409, error: "You already own this course" };
  }

  // Recompute the discount server-side — never trust a client-supplied price.
  let chargeUSD: number = course.priceUSD;
  let appliedCode: string | undefined;
  let discountUSD: number | undefined;
  const code = couponCode?.trim();
  if (code) {
    const result = await applyCoupon(code, course);
    if (!result.ok) {
      // Coupon expired / used up / became invalid since it was applied.
      return { ok: false, status: 400, error: result.error };
    }
    chargeUSD = result.finalUSD;
    appliedCode = result.code;
    discountUSD = result.discountUSD;
  }

  // Add the admin-configured platform fee on top of the (post-discount)
  // subtotal — recomputed server-side so the client can't alter the total.
  const settings = await getSettings();
  const platformFeeUSD = computePlatformFee(
    chargeUSD,
    settings.platformFeeType,
    settings.platformFeeValue
  );
  const totalUSD = round2(chargeUSD + platformFeeUSD);

  // A full (100% off) coupon makes the total $0 — no gateway can create a $0
  // order. The client should use the free-enroll path instead.
  if (totalUSD <= 0) {
    return {
      ok: false,
      status: 400,
      error: "This coupon covers the full price — no payment needed.",
    };
  }

  return {
    ok: true,
    course,
    chargeUSD,
    appliedCode,
    discountUSD,
    platformFeeUSD,
    totalUSD,
  };
}
