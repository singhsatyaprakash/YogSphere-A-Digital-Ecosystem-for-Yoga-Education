import { Schema, model, models, type InferSchemaType } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    // Optional: Google-only accounts have no password.
    passwordHash: { type: String },
    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
    // Google sign-ins are auto-verified; credentials signups verify by emailed code.
    emailVerified: { type: Boolean, default: false },
    // How the account was created (informational).
    provider: {
      type: String,
      enum: ["credentials", "google"],
      default: "credentials",
    },
    phone: { type: String },
    avatarUrl: { type: String },
    // Single active-session guard: the sid of the device currently allowed in.
    // A new login overwrites this, invalidating any older device's JWT.
    activeSessionId: { type: String },
    // Spin-to-Win one-time offer. `spinUsed` is the single-spin guard; the
    // awarded percent + coupon code are kept so the popup can re-show them.
    spinUsed: { type: Boolean, default: false },
    spinPercent: { type: Number },
    spinCouponCode: { type: String },
    spinAt: { type: Date },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof UserSchema>;

export const User = models.User || model("User", UserSchema);
