import { dbConnect } from "@/lib/db";
import { Coupon } from "@/models/Coupon";
import { Course } from "@/models/Course";
import { serializeCoupon } from "@/lib/serializers";
import { CouponsView } from "@/components/admin/CouponsView";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  await dbConnect();
  const [coupons, courses] = await Promise.all([
    Coupon.find().sort({ createdAt: -1 }),
    Course.find().sort({ order: 1 }).select("title"),
  ]);

  return (
    <CouponsView
      coupons={coupons.map(serializeCoupon)}
      courseOptions={courses.map((c) => ({
        id: String(c._id),
        title: c.title,
      }))}
    />
  );
}
