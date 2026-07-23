"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  Lock,
  PlayCircle,
} from "lucide-react";
import { cn, formatDuration } from "@/lib/utils";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { useToast } from "@/components/ui/Toast";
import { ReviewPrompt } from "@/components/student/ReviewPrompt";
import {
  LESSON_COMPLETE_PERCENT,
  watchedPercent,
  type LessonWatch,
} from "@/lib/lesson-progress";
import type { PublicCourse, PublicLesson } from "@/lib/serializers";

// Stable no-op subscription for a "have we hydrated yet?" snapshot.
const subscribeNoop = () => () => {};

/** How often accumulated watch time is pushed to the server while playing. */
const FLUSH_INTERVAL_MS = 15_000;

export function CoursePlayer({
  course,
  owned,
  initialCompleted,
  initialLastLessonId,
  initialLessonWatch = {},
  hasReview = false,
}: {
  course: PublicCourse;
  owned: boolean;
  initialCompleted: string[];
  initialLastLessonId: string | null;
  initialLessonWatch?: Record<string, LessonWatch>;
  hasReview?: boolean;
}) {
  const { toast } = useToast();

  const allLessons = useMemo(
    () => course.modules.flatMap((m) => m.lessons),
    [course]
  );

  const playable = (l: PublicLesson) => owned || l.isFreePreview;

  const firstPlayable =
    (initialLastLessonId &&
      allLessons.find((l) => l.id === initialLastLessonId && playable(l))) ||
    allLessons.find(playable) ||
    null;

  const [currentId, setCurrentId] = useState<string | null>(
    firstPlayable?.id ?? null
  );
  const [completed, setCompleted] = useState<Set<string>>(
    new Set(initialCompleted)
  );
  const [openModules, setOpenModules] = useState<Set<string>>(() => {
    const containing = course.modules.find((m) =>
      m.lessons.some((l) => l.id === firstPlayable?.id)
    );
    return new Set(containing ? [containing.id] : course.modules[0] ? [course.modules[0].id] : []);
  });

  /* ------------------------------------------------------------------ *
   * Watch tracking
   *
   * A lesson is earned by watching LESSON_COMPLETE_PERCENT of it, and the
   * server has the final say — see app/api/progress/route.ts. Here we only
   * accumulate the media seconds the player reports as genuine playback and
   * push the running total on a heartbeat. Totals live in refs because the
   * player reports ~4x a second; state is touched only when the displayed
   * percentage actually moves.
   * ------------------------------------------------------------------ */

  const watchedRef = useRef<Map<string, number>>(
    new Map(
      Object.entries(initialLessonWatch).map(([id, w]) => [id, w.watchedSec])
    )
  );
  const positionRef = useRef<Map<string, number>>(
    new Map(
      Object.entries(initialLessonWatch).map(([id, w]) => [id, w.lastPositionSec])
    )
  );
  /** Lesson holding watch time that hasn't reached the server yet, if any. */
  const pendingRef = useRef<string | null>(null);
  const [watchedSecs, setWatchedSecs] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      Object.entries(initialLessonWatch).map(([id, w]) => [id, w.watchedSec])
    )
  );
  /**
   * Render-safe mirror of `positionRef`, feeding the player's `startAt`. Kept
   * separate because the ref moves several times a second while the resume point
   * only needs to be current when a lesson is (re)opened — so this is refreshed
   * on the way out of a lesson, not on every frame of playback.
   */
  const [resumeAt, setResumeAt] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      Object.entries(initialLessonWatch).map(([id, w]) => [id, w.lastPositionSec])
    )
  );

  const current = allLessons.find((l) => l.id === currentId) ?? null;
  const percent = course.totalLessons
    ? Math.round((completed.size / course.totalLessons) * 100)
    : 0;

  const lessonPercent = useCallback(
    (lesson: PublicLesson) =>
      watchedPercent(watchedSecs[lesson.id] ?? 0, lesson.durationSec),
    [watchedSecs]
  );

  // Review prompt at the halfway mark.
  const dismissKey = `hariom.review-dismissed.${course.id}`;
  const [reviewed, setReviewed] = useState(hasReview);
  const [dismissed, setDismissed] = useState(
    () => typeof window !== "undefined" && localStorage.getItem(dismissKey) === "1"
  );

  // Gate on hydration so the modal never opens during SSR (localStorage is
  // client-only); after mount `reviewOpen` derives itself — it shows once the
  // learner is past 50%, and both closing paths (dismiss/submit) latch it shut.
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const reviewOpen =
    hydrated && owned && !reviewed && !dismissed && percent >= 50;

  function dismissReview() {
    setDismissed(true);
    if (typeof window !== "undefined") localStorage.setItem(dismissKey, "1");
  }

  /** Posts to /api/progress and folds the authoritative response back in. */
  const postProgress = useCallback(
    async (
      payload: Record<string, unknown>,
      opts?: { keepalive?: boolean }
    ) => {
      if (!owned) return; // previews don't record progress
      try {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId: course.id, ...payload }),
          keepalive: opts?.keepalive,
        });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.completedLessonIds)) {
          setCompleted(new Set<string>(data.completedLessonIds));
        }
        if (data.justCompleted) toast("Lesson complete ✓");
      } catch {
        // Progress is best-effort: every flush carries the absolute total, so a
        // lost request costs nothing — the next one supersedes it.
      }
    },
    [course.id, owned, toast]
  );

  /** Pushes the running total for whichever lesson has unflushed seconds. */
  const flushWatch = useCallback(
    (opts?: { keepalive?: boolean }) => {
      const lessonId = pendingRef.current;
      if (!lessonId) return;
      pendingRef.current = null; // synchronous, so concurrent calls can't double-post
      void postProgress(
        {
          lessonId,
          watchedSec: watchedRef.current.get(lessonId) ?? 0,
          lastPositionSec: positionRef.current.get(lessonId) ?? 0,
        },
        opts
      );
    },
    [postProgress]
  );

  function handleWatch(
    lesson: PublicLesson,
    info: { watchedDeltaSec: number; currentTime: number }
  ) {
    if (!owned) return;
    const prev = watchedRef.current.get(lesson.id) ?? 0;
    const next = Math.min(
      prev + info.watchedDeltaSec,
      lesson.durationSec || Infinity
    );
    watchedRef.current.set(lesson.id, next);
    positionRef.current.set(lesson.id, info.currentTime);
    pendingRef.current = lesson.id;
    // Re-render only when the number on screen would actually change.
    if (
      watchedPercent(next, lesson.durationSec) !==
      watchedPercent(prev, lesson.durationSec)
    ) {
      setWatchedSecs((m) => ({ ...m, [lesson.id]: next }));
    }
  }

  // Heartbeat while a lesson is open.
  useEffect(() => {
    if (!owned) return;
    const id = setInterval(() => flushWatch(), FLUSH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [owned, flushWatch]);

  // Don't lose the tail end of a session to a closed tab or a navigation.
  useEffect(() => {
    if (!owned) return;
    const onHide = () => {
      if (document.visibilityState === "hidden") flushWatch({ keepalive: true });
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      flushWatch({ keepalive: true });
    };
  }, [owned, flushWatch]);

  function selectLesson(lesson: PublicLesson) {
    if (!playable(lesson)) return;
    flushWatch(); // bank the outgoing lesson before the player remounts
    // Snapshot where they got to, so coming back to it later in this same visit
    // resumes there rather than at the position the page loaded with.
    const leaving = currentId;
    const leftAt = leaving ? positionRef.current.get(leaving) : undefined;
    if (leaving && leftAt != null) {
      setResumeAt((m) => ({ ...m, [leaving]: leftAt }));
    }
    setCurrentId(lesson.id);
    void postProgress({ lessonId: lesson.id, touchOnly: true });
  }

  /** Manual completion — only offered for lessons with no measurable runtime. */
  function markComplete(lessonId: string) {
    setCompleted((prev) => new Set(prev).add(lessonId));
    void postProgress({ lessonId, complete: true });
  }

  function goToNext() {
    if (!current) return;
    const idx = allLessons.findIndex((l) => l.id === current.id);
    const next = allLessons.slice(idx + 1).find(playable);
    if (next) {
      selectLesson(next);
      const mod = course.modules.find((m) =>
        m.lessons.some((l) => l.id === next.id)
      );
      if (mod) setOpenModules((s) => new Set(s).add(mod.id));
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      {/* Left: player + lesson info */}
      <div>
        {!owned && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-plum/40 bg-plum-soft px-4 py-3">
            <p className="text-[13px] font-medium text-plum-dark">
              You&apos;re watching a free preview. Purchase the course to
              unlock all {course.totalLessons} lessons.
            </p>
            <Link href={`/courses/${course.slug}`}>
              <Button size="sm">Enroll Now</Button>
            </Link>
          </div>
        )}

        <div className="overflow-hidden rounded-[14px] bg-[#0e1626] shadow-card">
          {current && playable(current) ? (
            <VideoPlayer
              key={current.id}
              src={`/api/video/${current.id}`}
              className="aspect-video w-full"
              startAt={owned ? (resumeAt[current.id] ?? 0) : 0}
              onWatch={(info) => handleWatch(current, info)}
              onEnded={() => {
                flushWatch();
                goToNext();
              }}
            />
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 text-white/70">
              <Lock size={28} />
              <p className="text-[14px]">
                {allLessons.length === 0
                  ? "No lessons in this course yet."
                  : "Select a lesson to begin."}
              </p>
            </div>
          )}
        </div>

        {current && (
          <div className="mt-5 rounded-[14px] border border-sand bg-white p-5 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-bold text-navy">
                  {current.title}
                </h2>
                <p className="mt-1 text-[12.5px] text-ink-muted">
                  {course.title} · {course.instructor.name}
                </p>
              </div>
              {owned &&
                (completed.has(current.id) ? (
                  <span className="inline-flex items-center gap-1.5 rounded-[9px] bg-wa-green-soft px-3 py-2 text-[13px] font-semibold text-wa-green-dark">
                    <CheckCircle2 size={15} />
                    Completed
                  </span>
                ) : current.durationSec > 0 ? (
                  <div className="min-w-[168px]">
                    <div className="flex items-center gap-2">
                      <ProgressBar
                        percent={lessonPercent(current)}
                        className="flex-1"
                      />
                      <span className="text-[12px] font-bold tabular-nums text-navy">
                        {lessonPercent(current)}%
                      </span>
                    </div>
                    <p className="mt-1 text-right text-[11px] text-ink-muted">
                      Watch {LESSON_COMPLETE_PERCENT}% to complete this lesson
                    </p>
                  </div>
                ) : (
                  // No runtime to measure against, so this one is marked by hand.
                  <Button size="sm" onClick={() => markComplete(current.id)}>
                    <CheckCircle2 size={15} />
                    Mark as Complete
                  </Button>
                ))}
            </div>
            {current.description && (
              <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">
                {current.description}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Right: curriculum */}
      <aside>
        <div className="rounded-[14px] border border-sand bg-white shadow-card xl:sticky xl:top-24">
          <div className="border-b border-sand px-5 py-4">
            <p className="mb-2 text-[14px] font-bold text-navy">
              Course Content
            </p>
            <div className="flex items-center gap-3">
              <ProgressBar percent={percent} className="flex-1" />
              <span className="text-[12px] font-bold text-navy">
                {percent}%
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-ink-muted">
              {completed.size} of {course.totalLessons} lessons completed
            </p>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-2.5">
            {course.modules.map((mod, mi) => {
              const open = openModules.has(mod.id);
              return (
                <div key={mod.id} className="mb-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenModules((s) => {
                        const next = new Set(s);
                        if (next.has(mod.id)) next.delete(mod.id);
                        else next.add(mod.id);
                        return next;
                      })
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] bg-navy-soft/60 px-3.5 py-3 text-left"
                  >
                    <span className="text-[13px] font-bold text-navy">
                      {mi + 1}. {mod.title}
                    </span>
                    <ChevronDown
                      size={16}
                      className={cn(
                        "shrink-0 text-ink-muted transition-transform",
                        open && "rotate-180"
                      )}
                    />
                  </button>
                  {open && (
                    <ul className="mt-1 space-y-0.5 px-1">
                      {mod.lessons.map((lesson) => {
                        const isCurrent = lesson.id === currentId;
                        const isDone = completed.has(lesson.id);
                        const locked = !playable(lesson);
                        const started = !isDone && !locked
                          ? lessonPercent(lesson)
                          : 0;
                        return (
                          <li key={lesson.id}>
                            <button
                              type="button"
                              disabled={locked}
                              onClick={() => selectLesson(lesson)}
                              className={cn(
                                "flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2.5 text-left text-[13px] transition-colors",
                                isCurrent
                                  ? "bg-plum-soft font-semibold text-plum-dark"
                                  : locked
                                    ? "cursor-not-allowed text-ink-muted/50"
                                    : "cursor-pointer text-ink-soft hover:bg-cream"
                              )}
                            >
                              {isDone ? (
                                <CheckCircle2
                                  size={16}
                                  className="shrink-0 text-wa-green-dark"
                                />
                              ) : locked ? (
                                <Lock size={14} className="shrink-0" />
                              ) : isCurrent ? (
                                <PlayCircle
                                  size={16}
                                  className="shrink-0 text-plum"
                                />
                              ) : (
                                <Circle
                                  size={15}
                                  className="shrink-0 text-ink-muted/50"
                                />
                              )}
                              <span className="flex-1">{lesson.title}</span>
                              {lesson.durationSec > 0 && (
                                <span className="text-[11px] text-ink-muted">
                                  {formatDuration(lesson.durationSec)}
                                </span>
                              )}
                            </button>
                            {/* How far into a started-but-unfinished lesson they got. */}
                            {started > 0 && (
                              <ProgressBar
                                percent={started}
                                className="mx-3 mb-1 h-[3px] w-auto"
                              />
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      <ReviewPrompt
        courseId={course.id}
        courseTitle={course.title}
        open={reviewOpen}
        onClose={dismissReview}
        onSubmitted={() => setReviewed(true)}
      />
    </div>
  );
}
