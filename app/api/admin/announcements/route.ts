import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Announcement } from "@/models/Announcement";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";

export async function GET() {
  try {
    await requireAdmin();
    await dbConnect();
    const items = await Announcement.find().sort({ createdAt: -1 }).limit(100);
    return NextResponse.json({ announcements: items });
  } catch (err) {
    return errorResponse(err);
  }
}

const CreateSchema = z.object({
  title: z.string().trim().min(2).max(200),
  body: z.string().trim().min(2).max(10000),
  audience: z.string().default("all"),
  pinned: z.boolean().default(false),
});

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const parsed = CreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    await dbConnect();
    const announcement = await Announcement.create({
      ...parsed.data,
      createdBy: admin.id,
    });
    return NextResponse.json({ announcement }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
