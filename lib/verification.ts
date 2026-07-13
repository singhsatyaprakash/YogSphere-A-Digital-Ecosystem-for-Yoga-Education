import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { VerificationCode } from "@/models/VerificationCode";
import { sendVerificationEmail } from "@/lib/email";

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds between sends
const MAX_ATTEMPTS = 5;

/** Cryptographically-random zero-padded 6-digit code. */
export function generateCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

/**
 * Generate + email a fresh verification code for `email`, enforcing a resend
 * cooldown. Throws if the email fails to send (so callers can surface it).
 * Returns rate-limit info instead of throwing when on cooldown.
 */
export async function issueCode(
  email: string
): Promise<{ rateLimited: boolean; retryAfterSec?: number }> {
  const normalized = email.toLowerCase().trim();
  await dbConnect();

  const now = new Date();
  const existing = await VerificationCode.findOne({ email: normalized });
  if (existing?.lastSentAt) {
    const elapsed = now.getTime() - new Date(existing.lastSentAt).getTime();
    if (elapsed < RESEND_COOLDOWN_MS) {
      return {
        rateLimited: true,
        retryAfterSec: Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000),
      };
    }
  }

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 10);
  await VerificationCode.updateOne(
    { email: normalized },
    {
      $set: {
        codeHash,
        expiresAt: new Date(now.getTime() + CODE_TTL_MS),
        attempts: 0,
        lastSentAt: now,
      },
    },
    { upsert: true }
  );

  await sendVerificationEmail(normalized, code);
  return { rateLimited: false };
}

export type ConfirmResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "expired" | "too_many_attempts" };

/**
 * Validate a submitted code. On success, marks the user's email verified and
 * removes the code. Wrong codes increment an attempt counter (capped).
 */
export async function confirmCode(
  email: string,
  code: string
): Promise<ConfirmResult> {
  const normalized = email.toLowerCase().trim();
  await dbConnect();

  const doc = await VerificationCode.findOne({ email: normalized });
  if (!doc) return { ok: false, reason: "invalid" };

  if (new Date(doc.expiresAt).getTime() < Date.now()) {
    await VerificationCode.deleteOne({ _id: doc._id });
    return { ok: false, reason: "expired" };
  }

  if ((doc.attempts ?? 0) >= MAX_ATTEMPTS) {
    return { ok: false, reason: "too_many_attempts" };
  }

  const match = await bcrypt.compare(code, doc.codeHash);
  if (!match) {
    await VerificationCode.updateOne({ _id: doc._id }, { $inc: { attempts: 1 } });
    return { ok: false, reason: "invalid" };
  }

  await User.updateOne({ email: normalized }, { $set: { emailVerified: true } });
  await VerificationCode.deleteOne({ _id: doc._id });
  return { ok: true };
}
