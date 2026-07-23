import { Schema, model, models, type InferSchemaType } from "mongoose";

const PurchaseSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    paypalOrderId: { type: String, unique: true, sparse: true },
    paypalCaptureId: { type: String },
    razorpayOrderId: { type: String, unique: true, sparse: true },
    razorpayPaymentId: { type: String },
    // Canonical amount for all reporting, whichever gateway was used.
    amountUSD: { type: Number, required: true },
    // Razorpay only: the rupee amount actually charged, and the USD→INR rate
    // it was derived from (kept for audit — the rate changes over time).
    amountINR: { type: Number },
    fxRate: { type: Number },
    status: {
      type: String,
      enum: ["created", "completed", "failed", "refunded"],
      default: "created",
      index: true,
    },
    method: {
      type: String,
      enum: ["paypal", "razorpay", "manual"],
      default: "paypal",
    },
    payerEmail: { type: String },
    // Coupon audit — set when a coupon discount was applied to this sale.
    couponCode: { type: String },
    discountUSD: { type: Number },
    // Platform fee added on top of the (post-discount) subtotal for this sale.
    platformFeeUSD: { type: Number },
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
