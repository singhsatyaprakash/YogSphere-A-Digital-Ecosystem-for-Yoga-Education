import { Schema, model, models, type InferSchemaType } from "mongoose";

/**
 * How much of one lesson's video the student has actually watched. Keyed in the
 * map below by lesson `_id` hex string — safe as a BSON field name, since ObjectId
 * hex contains no dots. Only ever raised (`$max` in the progress route), so a
 * retried, duplicated, or out-of-order heartbeat can never regress the count.
 */
const LessonWatchSchema = new Schema(
  {
    /** Media seconds genuinely played. Seek jumps are never counted. */
    watchedSec: { type: Number, default: 0, min: 0 },
    /** Playhead position at the last flush, used to resume playback. */
    lastPositionSec: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const ProgressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    // Completion latches: ids are only ever added. Everything downstream
    // (certificate gate, review gate, dashboard percentages) reads this field.
    completedLessonIds: { type: [String], default: [] },
    lastLessonId: { type: String },
    lessonWatch: {
      type: Map,
      of: LessonWatchSchema,
      default: () => new Map(),
    },
  },
  { timestamps: true }
);

ProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export type ProgressType = InferSchemaType<typeof ProgressSchema>;

export const Progress = models.Progress || model("Progress", ProgressSchema);
