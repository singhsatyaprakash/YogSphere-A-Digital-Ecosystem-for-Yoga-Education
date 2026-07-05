import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Certificate } from "@/models/Certificate";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";

async function nextCertificateNo(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `HO-${year}-`;
  const last = await Certificate.findOne({
    certificateNo: { $regex: `^${prefix}` },
  })
    .sort({ certificateNo: -1 })
    .select("certificateNo");
  const lastSeq = last?.certificateNo
    ? Number(last.certificateNo.slice(prefix.length))
    : 0;
  return prefix + String(lastSeq + 1).padStart(4, "0");
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    const body = await request.json().catch(() => ({}));
    const action = body?.action;
    if (action !== "approve" && action !== "reject") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    await dbConnect();
    const cert = await Certificate.findById(id);
    if (!cert) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (cert.status !== "pending") {
      return NextResponse.json(
        { error: "Certificate already processed" },
        { status: 409 }
      );
    }

    if (action === "approve") {
      cert.status = "approved";
      cert.certificateNo = await nextCertificateNo();
      cert.approvedAt = new Date();
      cert.approvedBy = admin.id;
    } else {
      cert.status = "rejected";
    }
    await cert.save();
    return NextResponse.json({ certificate: cert });
  } catch (err) {
    return errorResponse(err);
  }
}
