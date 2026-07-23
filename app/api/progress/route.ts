import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { Purchase } from "@/models/Purchase";
import { Progress } from "@/models/Progress";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { serializeLessonWatch } from "@/lib/serializers";
import {
  LESSON_COMPLETE_PERCENT,
  meetsCompletionThreshold,
} from "@/lib/lesson-progress";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const courseId = url.searchParams.get("courseId") ?? "";
    if (!Types.ObjectId.isValid(courseId)) {
      return NextResponse.json({ error: "Invalid course" }, { status: 400 });
    }
    await dbConnect();
    const progress = await Progress.findOne({ userId: user.id, courseId });
    return NextResponse.json({
      completedLessonIds: progress?.completedLessonIds ?? [],
      lastLessonId: progress?.lastLessonId ?? null,
      lessonWatch: serializeLessonWatch(progress),
    });
  } catch (err) {
    return errorResponse(err);
  }
}

const PostSchema = z.object({
  courseId: z.string(),
  lessonId: z.string(),
  /** Cumulative media seconds watched for this lesson — absolute, not a delta. */
  watchedSec: z.number().min(0).optional(),
  /** Playhead position at flush time, so the next visit can resume there. */
  lastPositionSec: z.number().min(0).optional(),
  /** Manual completion. Honoured ONLY for lessons with no measurable runtime. */
  complete: z.boolean().optional(),
  /** Just opening a lesson updates lastLessonId without recording watch time. */
  touchOnly: z.boolean().default(false),
});

/** Minimal shape read off the Course doc — only the runtime is needed here. */
interface RawLesson {
  _id: unknown;
  durationSec?: number;
}
interface RawModule {
  lessons?: RawLesson[];
}

/**
 * Records watch time and decides completion.
 *
 * The server is the authority: it reads the lesson's own runtime and adds the
 * lesson to `completedLessonIds` only once the accumulated watch time crosses the
 * threshold, so a hand-crafted request can't claim a lesson nobody watched.
 * Completion latches — there is deliberately no path that removes an id.
 */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const parsed = PostSchema.safeParse(body);
    if (!parsed.success || !Types.ObjectId.isValid(parsed.data.courseId)) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const {
      courseId,
      lessonId,
      watchedSec,
      lastPositionSec,
      complete,
      touchOnly,
    } = parsed.data;

    await dbConnect();

    const course = await Course.findOne({
      _id: courseId,
      "modules.lessons._id": lessonId,
    });
    if (!course) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const owned = await Purchase.exists({
      userId: user.id,
      courseId,
      status: "completed",
    });
    if (!owned && user.role !== "admin") {
      return NextResponse.json(
        { error: "You have not purchased this course" },
        { status: 403 }
      );
    }

    const modules: RawModule[] = course.modules ?? [];
    const lesson = modules
      .flatMap((m) => m.lessons ?? [])
      .find((l) => String(l._id) === lessonId);
    const durationSec = Number(lesson?.durationSec) || 0;

    // A lesson whose runtime we can't measure — no video, or a duration the admin
    // never detected — has nothing to gate on, so the player offers a manual
    // button for it. Anything with a runtime must be earned by watching.
    if (complete && durationSec > 0) {
      return NextResponse.json(
        { error: `Watch ${LESSON_COMPLETE_PERCENT}% of this lesson to complete it` },
        { status: 400 }
      );
    }

    const watchPath = `lessonWatch.${lessonId}`;
    let update: Record<string, unknown>;

    if (touchOnly) {
      update = { $set: { lastLessonId: lessonId } };
    } else if (complete) {
      update = {
        $addToSet: { completedLessonIds: lessonId },
        $set: { lastLessonId: lessonId },
      };
    } else {
      // Clamp before storing so a spoofed payload can't park a nonsense figure in
      // the record. `$max` keeps the merge monotonic across tabs and retries — a
      // dropped heartbeat is harmless because the next one carries the same
      // absolute total, and an out-of-order one can never walk the count back.
      const cap = durationSec || Infinity;
      const clamped = Math.min(Math.max(watchedSec ?? 0, 0), cap);
      const position = Math.min(Math.max(lastPositionSec ?? 0, 0), cap);
      update = {
        $max: { [`${watchPath}.watchedSec`]: clamped },
        $set: {
          lastLessonId: lessonId,
          [`${watchPath}.lastPositionSec`]: position,
        },
      };
    }

    let progress = await Progress.findOneAndUpdate(
      { userId: user.id, courseId },
      update,
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    // Judged on the *merged* total, never on what the client claimed. Safe to read
    // the post-update doc here: the watch branch above doesn't touch
    // `completedLessonIds`, so this still reflects the state before this request.
    // `justCompleted` covers the watch-earned case only — the manual branch has
    // already given the student direct feedback by way of their own click.
    const mergedWatchedSec =
      Number(progress.lessonWatch?.get(lessonId)?.watchedSec) || 0;
    const justCompleted =
      !touchOnly &&
      !complete &&
      !progress.completedLessonIds.includes(lessonId) &&
      meetsCompletionThreshold(mergedWatchedSec, durationSec);

    if (justCompleted) {
      progress = await Progress.findOneAndUpdate(
        { userId: user.id, courseId },
        { $addToSet: { completedLessonIds: lessonId } },
        { returnDocument: "after" }
      );
    }

    const total = course.totalLessons || 1;
    const percent = Math.round(
      (progress.completedLessonIds.length / total) * 100
    );

    return NextResponse.json({
      completedLessonIds: progress.completedLessonIds,
      lastLessonId: progress.lastLessonId,
      lessonWatch: serializeLessonWatch(progress),
      percent,
      justCompleted,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
