import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { ContactSubmission } from "@/models/ContactSubmission";
import { confirmContactCode } from "@/lib/verification";
import { sendContactNotificationEmail } from "@/lib/email";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(100),
  email: z.string().trim().email("Invalid email"),
  phone: z.string().trim().min(6, "Enter a valid phone number").max(30),
  message: z.string().trim().max(5000).optional(),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

const codeMessages: Record<string, string> = {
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

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { name, email, phone, message, code } = parsed.data;

  const result = await confirmContactCode(email, code);
  if (!result.ok) {
    return NextResponse.json(
      { error: codeMessages[result.reason] ?? "Verification failed", reason: result.reason },
      { status: 400 }
    );
  }

  await dbConnect();
  await ContactSubmission.create({
    name,
    email: email.toLowerCase(),
    phone,
    message,
    status: "new",
  });

  // Best-effort notification: the submission is already saved, so a mail
  // failure (or missing config) must not fail the request.
  try {
    await sendContactNotificationEmail({ name, email, phone, message: message ?? "" });
  } catch (err) {
    console.error("Failed to send contact notification email:", err);
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
