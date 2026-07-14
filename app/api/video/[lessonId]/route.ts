import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { getSignedVideoUrl } from "@/lib/cloudfront";

/**
 * Enrollment-gated video access.
 * Verifies the viewer may watch this lesson, then 302-redirects to a short-lived
 * CloudFront signed URL. The signed URL (and the S3 key behind it) is generated
 * per-request and never persisted; direct CloudFront access without it is denied.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  const { lessonId } = await params;
  if (!Types.ObjectId.isValid(lessonId)) {
    return NextResponse.json({ error: "Invalid lesson" }, { status: 400 });
  }

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  await dbConnect();
  const course = await Course.findOne(
    { "modules.lessons._id": lessonId },
    { "modules.$": 1 }
  );
  if (!course) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const lesson = course.modules[0]?.lessons.find(
    (l: { _id: unknown }) => String(l._id) === lessonId
  );
  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const isAdmin = session.user.role === "admin";
  if (!lesson.isFreePreview && !isAdmin) {
    const owned = await Purchase.exists({
      userId: session.user.id,
      courseId: course._id,
      status: "completed",
    });
    if (!owned) {
      return NextResponse.json(
        { error: "You have not purchased this course" },
        { status: 403 }
      );
    }
  }

  if (!lesson.filePath) {
    return NextResponse.json(
      { error: "This lesson has no video yet" },
      { status: 404 }
    );
  }

  const signedUrl = getSignedVideoUrl(lesson.filePath);
  return new Response(null, {
    status: 302,
    headers: {
      Location: signedUrl,
      "cache-control": "private, no-store",
    },
  });
}
