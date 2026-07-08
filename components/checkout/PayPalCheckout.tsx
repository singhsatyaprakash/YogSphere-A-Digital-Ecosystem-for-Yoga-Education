"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  PayPalScriptProvider,
  PayPalButtons,
} from "@paypal/react-paypal-js";
import { formatINR, formatUSD } from "@/lib/utils";

export function PayPalCheckout({
  courseId,
  amountINR,
  approxUSD,
}: {
  courseId: string;
  amountINR: number;
  approxUSD: number;
}) {
  const [error, setError] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const router = useRouter();
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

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
      <p className="mb-3 text-center text-[12px] text-ink-muted">
        {formatINR(amountINR)} ≈ {formatUSD(approxUSD)} — charged in USD via
        PayPal
      </p>
      <PayPalScriptProvider options={{ clientId, currency: "USD" }}>
        <PayPalButtons
          style={{ layout: "vertical", shape: "rect", label: "pay" }}
          createOrder={async () => {
            setError(null);
            const res = await fetch("/api/paypal/create-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ courseId }),
            });
            const data = await res.json();
            if (!res.ok) {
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
