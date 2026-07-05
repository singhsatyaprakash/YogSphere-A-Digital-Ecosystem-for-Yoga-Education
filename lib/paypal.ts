import "server-only";

/**
 * Minimal PayPal REST client (orders v2). Raw fetch — we only need
 * create + capture, so no SDK.
 */

function paypalBase() {
  return process.env.PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

let cachedToken: { token: string; expiresAt: number } | null = null;

export async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.token;
  }
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !secret) {
    throw new Error(
      "PayPal is not configured. Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in .env.local"
    );
  }

  const res = await fetch(`${paypalBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization:
        "Basic " + Buffer.from(`${clientId}:${secret}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`PayPal auth failed: ${res.status}`);
  }
  const data = await res.json();
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  return cachedToken.token;
}

export async function createPayPalOrder({
  amountUSD,
  description,
  customId,
  requestId,
}: {
  amountUSD: string;
  description: string;
  customId: string;
  requestId: string;
}): Promise<{ id: string }> {
  const token = await getAccessToken();
  const res = await fetch(`${paypalBase()}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": requestId, // idempotency
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: { currency_code: "USD", value: amountUSD },
          description: description.slice(0, 127),
          custom_id: customId,
        },
      ],
    }),
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("PayPal create order failed:", data);
    throw new Error("PayPal order creation failed");
  }
  return { id: data.id };
}

export interface CaptureResult {
  status: string;
  captureId?: string;
  amountValue?: string;
  currencyCode?: string;
  payerEmail?: string;
}

export async function capturePayPalOrder(
  orderId: string
): Promise<CaptureResult> {
  const token = await getAccessToken();
  const res = await fetch(
    `${paypalBase()}/v2/checkout/orders/${orderId}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );
  const data = await res.json();
  if (!res.ok) {
    console.error("PayPal capture failed:", data);
    // ORDER_ALREADY_CAPTURED etc. surface as failures here; caller treats
    // completed purchases idempotently before calling capture.
    throw new Error("PayPal capture failed");
  }
  const capture = data?.purchase_units?.[0]?.payments?.captures?.[0];
  return {
    status: data?.status ?? "UNKNOWN",
    captureId: capture?.id,
    amountValue: capture?.amount?.value,
    currencyCode: capture?.amount?.currency_code,
    payerEmail: data?.payer?.email_address,
  };
}
