import { NextResponse } from "next/server";
import { Purchase } from "@/models/Purchase";
import { getSettings } from "@/models/Settings";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { createRazorpayOrder, razorpayKeyId } from "@/lib/razorpay";
import { quoteCheckout } from "@/lib/pricing";
import { usdToInr, inrToPaise } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const courseId = String(body?.courseId ?? "");
    const couponCode = String(body?.couponCode ?? "").trim();

    // Same server-side pricing the PayPal route uses — the two gateways can
    // never disagree on what a course costs.
    const quote = await quoteCheckout({ userId: user.id, courseId, couponCode });
    if (!quote.ok) {
      return NextResponse.json({ error: quote.error }, { status: quote.status });
    }
    const { course, totalUSD, appliedCode, discountUSD, platformFeeUSD } = quote;

    // Razorpay settles in rupees — convert with the admin-configured rate.
    const settings = await getSettings();
    const fxRate: number = settings.usdToInrRate ?? 0;
    if (fxRate <= 0) {
      return NextResponse.json(
        {
          error:
            "Razorpay checkout isn't available right now. Please pay with PayPal.",
        },
        { status: 400 }
      );
    }

    const amountINR = usdToInr(totalUSD, fxRate);
    // Razorpay's floor is ₹1 (100 paise). MIN_CHARGE_USD ($0.50) clears this at
    // any sane rate, but a misconfigured rate could not.
    if (amountINR < 1) {
      return NextResponse.json(
        { error: "This amount is too small to charge. Please contact us." },
        { status: 400 }
      );
    }

    // Purchase doc first — its id doubles as the Razorpay receipt.
    const purchase = await Purchase.create({
      userId: user.id,
      courseId,
      amountUSD: totalUSD,
      amountINR,
      fxRate,
      status: "created",
      method: "razorpay",
      couponCode: appliedCode,
      discountUSD,
      platformFeeUSD,
    });

    const order = await createRazorpayOrder({
      amountPaise: inrToPaise(amountINR),
      receipt: String(purchase._id),
      notes: { courseId: String(course._id), userId: String(user.id) },
    });

    purchase.razorpayOrderId = order.id;
    await purchase.save();

    return NextResponse.json({
      orderId: order.id,
      keyId: razorpayKeyId(),
      amountINR,
      amountPaise: order.amount,
      currency: order.currency,
      courseTitle: course.title,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
