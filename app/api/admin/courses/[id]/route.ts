import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeCourseAdmin } from "@/lib/serializers";

const LessonInput = z.object({
  id: z.string().optional(), // existing lesson _id — preserved so Progress stays valid
  title: z.string().trim().min(1).max(300),
  filePath: z.string().trim().max(1024).optional().nullable(),
  durationSec: z.number().min(0).default(0),
  isFreePreview: z.boolean().default(false),
  description: z.string().max(5000).optional().nullable(),
});

const ModuleInput = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1).max(300),
  lessons: z.array(LessonInput).default([]),
});

const UpdateCourseSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  subtitle: z.string().trim().max(300).optional().nullable(),
  description: z.string().max(20000).optional(),
  category: z.enum(["yttc", "meditation", "ayurveda"]).optional(),
  level: z.string().trim().max(50).optional().nullable(),
  durationLabel: z.string().trim().max(100).optional(),
  priceUSD: z.number().min(0).optional(),
  compareAtPriceUSD: z.number().min(0).optional().nullable(),
  thumbnail: z.string().trim().max(300).optional(),
  features: z.array(z.string().trim().max(300)).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(6).optional(),
  instructor: z
    .object({
      name: z.string().trim().max(120).default(""),
      title: z.string().trim().max(120).optional().nullable(),
    })
    .optional(),
  teachers: z
    .array(
      z.object({
        teacherId: z
          .string()
          .refine((v) => Types.ObjectId.isValid(v), "Invalid teacher"),
        topic: z.string().trim().max(200).optional().default(""),
      })
    )
    .max(20)
    .optional(),
  isPublished: z.boolean().optional(),
  order: z.number().optional(),
  modules: z.array(ModuleInput).optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    await dbConnect();
    const course = await Course.findById(id);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    return NextResponse.json({ course: serializeCourseAdmin(course) });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = UpdateCourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    await dbConnect();
    const course = await Course.findById(id);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const { modules, ...meta } = parsed.data;
    Object.assign(course, meta);

    if (modules) {
      course.modules = modules.map((m, mi) => ({
        _id: m.id && Types.ObjectId.isValid(m.id) ? new Types.ObjectId(m.id) : new Types.ObjectId(),
        title: m.title,
        order: mi,
        lessons: m.lessons.map((l, li) => ({
          _id:
            l.id && Types.ObjectId.isValid(l.id)
              ? new Types.ObjectId(l.id)
              : new Types.ObjectId(),
          title: l.title,
          order: li,
          filePath: l.filePath ?? undefined,
          durationSec: l.durationSec ?? 0,
          isFreePreview: l.isFreePreview ?? false,
          description: l.description ?? undefined,
        })),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      })) as any;
    }

    await course.save();
    return NextResponse.json({ course: serializeCourseAdmin(course) });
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
    await dbConnect();
    const course = await Course.findByIdAndDelete(id);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
