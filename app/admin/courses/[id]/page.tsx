import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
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
  const doc = await Course.findById(id);
  if (!doc) notFound();

  return <CourseBuilder course={serializeCourseAdmin(doc)} />;
}
