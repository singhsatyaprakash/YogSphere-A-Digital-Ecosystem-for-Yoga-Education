import { dbConnect } from "@/lib/db";
import { Batch } from "@/models/Batch";
import { Course } from "@/models/Course";
import { BatchesView, type BatchItem } from "@/components/admin/BatchesView";

export const dynamic = "force-dynamic";

export default async function AdminBatchesPage() {
  await dbConnect();
  const [batches, courses] = await Promise.all([
    Batch.find().sort({ startDate: -1 }).populate("courseId", "title"),
    Course.find().sort({ order: 1 }).select("title"),
  ]);

  const items: BatchItem[] = batches.map((b) => ({
    id: String(b._id),
    name: b.name,
    courseTitle: b.courseId?.title ?? "Deleted course",
    startDate: b.startDate.toISOString(),
    endDate: b.endDate ? b.endDate.toISOString() : null,
    studentCount: b.studentIds?.length ?? 0,
  }));

  return (
    <BatchesView
      batches={items}
      courseOptions={courses.map((c) => ({
        id: String(c._id),
        title: c.title,
      }))}
    />
  );
}
