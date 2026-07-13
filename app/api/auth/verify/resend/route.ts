import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { issueCode } from "@/lib/verification";

const ResendSchema = z.object({
  email: z.string().trim().email("Invalid email"),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = ResendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { email } = parsed.data;

  // Only (re)send for accounts that exist and aren't verified yet. Respond
  // generically either way so we don't reveal whether an email is registered.
  await dbConnect();
  const user = await User.findOne({ email: email.toLowerCase() });
  if (user && !user.emailVerified) {
    try {
      await issueCode(email);
    } catch (err) {
      console.error("Failed to resend verification email:", err);
    }
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
