import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { serializeCourseAdmin } from "@/lib/serializers";
import { AdminCoursesView } from "@/components/admin/AdminCoursesView";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  await dbConnect();
  const docs = await Course.find().sort({ order: 1, createdAt: 1 });
  const courses = docs.map(serializeCourseAdmin);

  const enrollCounts = await Purchase.aggregate([
    { $match: { status: "completed" } },
    { $group: { _id: "$courseId", count: { $sum: 1 } } },
  ]);
  const countMap: Record<string, number> = {};
  for (const e of enrollCounts) countMap[String(e._id)] = e.count;

  return <AdminCoursesView courses={courses} enrollCounts={countMap} />;
}
