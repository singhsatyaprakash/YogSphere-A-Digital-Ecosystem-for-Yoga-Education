import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Coupon } from "@/models/Coupon";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { capturePayPalOrder } from "@/lib/paypal";
import { sendPurchaseConfirmationEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const orderId = String(body?.orderId ?? "");
    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
    }

    await dbConnect();
    const purchase = await Purchase.findOne({
      paypalOrderId: orderId,
      userId: user.id,
    });
    if (!purchase) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const course = await Course.findById(purchase.courseId);

    // Idempotent: repeated capture calls for a completed purchase are OK.
    if (purchase.status === "completed") {
      return NextResponse.json({ ok: true, courseSlug: course?.slug ?? null });
    }

    const result = await capturePayPalOrder(orderId);

    const amountMatches =
      result.amountValue === purchase.amountUSD.toFixed(2) &&
      result.currencyCode === "USD";

    if (result.status !== "COMPLETED" || !amountMatches) {
      purchase.status = "failed";
      await purchase.save();
      console.error("PayPal capture verification failed", {
        orderId,
        status: result.status,
        expected: purchase.amountUSD.toFixed(2),
        got: `${result.amountValue} ${result.currencyCode}`,
      });
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 400 }
      );
    }

    purchase.status = "completed";
    purchase.paypalCaptureId = result.captureId;
    purchase.payerEmail = result.payerEmail;
    await purchase.save();

    // Count the redemption. Runs once per sale — a repeated capture on an
    // already-completed purchase short-circuits above before reaching here.
    if (purchase.couponCode) {
      await Coupon.updateOne(
        { code: purchase.couponCode },
        { $inc: { timesRedeemed: 1 } }
      );
    }

    // Best-effort confirmation email — never block the purchase on it.
    if (user.email && course) {
      try {
        await sendPurchaseConfirmationEmail(user.email, {
          name: user.name,
          courseTitle: course.title,
          amountUSD: purchase.amountUSD,
          courseUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/app/courses/${course.slug}`,
        });
      } catch (err) {
        console.error("Failed to send purchase confirmation email:", err);
      }
    }

    return NextResponse.json({ ok: true, courseSlug: course?.slug ?? null });
  } catch (err) {
    return errorResponse(err);
  }
}
