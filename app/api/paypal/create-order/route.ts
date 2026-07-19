import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { createPayPalOrder } from "@/lib/paypal";
import { applyCoupon } from "@/lib/coupons";
import { getSettings } from "@/models/Settings";
import { computePlatformFee } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const courseId = String(body?.courseId ?? "");
    const couponCode = String(body?.couponCode ?? "").trim();
    if (!Types.ObjectId.isValid(courseId)) {
      return NextResponse.json({ error: "Invalid course" }, { status: 400 });
    }

    await dbConnect();
    const course = await Course.findOne({ _id: courseId, isPublished: true });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const alreadyOwned = await Purchase.exists({
      userId: user.id,
      courseId,
      status: "completed",
    });
    if (alreadyOwned) {
      return NextResponse.json(
        { error: "You already own this course" },
        { status: 409 }
      );
    }

    // Recompute the discount server-side — never trust a client-supplied price.
    let chargeUSD = course.priceUSD;
    let appliedCode: string | undefined;
    let discountUSD: number | undefined;
    if (couponCode) {
      const result = await applyCoupon(couponCode, course);
      if (!result.ok) {
        // Coupon expired / used up / became invalid since it was applied.
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      chargeUSD = result.finalUSD;
      appliedCode = result.code;
      discountUSD = result.discountUSD;
    }

    // Add the admin-configured platform fee on top of the (post-discount)
    // subtotal — recomputed server-side so the client can't alter the total.
    const settings = await getSettings();
    const platformFeeUSD = computePlatformFee(
      chargeUSD,
      settings.platformFeeType,
      settings.platformFeeValue
    );
    const totalUSD = Math.round((chargeUSD + platformFeeUSD) * 100) / 100;

    // A full (100% off) coupon makes the total $0 — PayPal can't create a $0
    // order. The client should use the free-enroll path instead of PayPal.
    if (totalUSD <= 0) {
      return NextResponse.json(
        { error: "This coupon covers the full price — no payment needed." },
        { status: 400 }
      );
    }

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
