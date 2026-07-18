import { Schema, model, models, type InferSchemaType } from "mongoose";

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;

const ReviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: REVIEW_STATUSES,
      default: "pending",
      index: true,
    },
    moderatedBy: { type: Schema.Types.ObjectId, ref: "User" },
    moderatedAt: { type: Date },
  },
  { timestamps: true }
);

// One review per student per course.
ReviewSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export type ReviewType = InferSchemaType<typeof ReviewSchema>;

export const Review = models.Review || model("Review", ReviewSchema);
