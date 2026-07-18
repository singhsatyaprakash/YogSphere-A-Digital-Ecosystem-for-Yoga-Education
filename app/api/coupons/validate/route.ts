import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { applyCoupon } from "@/lib/coupons";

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

    return NextResponse.json({
      code: result.code,
      discountType: result.discountType,
      discountValue: result.discountValue,
      discountUSD: result.discountUSD,
      finalUSD: result.finalUSD,
      originalUSD: course.priceUSD,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
