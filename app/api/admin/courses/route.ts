import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeCourseAdmin } from "@/lib/serializers";

export async function GET() {
  try {
    await requireAdmin();
    await dbConnect();
    const docs = await Course.find().sort({ order: 1, createdAt: 1 });
    return NextResponse.json({ courses: docs.map(serializeCourseAdmin) });
  } catch (err) {
    return errorResponse(err);
  }
}

const CreateCourseSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be kebab-case")
    .max(100),
  subtitle: z.string().trim().max(300).optional(),
  category: z.enum(["yttc", "meditation", "ayurveda"]).default("yttc"),
  level: z.string().trim().max(50).optional(),
  durationLabel: z.string().trim().max(100).optional(),
  priceUSD: z.number().min(0),
  thumbnail: z.string().trim().max(300).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(6).optional(),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = CreateCourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    await dbConnect();
    const exists = await Course.findOne({ slug: parsed.data.slug });
    if (exists) {
      return NextResponse.json(
        { error: "A course with this slug already exists" },
        { status: 409 }
      );
    }

    const count = await Course.countDocuments();
    const course = await Course.create({
      ...parsed.data,
      order: count,
      isPublished: false,
      modules: [],
    });
    return NextResponse.json(
      { course: serializeCourseAdmin(course) },
      { status: 201 }
    );
  } catch (err) {
    return errorResponse(err);
  }
}
