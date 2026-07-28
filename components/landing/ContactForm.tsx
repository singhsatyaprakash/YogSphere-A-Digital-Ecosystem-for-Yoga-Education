"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Field } from "@/components/ui/Input";
import { RECAPTCHA_SITE_KEY } from "@/lib/recaptcha";

/**
 * Contact form. Spam is filtered by invisible reCAPTCHA v3: on submit the
 * browser mints a one-time token that POST /api/contact scores server-side, so
 * the visitor never sees a challenge and the form stays a single step. On
 * success the visitor is sent to /thank-you, which doubles as the analytics
 * conversion page. Errors are shown inline — there is no ToastProvider on the
 * marketing pages.
 */
export function ContactForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Ask reCAPTCHA for a token. Returns null if the library never loaded — an
   * ad blocker or an offline visitor — so the caller can show a clear message
   * rather than posting a request the server is bound to reject.
   */
  async function getRecaptchaToken(): Promise<string | null> {
    const grecaptcha = window.grecaptcha;
    if (!grecaptcha) return null;
    try {
      await new Promise<void>((resolve) => grecaptcha.ready(resolve));
      return await grecaptcha.execute(RECAPTCHA_SITE_KEY, {
        action: "contact_form",
      });
    } catch {
      return null;
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const recaptchaToken = await getRecaptchaToken();
      if (!recaptchaToken) {
        setError(
          "We couldn't run the spam check. Please disable any ad blocker for this page and try again."
        );
        return;
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, message, recaptchaToken }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      router.push("/thank-you");
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Loaded here rather than in the root layout so the script — and its
          badge — exist only on the page that actually needs them. */}
      <Script
        id="recaptcha-v3"
        src={`https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`}
        strategy="afterInteractive"
      />

      <form onSubmit={handleSubmit} className="space-y-4">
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
          {busy ? "Sending…" : "Send Message"}
        </Button>

        {/* Required by Google when the reCAPTCHA badge is hidden (it is, in
            app/globals.css, because it collides with the WhatsApp button). */}
        <p className="text-center text-[11.5px] leading-relaxed text-ink-muted">
          This site is protected by reCAPTCHA and the Google{" "}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-navy"
          >
            Privacy Policy
          </a>{" "}
          and{" "}
          <a
            href="https://policies.google.com/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-navy"
          >
            Terms of Service
          </a>{" "}
          apply.
        </p>
      </form>
    </>
  );
}
