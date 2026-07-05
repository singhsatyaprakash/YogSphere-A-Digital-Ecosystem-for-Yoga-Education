import { dbConnect } from "@/lib/db";
import { Announcement } from "@/models/Announcement";
import { Course } from "@/models/Course";
import {
  AnnouncementsView,
  type AnnouncementItem,
} from "@/components/admin/AnnouncementsView";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage() {
  await dbConnect();
  const [announcements, courses] = await Promise.all([
    Announcement.find().sort({ createdAt: -1 }).limit(100),
    Course.find().sort({ order: 1 }).select("title"),
  ]);

  const items: AnnouncementItem[] = announcements.map((a) => ({
    id: String(a._id),
    title: a.title,
    body: a.body,
    audience: a.audience,
    pinned: a.pinned,
    createdAt: a.createdAt.toISOString(),
  }));

  return (
    <AnnouncementsView
      announcements={items}
      courseOptions={courses.map((c) => ({
        id: String(c._id),
        title: c.title,
      }))}
    />
  );
}
