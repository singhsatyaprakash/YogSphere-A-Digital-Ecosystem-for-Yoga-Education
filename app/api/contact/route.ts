import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { ContactSubmission } from "@/models/ContactSubmission";
import { verifyRecaptcha } from "@/lib/recaptcha";
import { sendContactNotificationEmail } from "@/lib/email";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(100),
  email: z.string().trim().email("Invalid email"),
  phone: z.string().trim().min(6, "Enter a valid phone number").max(30),
  message: z.string().trim().max(5000).optional(),
  recaptchaToken: z.string().trim().min(1, "Verification failed"),
});

// Shown for every reCAPTCHA rejection. Deliberately vague: telling a spammer
// their score was too low tells them exactly what to tune.
const RECAPTCHA_ERROR =
  "We couldn't verify that you're human. Please refresh the page and try again.";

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

  const { name, email, phone, message, recaptchaToken } = parsed.data;

  const captcha = await verifyRecaptcha(recaptchaToken, "contact_form");
  if (!captcha.ok) {
    console.error("Contact form reCAPTCHA rejected:", captcha.reason);
    return NextResponse.json({ error: RECAPTCHA_ERROR }, { status: 400 });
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
