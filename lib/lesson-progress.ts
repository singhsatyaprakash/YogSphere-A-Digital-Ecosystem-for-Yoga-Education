/**
 * The rule that decides when a lesson counts as complete.
 *
 * A lesson is earned by *watching* it, not by clicking a button: the player
 * accumulates the media seconds that genuinely played (seek jumps contribute
 * nothing) and `/api/progress` verifies the ratio against the lesson's stored
 * `durationSec` before adding it to `completedLessonIds`. This module is the one
 * place the threshold lives, imported by both the route handler and the player so
 * the number the student sees and the number the server enforces can never drift.
 */

/** Share of a lesson's runtime that must actually be watched to complete it. */
export const LESSON_COMPLETE_RATIO = 0.6;

/** The same threshold as a whole number, for copy like "60% required". */
export const LESSON_COMPLETE_PERCENT = Math.round(LESSON_COMPLETE_RATIO * 100);

/**
 * Largest `timeupdate` gap treated as natural playback. The event fires roughly
 * four times a second, so even at 2x speed a genuine gap is well under this;
 * anything larger is a seek, a stall, or a throttled background tab. Oversized
 * gaps are *discarded* rather than clamped — clamping would let a student buy
 * watch credit with repeated small scrubs.
 */
export const MAX_PLAYBACK_DELTA_SEC = 2;

/** Per-lesson watch record, stored on Progress and mirrored in the player. */
export interface LessonWatch {
  /** Media seconds genuinely played. Monotonic — only ever raised. */
  watchedSec: number;
  /** Playhead position at the last flush, used to resume where they left off. */
  lastPositionSec: number;
}

/** Watched share of a lesson, 0–100. Returns 0 when the runtime is unknown. */
export function watchedPercent(watchedSec: number, durationSec: number) {
  if (!(durationSec > 0)) return 0;
  return Math.min(100, Math.max(0, Math.round((watchedSec / durationSec) * 100)));
}

/**
 * Has this lesson been watched enough to complete?
 *
 * Always false when the runtime is unknown (`durationSec` of 0 — a lesson with no
 * video, or one whose duration was never detected). Those lessons can't be
 * measured, so they fall back to the manual "Mark as Complete" path instead.
 */
export function meetsCompletionThreshold(watchedSec: number, durationSec: number) {
  return durationSec > 0 && watchedSec / durationSec >= LESSON_COMPLETE_RATIO;
}
