import { Schema, model, models, type InferSchemaType } from "mongoose";

const CouponSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    // "full" = 100% off (free); bypasses PayPal via the free-enroll path.
    discountType: {
      type: String,
      enum: ["percent", "fixed", "full"],
      required: true,
    },
    discountValue: { type: Number, required: true, min: 0 },
    // Empty = applies to all courses. Otherwise scoped to these courses only.
    courseIds: [{ type: Schema.Types.ObjectId, ref: "Course" }],
    // Undefined = unlimited redemptions.
    maxRedemptions: { type: Number, min: 1 },
    timesRedeemed: { type: Number, default: 0 },
    // Undefined = never expires.
    expiresAt: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type CouponType = InferSchemaType<typeof CouponSchema>;

export const Coupon = models.Coupon || model("Coupon", CouponSchema);
