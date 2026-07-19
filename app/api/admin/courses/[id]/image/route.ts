import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { uploadProfileImage, deleteVideo } from "@/lib/s3";
import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_BYTES } from "@/lib/avatar";
import { courseImageKey, isCourseImageKey, courseImageSrc } from "@/lib/course-image";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (!ALLOWED_IMAGE_TYPES[file.type]) {
      return NextResponse.json(
        { error: "Please upload a JPEG, PNG or WebP image" },
        { status: 400 }
      );
    }
    if (file.size > MAX_AVATAR_BYTES) {
      return NextResponse.json(
        { error: "Image must be 4 MB or smaller" },
        { status: 400 }
      );
    }

    await dbConnect();
    const course = await Course.findById(id);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const key = courseImageKey(id, file.type);
    const body = Buffer.from(await file.arrayBuffer());
    await uploadProfileImage(key, file.type, body);

    const previous = course.thumbnailImageKey;
    course.thumbnailImageKey = key;
    await course.save();

    // Best-effort cleanup of the replaced object — never block the response.
    if (isCourseImageKey(previous) && previous !== key) {
      deleteVideo(previous).catch((e) =>
        console.error("Old course image cleanup failed:", e)
      );
    }

    return NextResponse.json({
      ok: true,
      featuredImageSrc: courseImageSrc(id, key),
    });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    await dbConnect();
    const course = await Course.findById(id);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const previous = course.thumbnailImageKey;
    course.thumbnailImageKey = "";
    await course.save();

    if (isCourseImageKey(previous)) {
      deleteVideo(previous).catch((e) =>
        console.error("Course image delete cleanup failed:", e)
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
