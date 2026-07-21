import { NextResponse } from "next/server";
import { z } from "zod";
import { issueCode } from "@/lib/verification";

const SendOtpSchema = z.object({
  email: z.string().trim().email("Invalid email"),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = SendOtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  try {
    const result = await issueCode(parsed.data.email, "contact_verify");
    if (result.rateLimited) {
      return NextResponse.json(
        {
          error: "Please wait a moment before requesting another code.",
          retryAfterSec: result.retryAfterSec,
        },
        { status: 429 }
      );
    }
  } catch (err) {
    console.error("Failed to send contact verification code:", err);
    return NextResponse.json(
      { error: "Could not send the code. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
