import { NextResponse } from "next/server";
import { Purchase } from "@/models/Purchase";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { createPayPalOrder } from "@/lib/paypal";
import { quoteCheckout } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const courseId = String(body?.courseId ?? "");
    const couponCode = String(body?.couponCode ?? "").trim();

    // Price the sale server-side — course, coupon and platform fee are all
    // recomputed from the DB, never trusted from the client.
    const quote = await quoteCheckout({ userId: user.id, courseId, couponCode });
    if (!quote.ok) {
      return NextResponse.json({ error: quote.error }, { status: quote.status });
    }
    const { course, totalUSD, appliedCode, discountUSD, platformFeeUSD } = quote;

    // Purchase doc first — its id doubles as the PayPal idempotency key.
    const purchase = await Purchase.create({
      userId: user.id,
      courseId,
      amountUSD: totalUSD,
      status: "created",
      method: "paypal",
      couponCode: appliedCode,
      discountUSD,
      platformFeeUSD,
    });

    const order = await createPayPalOrder({
      amountUSD: totalUSD.toFixed(2),
      description: course.title,
      customId: String(course._id),
      requestId: String(purchase._id),
    });

    purchase.paypalOrderId = order.id;
    await purchase.save();

    return NextResponse.json({
      orderId: order.id,
      amountUSD: totalUSD,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
