import { Schema, model, models, type InferSchemaType } from "mongoose";

/**
 * Pending email-verification codes for credentials signups.
 * One document per email (upserted). The 6-digit code is stored as a bcrypt
 * hash, never in plaintext. A TTL index on `expiresAt` auto-deletes stale docs.
 */
const VerificationCodeSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    codeHash: { type: String, required: true },
    // TTL index: Mongo removes the doc once `expiresAt` is reached.
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
    attempts: { type: Number, default: 0 },
    lastSentAt: { type: Date, required: true },
  },
  { timestamps: true }
);

export type VerificationCodeDoc = InferSchemaType<typeof VerificationCodeSchema>;

export const VerificationCode =
  models.VerificationCode || model("VerificationCode", VerificationCodeSchema);
