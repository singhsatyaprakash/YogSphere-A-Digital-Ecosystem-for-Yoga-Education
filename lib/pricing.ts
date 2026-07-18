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
 * PayPal create-order route, and the buy-box display.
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
