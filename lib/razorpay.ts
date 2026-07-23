import "server-only";
import crypto from "crypto";

/**
 * Minimal Razorpay REST client (orders + payments). Raw fetch — we only need
 * create-order, fetch-payment and signature verification, so no SDK.
 * Razorpay uses HTTP Basic auth with the key pair; there is no token endpoint,
 * so nothing to cache.
 */

const RAZORPAY_API = "https://api.razorpay.com/v1";

function credentials() {
  // The key id is publishable (it's what the browser widget is opened with);
  // the secret never leaves the server.
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_SECRET_KEY;
  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay is not configured. Set NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_SECRET_KEY in .env.local"
    );
  }
  return { keyId, keySecret };
}

function authHeader() {
  const { keyId, keySecret } = credentials();
  return "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");
}

/** The publishable key id, echoed back by the create-order route. */
export function razorpayKeyId(): string {
  return credentials().keyId;
}

/** True when both keys are present — used to decide whether to offer Razorpay. */
export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_SECRET_KEY
  );
}

export async function createRazorpayOrder({
  amountPaise,
  receipt,
  notes,
}: {
  amountPaise: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<{ id: string; amount: number; currency: string }> {
  const res = await fetch(`${RAZORPAY_API}/orders`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: receipt.slice(0, 40), // Razorpay caps receipt at 40 chars
      notes,
    }),
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Razorpay create order failed:", data);
    throw new Error("Razorpay order creation failed");
  }
  return { id: data.id, amount: data.amount, currency: data.currency };
}

/**
 * Verifies the checkout callback signature: HMAC-SHA256 of
 * "<order_id>|<payment_id>" keyed with the API secret. Proves the ids really
 * came from Razorpay and weren't forged by the browser.
 */
export function verifyRazorpaySignature({
  orderId,
  paymentId,
  signature,
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const { keySecret } = credentials();
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature ?? "", "utf8");
  // timingSafeEqual throws on length mismatch — check first.
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export interface RazorpayPayment {
  status: string;
  amount: number;
  currency: string;
  email?: string;
  method?: string;
}

/**
 * Fetches the payment from Razorpay. The signature proves authenticity of the
 * ids; only this call proves the money was actually captured at the amount we
 * asked for. Analogous to verifying the PayPal capture result.
 */
export async function fetchRazorpayPayment(
  paymentId: string
): Promise<RazorpayPayment> {
  const res = await fetch(`${RAZORPAY_API}/payments/${paymentId}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Razorpay payment fetch failed:", data);
    throw new Error("Razorpay payment fetch failed");
  }
  return {
    status: data?.status ?? "UNKNOWN",
    amount: data?.amount,
    currency: data?.currency,
    email: data?.email ?? undefined,
    method: data?.method ?? undefined,
  };
}
