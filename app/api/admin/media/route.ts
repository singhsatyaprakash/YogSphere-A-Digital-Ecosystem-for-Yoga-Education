import { NextResponse } from "next/server";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { listBucket, createUploadUrl } from "@/lib/s3";

/** List one folder level of the S3 bucket (Browse Library tab). */
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const url = new URL(request.url);
    const prefix = url.searchParams.get("prefix") ?? "";
    const token = url.searchParams.get("token") ?? undefined;
    const result = await listBucket({ prefix, token });
    return NextResponse.json(result);
  } catch (err) {
    return errorResponse(err);
  }
}

/**
 * Issue a presigned PUT URL so the browser can upload a video straight to S3
 * (Upload New tab). The file bytes never pass through this function.
 */
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json().catch(() => null);
    const filename = typeof body?.filename === "string" ? body.filename : "";
    const contentType =
      typeof body?.contentType === "string" ? body.contentType : "";
    const prefix = typeof body?.prefix === "string" ? body.prefix : "";
    if (!contentType.startsWith("video/")) {
      return NextResponse.json(
        { error: "Only video files can be uploaded" },
        { status: 400 }
      );
    }
    const result = await createUploadUrl(filename, contentType, prefix);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
