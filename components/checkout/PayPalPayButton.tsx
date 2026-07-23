"use client";

import { useRouter } from "next/navigation";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

/**
 * PayPal branded buttons. Creates the order server-side (which re-prices the
 * sale from the DB), then captures on approval. The parent owns the coupon
 * state and the error banner.
 */
export function PayPalPayButton({
  courseId,
  couponCode,
  onError,
  onCouponRejected,
}: {
  courseId: string;
  couponCode?: string;
  onError: (message: string | null) => void;
  onCouponRejected: (message: string) => void;
}) {
  const router = useRouter();
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

  if (!clientId) {
    return (
      <p className="rounded-[9px] bg-[#fdf1dd] px-4 py-3 text-[12.5px] font-medium text-[#b07a1e]">
        PayPal is not configured yet. Please choose another payment method or
        contact us on WhatsApp to enroll.
      </p>
    );
  }

  return (
    <>
      <p className="mb-3 text-center text-[11.5px] text-ink-muted">
        Charged securely via PayPal
      </p>
      <PayPalScriptProvider options={{ clientId, currency: "USD" }}>
        <PayPalButtons
          forceReRender={[couponCode ?? ""]}
          style={{ layout: "vertical", shape: "rect", label: "pay" }}
          createOrder={async () => {
            onError(null);
            const res = await fetch("/api/paypal/create-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ courseId, couponCode }),
            });
            const data = await res.json();
            if (!res.ok) {
              // Coupon may have expired / been used up since it was applied.
              if (couponCode) {
                onCouponRejected(
                  data.error ??
                    "This coupon is no longer valid. Please re-check."
                );
              }
              onError(data.error ?? "Could not start checkout");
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
              onError(result.error ?? "Payment could not be verified");
              return;
            }
            router.push(
              result.courseSlug ? `/app/courses/${result.courseSlug}` : "/app"
            );
          }}
          onError={() => {
            onError(
              "Something went wrong with PayPal. Please try again or contact us."
            );
          }}
        />
      </PayPalScriptProvider>
    </>
  );
}
