import { Schema, model, models, type InferSchemaType } from "mongoose";

const LessonSchema = new Schema({
  title: { type: String, required: true, trim: true },
  order: { type: Number, default: 0 },
  // S3 object key, e.g. "videos/<uuid>/lesson.mp4". Server-only: stripped by
  // lib/serializers before any course data reaches the client. Videos are served
  // only through /api/video/[lessonId] as CloudFront signed URLs.
  filePath: { type: String },
  durationSec: { type: Number, default: 0 },
  isFreePreview: { type: Boolean, default: false },
  description: { type: String },
});

const ModuleSchema = new Schema({
  title: { type: String, required: true, trim: true },
  order: { type: Number, default: 0 },
  lessons: { type: [LessonSchema], default: [] },
});

const CourseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: ["yttc", "meditation", "ayurveda"],
      default: "yttc",
    },
    level: { type: String },
    durationLabel: { type: String, default: "" },
    priceUSD: { type: Number, required: true, min: 0 },
    compareAtPriceUSD: { type: Number },
    thumbnail: { type: String, default: "navy" }, // gradient key or image URL
    features: { type: [String], default: [] },
    tags: { type: [String], default: [] }, // promotional badges shown on cards
    instructor: {
      name: { type: String, default: "" },
      title: { type: String },
      avatarUrl: { type: String },
    },
    modules: { type: [ModuleSchema], default: [] },
    totalLessons: { type: Number, default: 0 },
    totalDurationSec: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CourseSchema.pre("save", function () {
  const modules = this.modules ?? [];
  this.totalLessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  this.totalDurationSec = modules.reduce(
    (n, m) => n + m.lessons.reduce((s, l) => s + (l.durationSec ?? 0), 0),
    0
  );
});

export type CourseType = InferSchemaType<typeof CourseSchema>;

export const Course = models.Course || model("Course", CourseSchema);
