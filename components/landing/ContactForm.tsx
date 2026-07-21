"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Field } from "@/components/ui/Input";

/**
 * Contact form. Submission is gated behind an email OTP: the visitor first
 * receives a 6-digit code at the email they entered, and only after entering it
 * is the message saved (POST /api/contact) and the site's contact inbox
 * notified. Feedback is shown inline — there is no ToastProvider on the
 * marketing pages.
 */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [code, setCode] = useState("");

  const [step, setStep] = useState<"form" | "code">("form");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function sendCode() {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/contact/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not send the code. Please try again.");
        return false;
      }
      return true;
    } catch {
      setError("Network error. Please check your connection and try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    const ok = await sendCode();
    if (ok) {
      setStep("code");
      setInfo(`We sent a 6-digit code to ${email}.`);
    }
  }

  async function handleResend() {
    const ok = await sendCode();
    if (ok) setInfo(`We sent a new code to ${email}.`);
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, message, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function editDetails() {
    setStep("form");
    setCode("");
    setError(null);
    setInfo(null);
  }

  if (done) {
    return (
      <div className="rounded-[12px] border border-sand bg-[#fdfcfa] px-5 py-8 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-plum/10 text-2xl">
          🙏
        </div>
        <h3 className="text-base font-semibold text-navy">Message received</h3>
        <p className="mt-1.5 text-[13px] text-ink-muted">
          Thank you, {name.trim() || "friend"}. We&apos;ve received your message
          and will get back to you soon.
        </p>
      </div>
    );
  }

  if (step === "code") {
    return (
      <form onSubmit={handleVerify} className="space-y-4">
        <Field label="Verification code" htmlFor="contact-code">
          <Input
            id="contact-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="6-digit code"
            required
          />
        </Field>

        {info && <p className="text-[12px] text-ink-muted">{info}</p>}
        {error && <p className="text-[12px] text-red-600">{error}</p>}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={busy || code.length !== 6}
        >
          {busy ? "Verifying…" : "Verify & send"}
        </Button>

        <div className="flex items-center justify-between text-[12px]">
          <button
            type="button"
            onClick={editDetails}
            disabled={busy}
            className="text-ink-muted underline-offset-2 hover:text-navy hover:underline disabled:opacity-50"
          >
            Edit details
          </button>
          <button
            type="button"
            onClick={handleResend}
            disabled={busy}
            className="text-plum underline-offset-2 hover:underline disabled:opacity-50"
          >
            Resend code
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequestCode} className="space-y-4">
      <Field label="Full Name" htmlFor="contact-name">
        <Input
          id="contact-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          autoComplete="name"
          required
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="contact-email">
          <Input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </Field>
        <Field label="Phone number" htmlFor="contact-phone">
          <Input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 …"
            autoComplete="tel"
            required
          />
        </Field>
      </div>
      <Field label="Message" htmlFor="contact-message">
        <Textarea
          id="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help you? (optional)"
          className="min-h-[120px]"
        />
      </Field>

      {error && <p className="text-[12px] text-red-600">{error}</p>}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={busy}
      >
        {busy ? "Sending code…" : "Send verification code"}
      </Button>
      <p className="text-center text-[12px] text-ink-muted">
        We&apos;ll email you a 6-digit code to confirm your address before sending.
      </p>
    </form>
  );
}
