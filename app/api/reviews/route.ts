import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Review } from "@/models/Review";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Progress } from "@/models/Progress";
import { requireUser, errorResponse } from "@/lib/auth-helpers";

const CreateSchema = z.object({
  courseId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional(),
});

/** Submit a course review — requires ownership and >=50% completion. */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const parsed = CreateSchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    const { courseId, rating, comment } = parsed.data;
    if (!Types.ObjectId.isValid(courseId)) {
      return NextResponse.json({ error: "Invalid course" }, { status: 400 });
    }

    await dbConnect();
    const owned = await Purchase.exists({
      userId: user.id,
      courseId,
      status: "completed",
    });
    if (!owned) {
      return NextResponse.json(
        { error: "You have not purchased this course" },
        { status: 403 }
      );
    }

    const [course, progress] = await Promise.all([
      Course.findById(courseId),
      Progress.findOne({ userId: user.id, courseId }),
    ]);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    const total = course.totalLessons ?? 0;
    const done = progress?.completedLessonIds.length ?? 0;
    if (total === 0 || done / total < 0.5) {
      return NextResponse.json(
        { error: "Reach 50% of the course before leaving a review" },
        { status: 400 }
      );
    }

    const existing = await Review.findOne({ userId: user.id, courseId });
    if (existing) {
      return NextResponse.json(
        { error: "You've already reviewed this course" },
        { status: 409 }
      );
    }

    const review = await Review.create({
      userId: user.id,
      courseId,
      rating,
      comment: comment ?? "",
      status: "pending",
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
