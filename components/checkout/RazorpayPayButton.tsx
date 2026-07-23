"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatINR } from "@/lib/utils";
import type { RazorpayHandlerResponse } from "@/types/razorpay";

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

let scriptPromise: Promise<void> | null = null;

/**
 * Loads Razorpay's Checkout widget on demand — there is no npm package for it,
 * and lazy-loading keeps it off the course page for buyers who pick PayPal.
 * The promise is cached so re-opening the modal doesn't re-inject the tag.
 */
function loadRazorpayScript(): Promise<void> {
  if (typeof window !== "undefined" && window.Razorpay) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = CHECKOUT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null; // allow a retry on the next click
      reject(new Error("Razorpay script failed to load"));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Razorpay checkout: UPI, cards, netbanking and wallets. Creates the order
 * server-side (which re-prices the sale from the DB and converts USD → INR),
 * opens the hosted modal, then verifies the signature server-side before the
 * student is enrolled.
 */
export function RazorpayPayButton({
  courseId,
  couponCode,
  amountINR,
  schoolName,
  courseTitle,
  buyerName,
  buyerEmail,
  onError,
  onCouponRejected,
}: {
  courseId: string;
  couponCode?: string;
  amountINR: number;
  schoolName: string;
  courseTitle: string;
  buyerName?: string | null;
  buyerEmail?: string | null;
  onError: (message: string | null) => void;
  onCouponRejected: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function handleClick() {
    onError(null);
    setBusy(true);
    try {
      await loadRazorpayScript();

      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, couponCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Coupon may have expired / been used up since it was applied.
        if (couponCode) {
          onCouponRejected(
            data.error ?? "This coupon is no longer valid. Please re-check."
          );
        }
        onError(data.error ?? "Could not start checkout");
        setBusy(false);
        return;
      }

      const Razorpay = window.Razorpay;
      if (!Razorpay) throw new Error("Razorpay unavailable");

      const rzp = new Razorpay({
        key: data.keyId,
        order_id: data.orderId,
        amount: data.amountPaise,
        currency: data.currency,
        name: schoolName,
        description: data.courseTitle ?? courseTitle,
        prefill: {
          name: buyerName ?? undefined,
          email: buyerEmail ?? undefined,
        },
        theme: { color: "#734875" },
        handler: async (response: RazorpayHandlerResponse) => {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const result = await verifyRes.json();
          if (!verifyRes.ok) {
            onError(result.error ?? "Payment could not be verified");
            setBusy(false);
            return;
          }
          router.push(
            result.courseSlug ? `/app/courses/${result.courseSlug}` : "/app"
          );
        },
        modal: {
          // Buyer closed the modal without paying — just re-enable the button.
          ondismiss: () => setBusy(false),
        },
      });

      rzp.on("payment.failed", (response) => {
        onError(
          response?.error?.description ??
            "The payment did not go through. Please try again."
        );
        setBusy(false);
      });

      rzp.open();
    } catch {
      onError(
        "Could not open Razorpay. Check your connection or any ad blocker, then try again."
      );
      setBusy(false);
    }
  }

  return (
    <>
      <p className="mb-3 text-center text-[11.5px] text-ink-muted">
        UPI, cards, netbanking &amp; wallets — secured by Razorpay
      </p>
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        className="block w-full cursor-pointer rounded-[10px] bg-plum py-3 text-center text-sm font-bold text-white transition-colors hover:bg-plum-dark disabled:cursor-default disabled:opacity-60"
      >
        {busy ? "Opening Razorpay…" : `Pay ${formatINR(amountINR)} with Razorpay`}
      </button>
    </>
  );
}
