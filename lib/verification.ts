import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { VerificationCode } from "@/models/VerificationCode";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendContactCodeEmail,
  sendDeviceTakeoverEmail,
} from "@/lib/email";

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds between sends
const MAX_ATTEMPTS = 5;

export type CodePurpose =
  | "email_verify"
  | "password_reset"
  | "contact_verify"
  | "device_takeover";

/** Cryptographically-random zero-padded 6-digit code. */
export function generateCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

/**
 * Generate + email a fresh code for `email` scoped to `purpose`, enforcing a
 * resend cooldown. Throws if the email fails to send (so callers can surface
 * it). Returns rate-limit info instead of throwing when on cooldown.
 */
export async function issueCode(
  email: string,
  purpose: CodePurpose = "email_verify"
): Promise<{ rateLimited: boolean; retryAfterSec?: number }> {
  const normalized = email.toLowerCase().trim();
  await dbConnect();

  const now = new Date();
  const existing = await VerificationCode.findOne({ email: normalized, purpose });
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
    { email: normalized, purpose },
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

  if (purpose === "password_reset") {
    await sendPasswordResetEmail(normalized, code);
  } else if (purpose === "contact_verify") {
    await sendContactCodeEmail(normalized, code);
  } else if (purpose === "device_takeover") {
    await sendDeviceTakeoverEmail(normalized, code);
  } else {
    await sendVerificationEmail(normalized, code);
  }
  return { rateLimited: false };
}

export type CodeFailure = "invalid" | "expired" | "too_many_attempts";

export type ConfirmResult =
  | { ok: true }
  | { ok: false; reason: CodeFailure };

/**
 * Shared code validation: checks existence, expiry, attempt cap and the bcrypt
 * hash for a given (email, purpose). Increments the attempt counter on a wrong
 * code. Does NOT delete on success — the caller performs its side effect and
 * then removes the doc via `consumeCode`.
 */
async function verifyCodeDoc(
  email: string,
  code: string,
  purpose: CodePurpose
): Promise<{ ok: true; id: unknown } | { ok: false; reason: CodeFailure }> {
  const doc = await VerificationCode.findOne({ email, purpose });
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

  return { ok: true, id: doc._id };
}

/**
 * Validate an email-verification code. On success, marks the user's email
 * verified and removes the code.
 */
export async function confirmCode(
  email: string,
  code: string
): Promise<ConfirmResult> {
  const normalized = email.toLowerCase().trim();
  await dbConnect();

  const result = await verifyCodeDoc(normalized, code, "email_verify");
  if (!result.ok) return result;

  await User.updateOne({ email: normalized }, { $set: { emailVerified: true } });
  await VerificationCode.deleteOne({ _id: result.id });
  return { ok: true };
}

/**
 * Validate a password-reset code and set the new password. Also marks the email
 * verified (they proved ownership) and removes the code. Works for Google-only
 * accounts too — it simply adds a `passwordHash`.
 */
export async function confirmPasswordReset(
  email: string,
  code: string,
  newPassword: string
): Promise<ConfirmResult> {
  const normalized = email.toLowerCase().trim();
  await dbConnect();

  const result = await verifyCodeDoc(normalized, code, "password_reset");
  if (!result.ok) return result;

  const passwordHash = await bcrypt.hash(newPassword, 10);
  // A password reset also signs out any other active device: clearing
  // activeSessionId invalidates other sessions and lets the immediate
  // post-reset login take over without a redundant takeover OTP.
  await User.updateOne(
    { email: normalized },
    { $set: { passwordHash, emailVerified: true, activeSessionId: null } }
  );
  await VerificationCode.deleteOne({ _id: result.id });
  return { ok: true };
}

/**
 * Validate a device-takeover code (single-device sign-in). On success the code
 * is consumed. Does not touch the User — the caller (the credentials
 * `authorize`) proceeds with login, which rotates the active session id.
 */
export async function confirmDeviceTakeover(
  email: string,
  code: string
): Promise<ConfirmResult> {
  const normalized = email.toLowerCase().trim();
  await dbConnect();

  const result = await verifyCodeDoc(normalized, code, "device_takeover");
  if (!result.ok) return result;

  await VerificationCode.deleteOne({ _id: result.id });
  return { ok: true };
}

/**
 * Validate a contact-form verification code. Unlike `confirmCode`, this does NOT
 * touch any `User` (contact submitters may not have an account) — it simply
 * proves the submitter controls the email. On success the code is consumed.
 */
export async function confirmContactCode(
  email: string,
  code: string
): Promise<ConfirmResult> {
  const normalized = email.toLowerCase().trim();
  await dbConnect();

  const result = await verifyCodeDoc(normalized, code, "contact_verify");
  if (!result.ok) return result;

  await VerificationCode.deleteOne({ _id: result.id });
  return { ok: true };
}
