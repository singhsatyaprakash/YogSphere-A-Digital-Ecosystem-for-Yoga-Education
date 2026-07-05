import { Schema, model, models, type InferSchemaType } from "mongoose";

const PurchaseSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    paypalOrderId: { type: String, unique: true, sparse: true },
    paypalCaptureId: { type: String },
    amountINR: { type: Number, required: true },
    amountUSD: { type: Number, required: true },
    fxRate: { type: Number, required: true },
    status: {
      type: String,
      enum: ["created", "completed", "failed", "refunded"],
      default: "created",
      index: true,
    },
    method: { type: String, enum: ["paypal", "manual"], default: "paypal" },
    payerEmail: { type: String },
  },
  { timestamps: true }
);

PurchaseSchema.index({ userId: 1, courseId: 1 });

export type PurchaseType = InferSchemaType<typeof PurchaseSchema>;

export const Purchase = models.Purchase || model("Purchase", PurchaseSchema);

/** True when the user owns the course (completed purchase). */
export async function hasAccess(userId: string, courseId: string) {
  const found = await Purchase.exists({
    userId,
    courseId,
    status: "completed",
  });
  return Boolean(found);
}
