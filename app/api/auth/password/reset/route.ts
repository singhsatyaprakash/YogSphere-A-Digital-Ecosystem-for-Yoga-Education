import { NextResponse } from "next/server";
import { z } from "zod";
import { confirmPasswordReset } from "@/lib/verification";

const ResetSchema = z.object({
  email: z.string().trim().email("Invalid email"),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

const messages: Record<string, string> = {
  invalid: "That code is incorrect. Please check and try again.",
  expired: "That code has expired. Request a new one.",
  too_many_attempts: "Too many attempts. Request a new code.",
};

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = ResetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { email, code, password } = parsed.data;
  const result = await confirmPasswordReset(email, code, password);

  if (!result.ok) {
    return NextResponse.json(
      { error: messages[result.reason] ?? "Reset failed", reason: result.reason },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
