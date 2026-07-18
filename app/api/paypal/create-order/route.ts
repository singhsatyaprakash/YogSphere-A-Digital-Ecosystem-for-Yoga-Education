import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { createPayPalOrder } from "@/lib/paypal";
import { applyCoupon } from "@/lib/coupons";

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

    // Purchase doc first — its id doubles as the PayPal idempotency key.
    const purchase = await Purchase.create({
      userId: user.id,
      courseId,
      amountUSD: chargeUSD,
      status: "created",
      method: "paypal",
      couponCode: appliedCode,
      discountUSD,
    });

    const order = await createPayPalOrder({
      amountUSD: chargeUSD.toFixed(2),
      description: course.title,
      customId: String(course._id),
      requestId: String(purchase._id),
    });

    purchase.paypalOrderId = order.id;
    await purchase.save();

    return NextResponse.json({
      orderId: order.id,
      amountUSD: chargeUSD,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
