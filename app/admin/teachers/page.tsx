import { dbConnect } from "@/lib/db";
import { Teacher } from "@/models/Teacher";
import { serializeTeacher } from "@/lib/serializers";
import { TeachersView } from "@/components/admin/TeachersView";

export const dynamic = "force-dynamic";

export default async function AdminTeachersPage() {
  await dbConnect();
  const docs = await Teacher.find().sort({ order: 1, createdAt: -1 });
  return <TeachersView teachers={docs.map(serializeTeacher)} />;
}
