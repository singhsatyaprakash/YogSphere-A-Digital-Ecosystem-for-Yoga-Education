"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatINR, formatUSD, usdToInr } from "@/lib/utils";
import { PayPalPayButton } from "./PayPalPayButton";
import { RazorpayPayButton } from "./RazorpayPayButton";

type Method = "paypal" | "razorpay";

export function CourseCheckout({
  courseId,
  courseTitle,
  amountUSD,
  platformFeeLabel,
  baseFeeUSD,
  baseTotalUSD,
  razorpayEnabled,
  usdToInrRate,
  schoolName,
  buyerName,
  buyerEmail,
}: {
  courseId: string;
  courseTitle: string;
  amountUSD: number;
  platformFeeLabel: string;
  baseFeeUSD: number;
  baseTotalUSD: number;
  razorpayEnabled: boolean;
  usdToInrRate: number;
  schoolName: string;
  buyerName?: string | null;
  buyerEmail?: string | null;
}) {
  const [error, setError] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [applied, setApplied] = useState<{
    code: string;
    discountUSD: number;
    finalUSD: number;
    platformFeeUSD: number;
    totalUSD: number;
    free: boolean;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [method, setMethod] = useState<Method>("paypal");
  const router = useRouter();
  const paypalEnabled = Boolean(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID);

  async function handleApplyCoupon() {
    const code = couponInput.trim();
    if (!code) return;
    setCouponError(null);
    setApplying(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, courseId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setApplied(null);
        setCouponError(data.error ?? "Invalid coupon code");
        return;
      }
      setApplied({
        code: data.code,
        discountUSD: data.discountUSD,
        finalUSD: data.finalUSD,
        platformFeeUSD: data.platformFeeUSD,
        totalUSD: data.totalUSD,
        free: Boolean(data.free),
      });
    } catch {
      setCouponError("Could not check that coupon. Please try again.");
    } finally {
      setApplying(false);
    }
  }

  function removeCoupon() {
    setApplied(null);
    setCouponInput("");
    setCouponError(null);
  }

  /** A create-order call rejected the coupon — drop it and explain why. */
  function handleCouponRejected(message: string) {
    setApplied(null);
    setCouponError(message);
  }

  // TEMPORARY: bypass the gateways for testing. When on, show a free-enroll
  // button instead. Remove once payment testing is done.
  if (process.env.NEXT_PUBLIC_ALLOW_FREE_ENROLL === "true") {
    return (
      <div>
        <p className="mb-3 text-center text-[12px] text-ink-muted">
          Testing mode — enroll without payment
        </p>
        <button
          type="button"
          disabled={enrolling}
          onClick={async () => {
            setError(null);
            setEnrolling(true);
            try {
              const res = await fetch("/api/dev/free-enroll", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ courseId }),
              });
              const result = await res.json();
              if (!res.ok) {
                setError(result.error ?? "Could not enroll");
                return;
              }
              router.push(
                result.courseSlug ? `/app/courses/${result.courseSlug}` : "/app"
              );
            } catch {
              setError("Could not enroll. Please try again.");
            } finally {
              setEnrolling(false);
            }
          }}
          className="block w-full rounded-[10px] bg-wa-green py-3 text-center text-sm font-bold text-white transition-colors hover:bg-wa-green-dark disabled:opacity-60"
        >
          {enrolling ? "Enrolling…" : "Enroll now (test — no payment)"}
        </button>
        {error && (
          <p className="mt-2 rounded-[9px] bg-[#fbe7e6] px-3 py-2 text-[12.5px] font-medium text-[#b0413e]">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (!paypalEnabled && !razorpayEnabled) {
    return (
      <p className="rounded-[9px] bg-[#fdf1dd] px-4 py-3 text-[12.5px] font-medium text-[#b07a1e]">
        Payments are not configured yet. Please contact us on WhatsApp to
        enroll.
      </p>
    );
  }

  // Both figures are computed server-side — the coupon endpoint returns them.
  const feeUSD = applied ? applied.platformFeeUSD : baseFeeUSD;
  const totalUSD = applied ? applied.totalUSD : baseTotalUSD;
  const totalINR = usdToInr(totalUSD, usdToInrRate);
  const activeMethod: Method =
    method === "razorpay" && razorpayEnabled ? "razorpay" : "paypal";
  const showSelector = paypalEnabled && razorpayEnabled;

  return (
    <div>
      {/* Coupon code */}
      <div className="mb-3">
        {applied ? (
          <div className="flex items-center justify-between gap-2 rounded-[9px] bg-wa-green-soft px-3 py-2 text-[12.5px]">
            <span className="font-semibold text-[#1f8b4c]">
              {applied.code} applied — {formatUSD(applied.discountUSD)} off
            </span>
            <button
              type="button"
              onClick={removeCoupon}
              className="shrink-0 cursor-pointer font-semibold text-[#1f8b4c] underline"
            >
              Remove
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Coupon code"
              className="w-full rounded-[9px] border border-sand bg-[#fdfcfa] px-3 py-2 text-[13px] uppercase text-ink outline-none transition-colors placeholder:normal-case placeholder:text-ink-muted/70 focus:border-plum focus:ring-2 focus:ring-plum/20"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              disabled={applying || !couponInput.trim()}
              className="shrink-0 cursor-pointer rounded-[9px] border border-sand px-3.5 py-2 text-[13px] font-semibold text-navy transition-colors hover:bg-navy-soft/50 disabled:opacity-50"
            >
              {applying ? "…" : "Apply"}
            </button>
          </div>
        )}
        {couponError && (
          <p className="mt-1.5 text-[12px] font-medium text-[#b0413e]">
            {couponError}
          </p>
        )}
      </div>

      {/* Price breakdown — all figures computed server-side */}
      <div className="mb-3 space-y-1.5 text-[12.5px]">
        <div className="flex items-center justify-between text-ink-soft">
          <span>Course price</span>
          <span>{formatUSD(amountUSD)}</span>
        </div>
        {applied && (
          <div className="flex items-center justify-between text-[#1f8b4c]">
            <span>Coupon ({applied.code})</span>
            <span>−{formatUSD(applied.discountUSD)}</span>
          </div>
        )}
        {feeUSD > 0 && (
          <div className="flex items-center justify-between text-ink-soft">
            <span>{platformFeeLabel}</span>
            <span>+{formatUSD(feeUSD)}</span>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-sand pt-1.5 font-bold text-navy">
          <span>Total</span>
          <span>{formatUSD(totalUSD)}</span>
        </div>
        {!applied?.free && activeMethod === "razorpay" && totalINR > 0 && (
          <p className="text-right text-[11.5px] text-ink-muted">
            charged as {formatINR(totalINR)} at ₹{usdToInrRate}/$
          </p>
        )}
      </div>

      {applied?.free ? (
        // Full (100% off) coupon — enroll for free, no gateway involved.
        <button
          type="button"
          disabled={enrolling}
          onClick={async () => {
            setError(null);
            setEnrolling(true);
            try {
              const res = await fetch("/api/coupons/free-enroll", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ courseId, couponCode: applied.code }),
              });
              const result = await res.json();
              if (!res.ok) {
                // Coupon may have expired / been used up since it was applied.
                setApplied(null);
                setCouponError(
                  result.error ?? "This coupon is no longer valid. Please re-check."
                );
                setError(result.error ?? "Could not enroll");
                return;
              }
              router.push(
                result.courseSlug ? `/app/courses/${result.courseSlug}` : "/app"
              );
            } catch {
              setError("Could not enroll. Please try again.");
            } finally {
              setEnrolling(false);
            }
          }}
          className="block w-full rounded-[10px] bg-wa-green py-3 text-center text-sm font-bold text-white transition-colors hover:bg-wa-green-dark disabled:opacity-60"
        >
          {enrolling ? "Enrolling…" : "Enroll for Free"}
        </button>
      ) : (
        <>
          {showSelector && (
            <div
              role="radiogroup"
              aria-label="Payment method"
              className="mb-3 grid grid-cols-2 gap-2"
            >
              <MethodCard
                selected={activeMethod === "razorpay"}
                onSelect={() => {
                  setMethod("razorpay");
                  setError(null);
                }}
                title="Razorpay"
                subtitle="UPI, Cards, Netbanking"
              />
              <MethodCard
                selected={activeMethod === "paypal"}
                onSelect={() => {
                  setMethod("paypal");
                  setError(null);
                }}
                title="PayPal"
                subtitle="International cards"
              />
            </div>
          )}

          {activeMethod === "razorpay" ? (
            <RazorpayPayButton
              courseId={courseId}
              couponCode={applied?.code}
              amountINR={totalINR}
              schoolName={schoolName}
              courseTitle={courseTitle}
              buyerName={buyerName}
              buyerEmail={buyerEmail}
              onError={setError}
              onCouponRejected={handleCouponRejected}
            />
          ) : (
            <PayPalPayButton
              courseId={courseId}
              couponCode={applied?.code}
              onError={setError}
              onCouponRejected={handleCouponRejected}
            />
          )}
        </>
      )}

      {error && (
        <p className="mt-2 rounded-[9px] bg-[#fbe7e6] px-3 py-2 text-[12.5px] font-medium text-[#b0413e]">
          {error}
        </p>
      )}
    </div>
  );
}

function MethodCard({
  selected,
  onSelect,
  title,
  subtitle,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  subtitle: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`cursor-pointer rounded-[10px] border px-3 py-2.5 text-left transition-colors ${
        selected
          ? "border-plum bg-plum/5 ring-2 ring-plum/20"
          : "border-sand bg-white hover:bg-navy-soft/40"
      }`}
    >
      <span
        className={`block text-[13px] font-bold ${selected ? "text-plum-dark" : "text-navy"}`}
      >
        {title}
      </span>
      <span className="block text-[10.5px] leading-tight text-ink-muted">
        {subtitle}
      </span>
    </button>
  );
}
