import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Teacher } from "@/models/Teacher";
import { Course } from "@/models/Course";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeTeacher } from "@/lib/serializers";
import { deleteVideo } from "@/lib/s3";
import { isTeacherImageKey } from "@/lib/teacher-image";

const UpdateTeacherSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  title: z.string().trim().max(160).optional(),
  bio: z.string().trim().max(5000).optional(),
  specialization: z.string().trim().max(200).optional(),
  experienceYears: z.number().int().min(0).max(100).optional().nullable(),
  isActive: z.boolean().optional(),
  order: z.number().int().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    const parsed = UpdateTeacherSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    await dbConnect();
    const teacher = await Teacher.findById(id);
    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const { experienceYears, ...rest } = parsed.data;
    Object.assign(teacher, rest);
    if (experienceYears !== undefined) {
      teacher.experienceYears = experienceYears ?? undefined;
    }
    await teacher.save();

    return NextResponse.json({ teacher: serializeTeacher(teacher) });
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
    const teacher = await Teacher.findByIdAndDelete(id);
    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    // Drop this teacher from every course that referenced them (no dangling refs).
    await Course.updateMany(
      { "teachers.teacherId": id },
      { $pull: { teachers: { teacherId: id } } }
    );

    // Best-effort S3 cleanup — never block the response.
    if (isTeacherImageKey(teacher.profileImageKey)) {
      deleteVideo(teacher.profileImageKey).catch((e) =>
        console.error("Teacher image cleanup failed:", e)
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
