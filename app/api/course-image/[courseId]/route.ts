import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { errorResponse } from "@/lib/auth-helpers";
import { getProfileImageObject } from "@/lib/s3";
import { isCourseImageKey } from "@/lib/course-image";

/**
 * Streams a course's featured image from the private S3 bucket. PUBLIC (no auth)
 * because course images are shown on public home/courses pages to logged-out
 * visitors. The URL is stable and non-expiring; cache-busting is handled by the
 * `?v=` the caller appends (see courseImageSrc), so it may be cached immutably.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    if (!Types.ObjectId.isValid(courseId)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    await dbConnect();
    const course = await Course.findById(courseId).select("thumbnailImageKey");
    if (!course || !isCourseImageKey(course.thumbnailImageKey)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { body, contentType } = await getProfileImageObject(
      course.thumbnailImageKey
    );
    return new NextResponse(body, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    return errorResponse(err);
  }
}
