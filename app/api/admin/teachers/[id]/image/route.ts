import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Teacher } from "@/models/Teacher";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { uploadProfileImage, deleteVideo } from "@/lib/s3";
import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_BYTES } from "@/lib/avatar";
import { teacherImageKey, isTeacherImageKey, teacherImageSrc } from "@/lib/teacher-image";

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
    const teacher = await Teacher.findById(id);
    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const key = teacherImageKey(id, file.type);
    const body = Buffer.from(await file.arrayBuffer());
    await uploadProfileImage(key, file.type, body);

    const previous = teacher.profileImageKey;
    teacher.profileImageKey = key;
    await teacher.save();

    // Best-effort cleanup of the replaced object — never block the response.
    if (isTeacherImageKey(previous) && previous !== key) {
      deleteVideo(previous).catch((e) =>
        console.error("Old teacher image cleanup failed:", e)
      );
    }

    return NextResponse.json({ ok: true, imageSrc: teacherImageSrc(id, key) });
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
    const teacher = await Teacher.findById(id);
    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const previous = teacher.profileImageKey;
    teacher.profileImageKey = "";
    await teacher.save();

    if (isTeacherImageKey(previous)) {
      deleteVideo(previous).catch((e) =>
        console.error("Teacher image delete cleanup failed:", e)
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
