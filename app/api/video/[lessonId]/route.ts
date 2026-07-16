import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { getSignedVideoUrl } from "@/lib/cloudfront";

/**
 * Video access with a public free-preview carve-out.
 * A lesson marked `isFreePreview` on a *published* course streams to anyone (no
 * login) — that's the marketing preview. Every other lesson stays gated: an
 * authenticated session is required, and paid lessons need a completed purchase
 * (admins bypass). Either way we 302-redirect to a short-lived CloudFront signed
 * URL, generated per-request and never persisted.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  const { lessonId } = await params;
  if (!Types.ObjectId.isValid(lessonId)) {
    return NextResponse.json({ error: "Invalid lesson" }, { status: 400 });
  }

  await dbConnect();
  const course = await Course.findOne(
    { "modules.lessons._id": lessonId },
    { "modules.$": 1, isPublished: 1 }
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

  // Published free previews are public. Everything else keeps the auth gate:
  // any signed-in user may watch a preview; paid lessons require ownership.
  const isPublicPreview = lesson.isFreePreview && course.isPublished;
  if (!isPublicPreview) {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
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
