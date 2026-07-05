import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { getMedia, fetchVideoStream } from "@/lib/wordpress";

export const maxDuration = 300;

/**
 * Enrollment-gated video streaming.
 * Proxies the WordPress media file, forwarding Range headers so the
 * <video> element can seek. The WP URL itself is never exposed.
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

  let videoUrl: string | undefined = lesson.videoUrl ?? undefined;
  if (!videoUrl && lesson.wpMediaId) {
    try {
      videoUrl = (await getMedia(lesson.wpMediaId)).sourceUrl;
    } catch {
      videoUrl = undefined;
    }
  }
  if (!videoUrl) {
    return NextResponse.json(
      { error: "This lesson has no video yet" },
      { status: 404 }
    );
  }

  const upstream = await fetchVideoStream(
    videoUrl,
    request.headers.get("range")
  );
  if (!upstream.ok && upstream.status !== 206) {
    return NextResponse.json(
      { error: "Video source unavailable" },
      { status: 502 }
    );
  }

  const headers = new Headers();
  for (const name of [
    "content-type",
    "content-length",
    "content-range",
    "accept-ranges",
  ]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (!headers.has("accept-ranges")) headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "private, no-store");

  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  });
}
