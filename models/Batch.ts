import { Schema, model, models, type InferSchemaType } from "mongoose";

const BatchSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    studentIds: { type: [Schema.Types.ObjectId], ref: "User", default: [] },
    notes: { type: String },
  },
  { timestamps: true }
);

export type BatchType = InferSchemaType<typeof BatchSchema>;

export const Batch = models.Batch || model("Batch", BatchSchema);
