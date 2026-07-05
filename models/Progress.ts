import { Schema, model, models, type InferSchemaType } from "mongoose";

const ProgressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    completedLessonIds: { type: [String], default: [] },
    lastLessonId: { type: String },
  },
  { timestamps: true }
);

ProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export type ProgressType = InferSchemaType<typeof ProgressSchema>;

export const Progress = models.Progress || model("Progress", ProgressSchema);
