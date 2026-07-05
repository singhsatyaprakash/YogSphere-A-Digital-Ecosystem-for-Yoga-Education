import { NextResponse } from "next/server";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { listMedia, uploadMedia } from "@/lib/wordpress";

export const maxDuration = 300;

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const url = new URL(request.url);
    const search = url.searchParams.get("search") ?? "";
    const page = Number(url.searchParams.get("page") ?? 1);
    const result = await listMedia({ search, page });
    return NextResponse.json(result);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (!file.type.startsWith("video/")) {
      return NextResponse.json(
        { error: "Only video files can be uploaded" },
        { status: 400 }
      );
    }
    const media = await uploadMedia(file);
    return NextResponse.json({ media }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
