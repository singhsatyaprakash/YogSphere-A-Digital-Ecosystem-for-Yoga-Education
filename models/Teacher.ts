import { Schema, model, models, type InferSchemaType } from "mongoose";

/**
 * A teacher in the reusable teacher directory. Managed from /admin/teachers and
 * optionally attached (with a per-course topic) to courses via Course.teachers.
 * The profile photo lives in the private S3 bucket under the teacher-image prefix
 * (see lib/teacher-image) and is served through /api/teacher-image/[teacherId].
 */
const TeacherSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    title: { type: String, trim: true, default: "" }, // designation, e.g. "Senior Hatha Teacher"
    bio: { type: String, default: "" },
    specialization: { type: String, trim: true, default: "" },
    experienceYears: { type: Number, min: 0 },
    profileImageKey: { type: String, default: "" }, // S3 key, or "" when no photo
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type TeacherType = InferSchemaType<typeof TeacherSchema>;

export const Teacher = models.Teacher || model("Teacher", TeacherSchema);
