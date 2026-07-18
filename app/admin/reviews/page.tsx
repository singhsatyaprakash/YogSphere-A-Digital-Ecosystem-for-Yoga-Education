import { dbConnect } from "@/lib/db";
import { Review } from "@/models/Review";
import { serializeReviewAdmin, type AdminReview } from "@/lib/serializers";
import { ReviewsView } from "@/components/admin/ReviewsView";

export const dynamic = "force-dynamic";

const STATUS_WEIGHT: Record<AdminReview["status"], number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
};

export default async function AdminReviewsPage() {
  await dbConnect();
  const docs = await Review.find()
    .populate("userId", "name email")
    .populate("courseId", "title")
    .sort({ createdAt: -1 })
    .limit(500);

  const reviews = docs
    .map(serializeReviewAdmin)
    .sort((a, b) => STATUS_WEIGHT[a.status] - STATUS_WEIGHT[b.status]);

  return <ReviewsView reviews={reviews} />;
}
