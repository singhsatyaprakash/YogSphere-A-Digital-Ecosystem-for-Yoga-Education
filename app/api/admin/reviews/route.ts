import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { Review } from "@/models/Review";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeReviewAdmin, type AdminReview } from "@/lib/serializers";

// Surface pending reviews first within the "All" view.
const STATUS_WEIGHT: Record<AdminReview["status"], number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
};

export async function GET() {
  try {
    await requireAdmin();
    await dbConnect();
    const docs = await Review.find()
      .populate("userId", "name email")
      .populate("courseId", "title")
      .sort({ createdAt: -1 })
      .limit(500);

    const reviews = docs
      .map(serializeReviewAdmin)
      .sort((a, b) => STATUS_WEIGHT[a.status] - STATUS_WEIGHT[b.status]);

    return NextResponse.json({ reviews });
  } catch (err) {
    return errorResponse(err);
  }
}
