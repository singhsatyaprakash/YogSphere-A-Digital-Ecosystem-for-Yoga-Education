import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { getFxRate, inrToUsd } from "@/lib/fx";
import { sendPurchaseConfirmationEmail } from "@/lib/email";

/**
 * TEMPORARY: enroll in a course without paying, for testing.
 * Gated behind ALLOW_FREE_ENROLL so it can never grant free courses in
 * production unless the flag is explicitly set. Remove once PayPal testing
 * is done.
 */
export async function POST(request: Request) {
  try {
    if (process.env.ALLOW_FREE_ENROLL !== "true") {
      return NextResponse.json({ error: "Not available" }, { status: 403 });
    }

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

    // Idempotent: if already owned, just return the slug.
    const alreadyOwned = await Purchase.exists({
      userId: user.id,
      courseId,
      status: "completed",
    });
    if (!alreadyOwned) {
      const fxRate = await getFxRate();
      const amountUSD = inrToUsd(course.priceINR, fxRate);
      await Purchase.create({
        userId: user.id,
        courseId,
        amountINR: course.priceINR,
        amountUSD: Number(amountUSD),
        fxRate,
        status: "completed",
        method: "manual",
      });

      // Best-effort confirmation email — never block enrollment on it.
      if (user.email) {
        try {
          await sendPurchaseConfirmationEmail(user.email, {
            name: user.name,
            courseTitle: course.title,
            amountINR: course.priceINR,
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
