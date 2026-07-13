"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Field } from "@/components/ui/Input";

/**
 * Contact form. There is no contact API yet, so on submit it composes the
 * message and opens WhatsApp (the school's primary channel) prefilled and
 * ready to send.
 */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = `Namaste! My name is ${name}.\n\n${message}\n\nEmail: ${email}\nWhatsApp: ${phone}`;
    window.open(
      `https://wa.me/919286477047?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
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
        <Field label="WhatsApp Number" htmlFor="contact-phone">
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
          placeholder="How can we help you?"
          className="min-h-[120px]"
          required
        />
      </Field>

      <Button type="submit" variant="green" size="lg" className="w-full">
        Send via WhatsApp
      </Button>
      <p className="text-center text-[12px] text-ink-muted">
        This opens WhatsApp with your message ready to send.
      </p>
    </form>
  );
}
