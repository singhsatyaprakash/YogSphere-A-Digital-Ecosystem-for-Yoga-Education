import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { getProfileImageObject } from "@/lib/s3";
import { isProfileImageKey } from "@/lib/avatar";

/**
 * Streams a student's profile image from the private S3 bucket. The URL is
 * stable and non-expiring; cache-busting is handled by the `?v=` the caller
 * appends (see avatarSrc), so the object may be cached immutably. Any signed-in
 * user may fetch (admins render students' photos); avatars aren't sensitive.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await requireUser();
    const { userId } = await params;
    if (!Types.ObjectId.isValid(userId)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findById(userId).select("avatarUrl");
    if (!user || !isProfileImageKey(user.avatarUrl)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { body, contentType } = await getProfileImageObject(user.avatarUrl);
    return new NextResponse(body, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    return errorResponse(err);
  }
}
