import { Schema, model, models, type InferSchemaType } from "mongoose";

const AnnouncementSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    // "all" or a course id (string) to target students of one course
    audience: { type: String, default: "all" },
    pinned: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export type AnnouncementType = InferSchemaType<typeof AnnouncementSchema>;

export const Announcement =
  models.Announcement || model("Announcement", AnnouncementSchema);
