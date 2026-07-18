import { Schema, model, models, type InferSchemaType } from "mongoose";

const FaqItemSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type FaqItemType = InferSchemaType<typeof FaqItemSchema>;

export const FaqItem = models.FaqItem || model("FaqItem", FaqItemSchema);
