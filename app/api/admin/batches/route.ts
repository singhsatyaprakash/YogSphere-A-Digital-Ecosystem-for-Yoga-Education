import { NextResponse } from "next/server";
import { z } from "zod";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Batch } from "@/models/Batch";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";

export async function GET() {
  try {
    await requireAdmin();
    await dbConnect();
    const batches = await Batch.find()
      .sort({ startDate: -1 })
      .populate("courseId", "title slug");
    return NextResponse.json({ batches });
  } catch (err) {
    return errorResponse(err);
  }
}

const CreateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  courseId: z.string().refine(Types.ObjectId.isValid, "Invalid course"),
  startDate: z.string(),
  endDate: z.string().optional().nullable(),
  notes: z.string().max(2000).optional(),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = CreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    await dbConnect();
    const batch = await Batch.create({
      name: parsed.data.name,
      courseId: parsed.data.courseId,
      startDate: new Date(parsed.data.startDate),
      endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : undefined,
      notes: parsed.data.notes,
    });
    return NextResponse.json({ batch }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
