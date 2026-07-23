import { NextResponse } from "next/server";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { getSignedVideoUrl } from "@/lib/cloudfront";

/**
 * Short-lived signed URL for an arbitrary media key, so the admin UI can read a
 * video's duration before the lesson has been saved.
 *
 * The admin analogue of /api/video/[lessonId]: that route resolves a saved
 * lesson and enforces purchase/preview rules for students, which is no use in
 * the Course Builder where the lesson may not exist yet. Here the key comes
 * straight from the media library listing, so the only gate is requireAdmin().
 */
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const key = new URL(request.url).searchParams.get("key")?.trim() ?? "";
    if (!key || key.endsWith("/")) {
      return NextResponse.json({ error: "Invalid media key" }, { status: 400 });
    }
    return NextResponse.json(
      { url: getSignedVideoUrl(key) },
      { headers: { "cache-control": "private, no-store" } }
    );
  } catch (err) {
    return errorResponse(err);
  }
}
