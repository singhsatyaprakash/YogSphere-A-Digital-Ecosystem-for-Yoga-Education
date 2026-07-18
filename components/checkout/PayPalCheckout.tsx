"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  PayPalScriptProvider,
  PayPalButtons,
} from "@paypal/react-paypal-js";
import { formatUSD } from "@/lib/utils";

export function PayPalCheckout({
  courseId,
  amountUSD,
}: {
  courseId: string;
  amountUSD: number;
}) {
  const [error, setError] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [applied, setApplied] = useState<{
    code: string;
    discountUSD: number;
    finalUSD: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const router = useRouter();
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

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

  // TEMPORARY: bypass PayPal for testing. When on, show a free-enroll button
  // instead of the PayPal button. Remove once PayPal testing is done.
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

  if (!clientId) {
    return (
      <p className="rounded-[9px] bg-[#fdf1dd] px-4 py-3 text-[12.5px] font-medium text-[#b07a1e]">
        Payments are not configured yet. Please contact us on WhatsApp to
        enroll.
      </p>
    );
  }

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

      <p className="mb-3 text-center text-[12px] text-ink-muted">
        {applied ? (
          <>
            <span className="line-through">{formatUSD(amountUSD)}</span>{" "}
            <span className="font-bold text-navy">
              {formatUSD(applied.finalUSD)}
            </span>{" "}
            — charged securely via PayPal
          </>
        ) : (
          <>{formatUSD(amountUSD)} — charged securely via PayPal</>
        )}
      </p>
      <PayPalScriptProvider options={{ clientId, currency: "USD" }}>
        <PayPalButtons
          forceReRender={[applied?.code ?? ""]}
          style={{ layout: "vertical", shape: "rect", label: "pay" }}
          createOrder={async () => {
            setError(null);
            const res = await fetch("/api/paypal/create-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ courseId, couponCode: applied?.code }),
            });
            const data = await res.json();
            if (!res.ok) {
              // Coupon may have expired / been used up since it was applied.
              if (applied) {
                setApplied(null);
                setCouponError(
                  data.error ?? "This coupon is no longer valid. Please re-check."
                );
              }
              setError(data.error ?? "Could not start checkout");
              throw new Error(data.error ?? "create-order failed");
            }
            return data.orderId;
          }}
          onApprove={async (data) => {
            const res = await fetch("/api/paypal/capture-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId: data.orderID }),
            });
            const result = await res.json();
            if (!res.ok) {
              setError(result.error ?? "Payment could not be verified");
              return;
            }
            router.push(
              result.courseSlug ? `/app/courses/${result.courseSlug}` : "/app"
            );
          }}
          onError={() => {
            setError(
              "Something went wrong with PayPal. Please try again or contact us."
            );
          }}
        />
      </PayPalScriptProvider>
      {error && (
        <p className="mt-2 rounded-[9px] bg-[#fbe7e6] px-3 py-2 text-[12.5px] font-medium text-[#b0413e]">
          {error}
        </p>
      )}
    </div>
  );
}
