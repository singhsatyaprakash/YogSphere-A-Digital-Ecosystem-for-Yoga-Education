import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { issueCode } from "@/lib/verification";

/**
 * Pre-login check for the single-device flow. Verifies the credentials, then
 * tells the client which path to take:
 *   - "invalid"      → wrong email/password (client shows the usual error)
 *   - "unverified"   → correct password but email not yet verified
 *   - "otp_required" → another device is active; a takeover code was emailed
 *   - "ok"           → no active device; proceed with a normal signIn
 * The password is verified here so a takeover code is only ever emailed to
 * someone who already knows the password (no spamming arbitrary addresses).
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const email = String(body?.email ?? "").toLowerCase().trim();
    const password = String(body?.password ?? "");
    if (!email || !password) {
      return NextResponse.json({ status: "invalid" });
    }

    await dbConnect();
    const user = await User.findOne({ email });
    // Google-only accounts (no passwordHash) can't use the credentials flow.
    if (!user || !user.passwordHash) {
      return NextResponse.json({ status: "invalid" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ status: "invalid" });
    }

    if (!user.emailVerified) {
      return NextResponse.json({ status: "unverified" });
    }

    // Credentials good — is another device already holding the session?
    if (user.activeSessionId) {
      // Emails the takeover code (60s resend cooldown handled internally).
      await issueCode(email, "device_takeover");
      return NextResponse.json({ status: "otp_required" });
    }

    return NextResponse.json({ status: "ok" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
