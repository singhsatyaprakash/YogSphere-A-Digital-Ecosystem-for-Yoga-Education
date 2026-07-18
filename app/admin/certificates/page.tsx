import { Award } from "lucide-react";
import { dbConnect } from "@/lib/db";
import { Certificate } from "@/models/Certificate";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { avatarSrc } from "@/lib/avatar";
import { Pill } from "@/components/ui/Badge";
import { TableWrap, Table, Th, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { CertificateActions } from "@/components/admin/CertificateQueue";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  await dbConnect();
  const [pending, issued] = await Promise.all([
    Certificate.find({ status: "pending" })
      .sort({ requestedAt: 1 })
      .populate("userId", "name email avatarUrl")
      .populate("courseId", "title"),
    Certificate.find({ status: "approved" })
      .sort({ approvedAt: -1 })
      .limit(100)
      .populate("userId", "name email avatarUrl")
      .populate("courseId", "title"),
  ]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Pending Approval ({pending.length})</CardTitle>
        </CardHeader>
        <CardBody>
          {pending.length === 0 ? (
            <p className="text-[13px] text-ink-muted">
              No pending requests — students who finish 100% of a course can
              request their certificate.
            </p>
          ) : (
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <Th>Student</Th>
                    <Th>Course</Th>
                    <Th>Requested</Th>
                    <Th>Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map((c) => (
                    <tr key={String(c._id)}>
                      <Td>
                        <span className="flex items-center gap-2.5">
                          <Avatar
                            name={c.userId?.name ?? "?"}
                            src={avatarSrc(
                              String(c.userId?._id ?? ""),
                              c.userId?.avatarUrl
                            )}
                            size="sm"
                            tone="soft"
                          />
                          <span>
                            <span className="block text-[13px] font-semibold text-navy">
                              {c.userId?.name ?? "Deleted user"}
                            </span>
                            <span className="text-[11.5px] text-ink-muted">
                              {c.userId?.email ?? ""}
                            </span>
                          </span>
                        </span>
                      </Td>
                      <Td className="text-[13px]">
                        {c.courseId?.title ?? "Deleted course"}
                      </Td>
                      <Td className="text-[12.5px] text-ink-muted">
                        {formatDate(c.requestedAt)}
                      </Td>
                      <Td>
                        <CertificateActions certId={String(c._id)} />
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Issued Certificates</CardTitle>
        </CardHeader>
        <CardBody>
          {issued.length === 0 ? (
            <EmptyState
              icon={<Award size={28} />}
              title="No certificates issued yet"
              className="border-0"
            />
          ) : (
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <Th>Certificate No.</Th>
                    <Th>Student</Th>
                    <Th>Course</Th>
                    <Th>Issued</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {issued.map((c) => (
                    <tr key={String(c._id)}>
                      <Td className="font-semibold text-navy">
                        {c.certificateNo}
                      </Td>
                      <Td className="text-[13px]">
                        {c.userId?.name ?? "Deleted user"}
                      </Td>
                      <Td className="text-[13px]">
                        {c.courseId?.title ?? "Deleted course"}
                      </Td>
                      <Td className="text-[12.5px] text-ink-muted">
                        {c.approvedAt ? formatDate(c.approvedAt) : "—"}
                      </Td>
                      <Td>
                        <Pill tone="green">Issued</Pill>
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
  );
}
