import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Teacher } from "@/models/Teacher";
import { errorResponse } from "@/lib/auth-helpers";
import { getProfileImageObject } from "@/lib/s3";
import { isTeacherImageKey } from "@/lib/teacher-image";

/**
 * Streams a teacher's profile photo from the private S3 bucket. PUBLIC (no auth)
 * because teacher photos are shown on public course pages to logged-out visitors.
 * The URL is stable and non-expiring; cache-busting is handled by the `?v=` the
 * caller appends (see teacherImageSrc), so the object may be cached immutably.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ teacherId: string }> }
) {
  try {
    const { teacherId } = await params;
    if (!Types.ObjectId.isValid(teacherId)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    await dbConnect();
    const teacher = await Teacher.findById(teacherId).select("profileImageKey");
    if (!teacher || !isTeacherImageKey(teacher.profileImageKey)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { body, contentType } = await getProfileImageObject(
      teacher.profileImageKey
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
