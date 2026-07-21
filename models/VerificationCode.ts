import { Schema, model, models, type InferSchemaType } from "mongoose";

/**
 * Pending one-time codes, keyed by (email, purpose) so a user can have an
 * email-verification code and a password-reset code at the same time. One
 * document per (email, purpose), upserted. The 6-digit code is stored as a
 * bcrypt hash, never in plaintext. A TTL index on `expiresAt` auto-deletes
 * stale docs.
 */
const VerificationCodeSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: ["email_verify", "password_reset", "contact_verify", "device_takeover"],
      default: "email_verify",
      required: true,
    },
    codeHash: { type: String, required: true },
    // TTL index: Mongo removes the doc once `expiresAt` is reached.
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
    attempts: { type: Number, default: 0 },
    lastSentAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// One live code per email + purpose.
VerificationCodeSchema.index({ email: 1, purpose: 1 }, { unique: true });

export type VerificationCodeDoc = InferSchemaType<typeof VerificationCodeSchema>;

export const VerificationCode =
  models.VerificationCode || model("VerificationCode", VerificationCodeSchema);
