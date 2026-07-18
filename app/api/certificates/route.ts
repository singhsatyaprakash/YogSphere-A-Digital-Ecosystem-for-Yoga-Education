import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { dbConnect } from "@/lib/db";
import { Certificate } from "@/models/Certificate";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Progress } from "@/models/Progress";
import { User } from "@/models/User";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { isProfileImageKey } from "@/lib/avatar";

export async function GET() {
  try {
    const user = await requireUser();
    await dbConnect();
    const certificates = await Certificate.find({ userId: user.id }).populate(
      "courseId",
      "title slug level"
    );
    return NextResponse.json({ certificates });
  } catch (err) {
    return errorResponse(err);
  }
}

/** Request a certificate — requires 100% completion of a purchased course. */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const courseId = String(body?.courseId ?? "");
    if (!Types.ObjectId.isValid(courseId)) {
      return NextResponse.json({ error: "Invalid course" }, { status: 400 });
    }

    await dbConnect();

    // A profile photo is required before a certificate can be requested.
    const account = await User.findById(user.id).select("avatarUrl");
    if (!isProfileImageKey(account?.avatarUrl)) {
      return NextResponse.json(
        {
          error:
            "Please upload a profile photo in Settings before requesting your certificate",
        },
        { status: 400 }
      );
    }

    const owned = await Purchase.exists({
      userId: user.id,
      courseId,
      status: "completed",
    });
    if (!owned) {
      return NextResponse.json(
        { error: "You have not purchased this course" },
        { status: 403 }
      );
    }

    const [course, progress] = await Promise.all([
      Course.findById(courseId),
      Progress.findOne({ userId: user.id, courseId }),
    ]);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    const total = course.totalLessons ?? 0;
    const done = progress?.completedLessonIds.length ?? 0;
    if (total === 0 || done < total) {
      return NextResponse.json(
        { error: "Complete all lessons before requesting your certificate" },
        { status: 400 }
      );
    }

    const existing = await Certificate.findOne({ userId: user.id, courseId });
    if (existing) {
      return NextResponse.json(
        { error: "Certificate already requested", certificate: existing },
        { status: 409 }
      );
    }

    const certificate = await Certificate.create({
      userId: user.id,
      courseId,
      status: "pending",
    });
    return NextResponse.json({ certificate }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
