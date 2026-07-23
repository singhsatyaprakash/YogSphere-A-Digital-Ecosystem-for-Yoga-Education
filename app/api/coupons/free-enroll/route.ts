import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Coupon } from "@/models/Coupon";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { applyCoupon } from "@/lib/coupons";
import { sendPurchaseConfirmationEmail } from "@/lib/email";

/**
 * Enroll for free using a coupon that covers the full price (a "full" coupon,
 * or anything applyCoupon resolves to $0). Bypasses the payment gateways — a $0
 * order can't be created — and grants access by writing a completed Purchase,
 * exactly like a finished sale. The coupon is re-validated server-side and must
 * resolve to $0, so a percent/fixed code (floored above $0) can never
 * free-enroll.
 */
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

    // Re-validate the coupon and confirm it makes the course completely free.
    const result = await applyCoupon(couponCode, course);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    if (result.finalUSD !== 0) {
      return NextResponse.json(
        { error: "This coupon requires payment — please complete checkout." },
        { status: 400 }
      );
    }

    // Idempotent: if already owned, don't create a duplicate or double-count.
    const alreadyOwned = await Purchase.exists({
      userId: user.id,
      courseId,
      status: "completed",
    });
    if (!alreadyOwned) {
      await Purchase.create({
        userId: user.id,
        courseId,
        amountUSD: 0,
        status: "completed",
        method: "manual",
        couponCode: result.code,
        discountUSD: result.discountUSD,
        platformFeeUSD: 0,
      });
      await Coupon.updateOne(
        { code: result.code },
        { $inc: { timesRedeemed: 1 } }
      );

      // Best-effort confirmation email — never block enrollment on it.
      if (user.email) {
        try {
          await sendPurchaseConfirmationEmail(user.email, {
            name: user.name,
            courseTitle: course.title,
            amountUSD: 0,
            courseUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/app/courses/${course.slug}`,
          });
        } catch (err) {
          console.error("Failed to send purchase confirmation email:", err);
        }
      }
    }

    return NextResponse.json({ courseSlug: course.slug });
  } catch (err) {
    return errorResponse(err);
  }
}
