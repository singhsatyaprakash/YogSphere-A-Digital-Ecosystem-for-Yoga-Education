import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Review } from "@/models/Review";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeReviewAdmin } from "@/lib/serializers";

const PatchSchema = z.object({
  action: z.enum(["approve", "reject"]),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    const parsed = PatchSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    await dbConnect();
    const review = await Review.findById(id)
      .populate("userId", "name email")
      .populate("courseId", "title");
    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    review.status = parsed.data.action === "approve" ? "approved" : "rejected";
    review.moderatedBy = admin.id;
    review.moderatedAt = new Date();
    await review.save();

    return NextResponse.json({ review: serializeReviewAdmin(review) });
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
    await Review.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
