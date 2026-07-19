import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { applyCoupon } from "@/lib/coupons";
import { getSettings } from "@/models/Settings";
import { computePlatformFee } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    await requireUser();
    const body = await request.json().catch(() => ({}));
    const code = String(body?.code ?? "");
    const courseId = String(body?.courseId ?? "");
    if (!Types.ObjectId.isValid(courseId)) {
      return NextResponse.json({ error: "Invalid course" }, { status: 400 });
    }

    await dbConnect();
    const course = await Course.findOne({ _id: courseId, isPublished: true });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const result = await applyCoupon(code, course);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    // A "full" (free) coupon waives everything — the student pays nothing and
    // enrolls without PayPal. Otherwise the platform fee applies on the
    // post-discount subtotal.
    const free = result.finalUSD === 0;
    const settings = await getSettings();
    const platformFeeUSD = free
      ? 0
      : computePlatformFee(
          result.finalUSD,
          settings.platformFeeType,
          settings.platformFeeValue
        );
    const totalUSD = free
      ? 0
      : Math.round((result.finalUSD + platformFeeUSD) * 100) / 100;

    return NextResponse.json({
      code: result.code,
      discountType: result.discountType,
      discountValue: result.discountValue,
      discountUSD: result.discountUSD,
      finalUSD: result.finalUSD,
      originalUSD: course.priceUSD,
      platformFeeUSD,
      platformFeeLabel: settings.platformFeeLabel,
      totalUSD,
      free,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
