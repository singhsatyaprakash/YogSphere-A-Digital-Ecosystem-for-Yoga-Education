import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Teacher } from "@/models/Teacher";
import { serializeCourseAdmin } from "@/lib/serializers";
import { CourseBuilder } from "@/components/admin/CourseBuilder";

export const dynamic = "force-dynamic";

export default async function CourseBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();

  await dbConnect();
  const [doc, teachers] = await Promise.all([
    Course.findById(id),
    Teacher.find({ isActive: true }).sort({ order: 1, name: 1 }).select("name"),
  ]);
  if (!doc) notFound();

  return (
    <CourseBuilder
      course={serializeCourseAdmin(doc)}
      teacherOptions={teachers.map((t) => ({
        id: String(t._id),
        name: t.name,
      }))}
    />
  );
}
