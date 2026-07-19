import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Teacher } from "@/models/Teacher";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeTeacher } from "@/lib/serializers";

export async function GET() {
  try {
    await requireAdmin();
    await dbConnect();
    const docs = await Teacher.find().sort({ order: 1, createdAt: -1 });
    return NextResponse.json({ teachers: docs.map(serializeTeacher) });
  } catch (err) {
    return errorResponse(err);
  }
}

const CreateTeacherSchema = z.object({
  name: z.string().trim().min(2).max(120),
  title: z.string().trim().max(160).optional(),
  bio: z.string().trim().max(5000).optional(),
  specialization: z.string().trim().max(200).optional(),
  experienceYears: z.number().int().min(0).max(100).optional().nullable(),
  isActive: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const parsed = CreateTeacherSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    await dbConnect();
    const count = await Teacher.countDocuments();
    const { experienceYears, ...rest } = parsed.data;
    const teacher = await Teacher.create({
      ...rest,
      experienceYears: experienceYears ?? undefined,
      order: count,
    });
    return NextResponse.json(
      { teacher: serializeTeacher(teacher) },
      { status: 201 }
    );
  } catch (err) {
    return errorResponse(err);
  }
}
