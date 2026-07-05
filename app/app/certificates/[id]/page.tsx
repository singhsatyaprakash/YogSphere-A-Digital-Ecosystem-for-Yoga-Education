import Link from "next/link";
import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { ArrowLeft, Printer } from "lucide-react";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { Certificate } from "@/models/Certificate";
import { Course } from "@/models/Course";
import { User } from "@/models/User";
import { getSettings } from "@/models/Settings";
import { PrintButton } from "@/components/student/PrintButton";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CertificateSheetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();

  const session = await auth();
  if (!session?.user) return null;

  await dbConnect();
  const cert = await Certificate.findById(id);
  if (!cert || cert.status !== "approved") notFound();
  const isOwner = String(cert.userId) === session.user.id;
  if (!isOwner && session.user.role !== "admin") notFound();

  const [course, student, settings] = await Promise.all([
    Course.findById(cert.courseId),
    User.findById(cert.userId),
    getSettings(),
  ]);
  if (!course || !student) notFound();

  return (
    <div className="mx-auto max-w-[820px]">
      <div className="no-print mb-5 flex items-center justify-between">
        <Link
          href="/app/certificates"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted hover:text-navy"
        >
          <ArrowLeft size={15} /> Certificates
        </Link>
        <PrintButton>
          <Printer size={15} /> Print / Save as PDF
        </PrintButton>
      </div>

      {/* Certificate sheet */}
      <div className="rounded-[4px] border-[3px] border-saffron bg-white p-2 shadow-card-lg">
        <div className="border border-sand px-8 py-12 text-center md:px-16">
          <p className="mb-1 text-[20px] font-bold text-navy">
            Hari Om <span className="text-saffron">Online</span>
          </p>
          <p className="mb-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
            {settings.schoolName} · Tapovan, Rishikesh
          </p>

          <p className="mb-2 text-[13px] uppercase tracking-[0.25em] text-ink-muted">
            Certificate of Completion
          </p>
          <div className="mx-auto mb-8 h-[2.5px] w-24 bg-saffron" />

          <p className="mb-2 text-[13px] text-ink-muted">This certifies that</p>
          <p className="mb-2 text-[32px] font-bold text-navy">
            {student.name}
          </p>
          <p className="mb-1 text-[13px] text-ink-muted">
            has successfully completed the
          </p>
          <p className="mb-8 text-[19px] font-bold text-saffron-dark">
            {course.title}
          </p>

          <div className="mx-auto mb-10 flex max-w-[440px] items-center justify-between text-left">
            <span>
              <p className="text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">
                Certificate No.
              </p>
              <p className="text-[13px] font-semibold text-navy">
                {cert.certificateNo}
              </p>
            </span>
            <span>
              <p className="text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">
                Date of Issue
              </p>
              <p className="text-[13px] font-semibold text-navy">
                {cert.approvedAt ? formatDate(cert.approvedAt) : "—"}
              </p>
            </span>
          </div>

          <div className="mx-auto max-w-[240px] border-t border-ink-muted/40 pt-2">
            <p className="text-[13.5px] font-semibold text-navy">
              {settings.certificateSignatoryName || "Hari Om Yoga Vidya School"}
            </p>
            <p className="text-[11px] text-ink-muted">
              {settings.certificateSignatoryTitle || "Director"}
            </p>
          </div>
        </div>
      </div>

      <p className="no-print mt-4 text-center text-[12px] text-ink-muted">
        Verify this certificate with ID {cert.certificateNo} at{" "}
        {settings.supportEmail || "the school"}.
      </p>
    </div>
  );
}
