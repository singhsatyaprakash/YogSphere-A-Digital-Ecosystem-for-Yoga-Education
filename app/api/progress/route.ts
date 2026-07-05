import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Progress } from "@/models/Progress";
import { requireUser, errorResponse } from "@/lib/auth-helpers";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const courseId = url.searchParams.get("courseId") ?? "";
    if (!Types.ObjectId.isValid(courseId)) {
      return NextResponse.json({ error: "Invalid course" }, { status: 400 });
    }
    await dbConnect();
    const progress = await Progress.findOne({ userId: user.id, courseId });
    return NextResponse.json({
      completedLessonIds: progress?.completedLessonIds ?? [],
      lastLessonId: progress?.lastLessonId ?? null,
    });
  } catch (err) {
    return errorResponse(err);
  }
}

const PostSchema = z.object({
  courseId: z.string(),
  lessonId: z.string(),
  completed: z.boolean().default(true),
  /** Just opening a lesson updates lastLessonId without completing it */
  touchOnly: z.boolean().default(false),
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const parsed = PostSchema.safeParse(body);
    if (
      !parsed.success ||
      !Types.ObjectId.isValid(parsed.data.courseId)
    ) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const { courseId, lessonId, completed, touchOnly } = parsed.data;

    await dbConnect();

    const course = await Course.findOne({
      _id: courseId,
      "modules.lessons._id": lessonId,
    });
    if (!course) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const owned = await Purchase.exists({
      userId: user.id,
      courseId,
      status: "completed",
    });
    if (!owned && user.role !== "admin") {
      return NextResponse.json(
        { error: "You have not purchased this course" },
        { status: 403 }
      );
    }

    const update = touchOnly
      ? { $set: { lastLessonId: lessonId } }
      : completed
        ? {
            $addToSet: { completedLessonIds: lessonId },
            $set: { lastLessonId: lessonId },
          }
        : {
            $pull: { completedLessonIds: lessonId },
            $set: { lastLessonId: lessonId },
          };

    const progress = await Progress.findOneAndUpdate(
      { userId: user.id, courseId },
      update,
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    const total = course.totalLessons || 1;
    const percent = Math.round(
      (progress.completedLessonIds.length / total) * 100
    );

    return NextResponse.json({
      completedLessonIds: progress.completedLessonIds,
      lastLessonId: progress.lastLessonId,
      percent,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
