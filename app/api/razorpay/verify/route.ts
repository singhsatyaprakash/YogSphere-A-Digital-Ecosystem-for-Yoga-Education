import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Coupon } from "@/models/Coupon";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import {
  verifyRazorpaySignature,
  fetchRazorpayPayment,
} from "@/lib/razorpay";
import { sendPurchaseConfirmationEmail } from "@/lib/email";
import { inrToPaise } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const orderId = String(body?.razorpay_order_id ?? "");
    const paymentId = String(body?.razorpay_payment_id ?? "");
    const signature = String(body?.razorpay_signature ?? "");
    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Missing payment details" },
        { status: 400 }
      );
    }

    await dbConnect();
    const purchase = await Purchase.findOne({
      razorpayOrderId: orderId,
      userId: user.id,
    });
    if (!purchase) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const course = await Course.findById(purchase.courseId);

    // Idempotent: repeated verify calls for a completed purchase are OK.
    if (purchase.status === "completed") {
      return NextResponse.json({ ok: true, courseSlug: course?.slug ?? null });
    }

    async function reject(reason: string, details?: Record<string, unknown>) {
      purchase.status = "failed";
      await purchase.save();
      console.error("Razorpay verification failed —", reason, {
        orderId,
        paymentId,
        ...details,
      });
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 400 }
      );
    }

    if (!verifyRazorpaySignature({ orderId, paymentId, signature })) {
      return reject("bad signature");
    }

    // The signature proves the ids are genuine; this proves the money was
    // actually captured, and for the amount we asked for.
    const payment = await fetchRazorpayPayment(paymentId);
    const expectedPaise = inrToPaise(purchase.amountINR ?? 0);
    if (
      payment.status !== "captured" ||
      payment.amount !== expectedPaise ||
      payment.currency !== "INR"
    ) {
      return reject("payment mismatch", {
        status: payment.status,
        expected: `${expectedPaise} INR`,
        got: `${payment.amount} ${payment.currency}`,
      });
    }

    purchase.status = "completed";
    purchase.razorpayPaymentId = paymentId;
    purchase.payerEmail = payment.email;
    await purchase.save();

    // Count the redemption. Runs once per sale — a repeated verify on an
    // already-completed purchase short-circuits above before reaching here.
    if (purchase.couponCode) {
      await Coupon.updateOne(
        { code: purchase.couponCode },
        { $inc: { timesRedeemed: 1 } }
      );
    }

    // Best-effort confirmation email — never block the purchase on it. Sent in
    // the canonical USD amount, matching the PayPal receipt.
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
