import Link from "next/link";
import {
  AlertCircle,
  Award,
  BookOpen,
  DollarSign,
  TrendingUp,
  Users,
} from "lucide-react";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Certificate } from "@/models/Certificate";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { avatarSrc } from "@/lib/avatar";
import { Pill } from "@/components/ui/Badge";
import { TableWrap, Table, Th, Td } from "@/components/ui/Table";
import { RevenueChart, type RevenuePoint } from "@/components/admin/RevenueChart";
import { formatUSD, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default async function AdminOverviewPage() {
  await dbConnect();

  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalStudents,
    activeCourses,
    pendingCerts,
    revenueAgg,
    monthlyAgg,
    recentPurchases,
    draftCourses,
  ] = await Promise.all([
    User.countDocuments({ role: "student" }),
    Course.countDocuments({ isPublished: true }),
    Certificate.countDocuments({ status: "pending" }),
    Purchase.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: null,
          total: { $sum: "$amountUSD" },
          thisMonth: {
            $sum: {
              $cond: [{ $gte: ["$createdAt", monthStart] }, "$amountUSD", 0],
            },
          },
        },
      },
    ]),
    Purchase.aggregate([
      { $match: { status: "completed", createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } },
          usd: { $sum: "$amountUSD" },
        },
      },
    ]),
    Purchase.find({ status: "completed" })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("userId", "name email avatarUrl")
      .populate("courseId", "title"),
    Course.countDocuments({ isPublished: false }),
  ]);

  const totalRevenue = revenueAgg[0]?.total ?? 0;
  const monthRevenue = revenueAgg[0]?.thisMonth ?? 0;

  const series: RevenuePoint[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const found = monthlyAgg.find(
      (m) => m._id.y === d.getFullYear() && m._id.m === d.getMonth() + 1
    );
    series.push({
      month: MONTHS[d.getMonth()],
      usd: found?.usd ?? 0,
      current: i === 0,
    });
  }

  const kpis = [
    {
      label: "Total Students",
      value: String(totalStudents),
      icon: <Users size={16} />,
      bg: "bg-navy-soft text-navy",
    },
    {
      label: "Revenue (This Month)",
      value: formatUSD(monthRevenue),
      icon: <DollarSign size={16} />,
      bg: "bg-wa-green-soft text-wa-green-dark",
    },
    {
      label: "Total Revenue",
      value: formatUSD(totalRevenue),
      icon: <TrendingUp size={16} />,
      bg: "bg-plum-soft text-plum-dark",
    },
    {
      label: "Published Courses",
      value: String(activeCourses),
      icon: <BookOpen size={16} />,
      bg: "bg-[#e3f0fb] text-[#1e6fb8]",
    },
    {
      label: "Pending Certificates",
      value: String(pendingCerts),
      icon: <Award size={16} />,
      bg: "bg-gold-soft text-gold-dark",
    },
  ];

  const attention = [
    pendingCerts > 0 && {
      text: `${pendingCerts} certificate request${pendingCerts === 1 ? "" : "s"} awaiting approval`,
      href: "/admin/certificates",
      action: "Review",
    },
    draftCourses > 0 && {
      text: `${draftCourses} course${draftCourses === 1 ? " is" : "s are"} still in draft`,
      href: "/admin/courses",
      action: "Open",
    },
  ].filter(Boolean) as { text: string; href: string; action: string }[];

  return (
    <div>
      {/* KPI row */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {kpis.map((k) => (
          <Card key={k.label} className="p-4">
            <span
              className={`mb-2.5 flex size-8 items-center justify-center rounded-[9px] ${k.bg}`}
            >
              {k.icon}
            </span>
            <p className="text-[19px] font-bold leading-tight text-navy">
              {k.value}
            </p>
            <p className="text-[11.5px] text-ink-muted">{k.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Revenue chart */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue — Last 6 Months</CardTitle>
            </CardHeader>
            <CardBody>
              <RevenueChart data={series} />
            </CardBody>
          </Card>

          {/* Recent enrollments */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Enrollments</CardTitle>
              <Link
                href="/admin/payments"
                className="text-[12.5px] font-semibold text-plum-dark hover:underline"
              >
                All payments →
              </Link>
            </CardHeader>
            <CardBody>
              {recentPurchases.length === 0 ? (
                <p className="text-[13px] text-ink-muted">
                  No enrollments yet.
                </p>
              ) : (
                <TableWrap>
                  <Table>
                    <thead>
                      <tr>
                        <Th>Student</Th>
                        <Th>Course</Th>
                        <Th>Amount</Th>
                        <Th>Date</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentPurchases.map((p) => (
                        <tr key={String(p._id)}>
                          <Td>
                            <span className="flex items-center gap-2.5">
                              <Avatar
                                name={p.userId?.name ?? "?"}
                                src={avatarSrc(
                                  String(p.userId?._id ?? ""),
                                  p.userId?.avatarUrl
                                )}
                                size="sm"
                                tone="soft"
                              />
                              <span>
                                <span className="block text-[13px] font-semibold text-navy">
                                  {p.userId?.name ?? "Deleted user"}
                                </span>
                                <span className="text-[11.5px] text-ink-muted">
                                  {p.userId?.email ?? ""}
                                </span>
                              </span>
                            </span>
                          </Td>
                          <Td className="text-[13px]">
                            {p.courseId?.title ?? "Deleted course"}
                          </Td>
                          <Td className="font-semibold text-navy">
                            {formatUSD(p.amountUSD)}
                          </Td>
                          <Td className="text-[12.5px] text-ink-muted">
                            {formatDate(p.createdAt)}
                          </Td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </TableWrap>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Needs attention */}
        <aside>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle size={16} className="text-plum" /> Needs Your
                Attention
              </CardTitle>
            </CardHeader>
            <CardBody className="space-y-3">
              {attention.length === 0 ? (
                <p className="flex items-center gap-2 text-[13px] text-ink-muted">
                  <Pill tone="green">All clear</Pill> Nothing pending right
                  now.
                </p>
              ) : (
                attention.map((a) => (
                  <div
                    key={a.text}
                    className="flex items-center justify-between gap-3 rounded-[10px] border border-sand bg-cream/50 px-3.5 py-3"
                  >
                    <p className="text-[12.5px] font-medium text-ink-soft">
                      {a.text}
                    </p>
                    <Link
                      href={a.href}
                      className="shrink-0 rounded-[8px] bg-navy px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-navy-light"
                    >
                      {a.action}
                    </Link>
                  </div>
                ))
              )}
            </CardBody>
          </Card>
        </aside>
      </div>
    </div>
  );
}
