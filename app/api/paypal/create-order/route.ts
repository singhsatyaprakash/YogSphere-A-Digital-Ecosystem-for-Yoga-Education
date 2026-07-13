import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { createPayPalOrder } from "@/lib/paypal";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const courseId = String(body?.courseId ?? "");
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

    // Purchase doc first — its id doubles as the PayPal idempotency key.
    const purchase = await Purchase.create({
      userId: user.id,
      courseId,
      amountUSD: course.priceUSD,
      status: "created",
      method: "paypal",
    });

    const order = await createPayPalOrder({
      amountUSD: course.priceUSD.toFixed(2),
      description: course.title,
      customId: String(course._id),
      requestId: String(purchase._id),
    });

    purchase.paypalOrderId = order.id;
    await purchase.save();

    return NextResponse.json({
      orderId: order.id,
      amountUSD: course.priceUSD,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
