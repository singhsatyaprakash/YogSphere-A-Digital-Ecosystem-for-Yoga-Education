import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { uploadProfileImage, deleteVideo } from "@/lib/s3";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_AVATAR_BYTES,
  isProfileImageKey,
  profileImageKey,
  avatarSrc,
} from "@/lib/avatar";

export async function POST(request: Request) {
  try {
    const sessionUser = await requireUser();

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (!ALLOWED_IMAGE_TYPES[file.type]) {
      return NextResponse.json(
        { error: "Please upload a JPEG, PNG or WebP image" },
        { status: 400 }
      );
    }
    if (file.size > MAX_AVATAR_BYTES) {
      return NextResponse.json(
        { error: "Image must be 4 MB or smaller" },
        { status: 400 }
      );
    }

    const key = profileImageKey(sessionUser.id, file.type);
    const body = Buffer.from(await file.arrayBuffer());
    await uploadProfileImage(key, file.type, body);

    await dbConnect();
    const user = await User.findById(sessionUser.id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const previous = user.avatarUrl;
    user.avatarUrl = key;
    await user.save();

    // Best-effort cleanup of the replaced object — never block the response.
    if (isProfileImageKey(previous) && previous !== key) {
      deleteVideo(previous).catch((e) =>
        console.error("Old avatar cleanup failed:", e)
      );
    }

    return NextResponse.json({ ok: true, avatarUrl: avatarSrc(sessionUser.id, key) });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE() {
  try {
    const sessionUser = await requireUser();
    await dbConnect();
    const user = await User.findById(sessionUser.id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const previous = user.avatarUrl;
    user.avatarUrl = "";
    await user.save();

    if (isProfileImageKey(previous)) {
      deleteVideo(previous).catch((e) =>
        console.error("Avatar delete cleanup failed:", e)
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
