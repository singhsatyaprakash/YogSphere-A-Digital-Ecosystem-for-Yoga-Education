"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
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
import { ReviewPrompt } from "@/components/student/ReviewPrompt";
import type { PublicCourse, PublicLesson } from "@/lib/serializers";

// Stable no-op subscription for a "have we hydrated yet?" snapshot.
const subscribeNoop = () => () => {};

export function CoursePlayer({
  course,
  owned,
  initialCompleted,
  initialLastLessonId,
  hasReview = false,
}: {
  course: PublicCourse;
  owned: boolean;
  initialCompleted: string[];
  initialLastLessonId: string | null;
  hasReview?: boolean;
}) {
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

  const current = allLessons.find((l) => l.id === currentId) ?? null;
  const percent = course.totalLessons
    ? Math.round((completed.size / course.totalLessons) * 100)
    : 0;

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

  async function postProgress(lessonId: string, opts: { completed?: boolean; touchOnly?: boolean }) {
    if (!owned) return; // previews don't record progress
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          lessonId,
          completed: opts.completed ?? true,
          touchOnly: opts.touchOnly ?? false,
        }),
      });
    } catch {
      // progress is best-effort
    }
  }

  function selectLesson(lesson: PublicLesson) {
    if (!playable(lesson)) return;
    setCurrentId(lesson.id);
    postProgress(lesson.id, { touchOnly: true });
  }

  function markComplete(lessonId: string, value: boolean) {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (value) next.add(lessonId);
      else next.delete(lessonId);
      return next;
    });
    postProgress(lessonId, { completed: value });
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
              onEnded={() => {
                markComplete(current.id, true);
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
              {owned && (
                <Button
                  variant={completed.has(current.id) ? "ghost" : "primary"}
                  size="sm"
                  onClick={() =>
                    markComplete(current.id, !completed.has(current.id))
                  }
                >
                  <CheckCircle2 size={15} />
                  {completed.has(current.id)
                    ? "Completed ✓"
                    : "Mark as Complete"}
                </Button>
              )}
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
