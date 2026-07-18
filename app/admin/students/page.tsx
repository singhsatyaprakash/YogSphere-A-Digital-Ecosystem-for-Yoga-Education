import { Users } from "lucide-react";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { Purchase } from "@/models/Purchase";
import { Progress } from "@/models/Progress";
import { Card, CardBody } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { avatarSrc } from "@/lib/avatar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TableWrap, Table, Th, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  await dbConnect();
  const filter: Record<string, unknown> = { role: "student" };
  if (query) {
    filter.$or = [
      { name: { $regex: query, $options: "i" } },
      { email: { $regex: query, $options: "i" } },
    ];
  }
  const students = await User.find(filter).sort({ createdAt: -1 }).limit(200);
  const studentIds = students.map((s) => s._id);

  const [purchases, progresses] = await Promise.all([
    Purchase.find({ userId: { $in: studentIds }, status: "completed" }).populate(
      "courseId",
      "title totalLessons"
    ),
    Progress.find({ userId: { $in: studentIds } }),
  ]);

  const byStudent = new Map<
    string,
    { courses: string[]; totalLessons: number; done: number }
  >();
  for (const p of purchases) {
    const key = String(p.userId);
    const entry = byStudent.get(key) ?? { courses: [], totalLessons: 0, done: 0 };
    if (p.courseId) {
      entry.courses.push(p.courseId.title);
      entry.totalLessons += p.courseId.totalLessons ?? 0;
    }
    byStudent.set(key, entry);
  }
  for (const pr of progresses) {
    const key = String(pr.userId);
    const entry = byStudent.get(key);
    if (entry) entry.done += pr.completedLessonIds.length;
  }

  return (
    <div>
      <form className="mb-5 max-w-sm" method="GET">
        <Input
          name="q"
          defaultValue={query}
          placeholder="Search by name or email… (press Enter)"
        />
      </form>

      {students.length === 0 ? (
        <EmptyState
          icon={<Users size={28} />}
          title={query ? "No students match your search" : "No students yet"}
          description={
            query
              ? "Try a different name or email."
              : "Students appear here as soon as they register on the site."
          }
        />
      ) : (
        <Card>
          <CardBody className="pt-5">
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <Th>Student</Th>
                    <Th>Courses</Th>
                    <Th>Progress</Th>
                    <Th>Joined</Th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => {
                    const info = byStudent.get(String(s._id));
                    const percent = info?.totalLessons
                      ? Math.round((info.done / info.totalLessons) * 100)
                      : 0;
                    return (
                      <tr key={String(s._id)}>
                        <Td>
                          <span className="flex items-center gap-2.5">
                            <Avatar
                              name={s.name}
                              src={avatarSrc(String(s._id), s.avatarUrl)}
                              size="sm"
                              tone="soft"
                            />
                            <span>
                              <span className="block text-[13px] font-semibold text-navy">
                                {s.name}
                              </span>
                              <span className="text-[11.5px] text-ink-muted">
                                {s.email}
                              </span>
                            </span>
                          </span>
                        </Td>
                        <Td className="max-w-[260px]">
                          {info && info.courses.length > 0 ? (
                            <span className="block truncate text-[12.5px]">
                              {info.courses.join(", ")}
                            </span>
                          ) : (
                            <span className="text-[12px] text-ink-muted">
                              Not enrolled
                            </span>
                          )}
                        </Td>
                        <Td className="min-w-[140px]">
                          {info && info.totalLessons > 0 ? (
                            <span className="flex items-center gap-2.5">
                              <ProgressBar
                                percent={percent}
                                className="w-[90px]"
                              />
                              <span className="text-[12px] font-semibold text-navy">
                                {percent}%
                              </span>
                            </span>
                          ) : (
                            <span className="text-[12px] text-ink-muted">—</span>
                          )}
                        </Td>
                        <Td className="text-[12.5px] text-ink-muted">
                          {formatDate(s.createdAt)}
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </TableWrap>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
