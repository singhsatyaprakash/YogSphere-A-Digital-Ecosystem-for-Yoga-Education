import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/landing/PageHero";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "How YogSphere Yoga Vidya School uses cookies and similar technologies on its online yoga school.",
  alternates: { canonical: "/cookie-policy" },
};

export default function CookiePolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Cookie Policy"
        subtitle="How and why we use cookies."
      />
      <LegalDoc lastUpdated="19 July 2026">
        <p>
          This Cookie Policy explains how YogSphere Yoga Vidya School (&ldquo;YogSphere
          Online&rdquo;) uses cookies and similar technologies when you use our
          website. It should be read together with our{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>.
        </p>

        <h2>1. What Are Cookies?</h2>
        <p>
          Cookies are small text files stored on your device when you visit a
          website. They are widely used to make sites work, to keep you signed in,
          and to remember your preferences.
        </p>

        <h2>2. How We Use Cookies</h2>
        <p>We keep our use of cookies minimal and purpose-limited:</p>
        <ul>
          <li>
            <strong>Strictly necessary cookies</strong> — required to sign you in
            and keep your session secure. Without these, core features such as
            logging in and accessing your courses will not work.
          </li>
          <li>
            <strong>Preference cookies</strong> — remember basic choices, such as
            dismissing a one-time popup, to improve your experience.
          </li>
        </ul>
        <p>
          We do <strong>not</strong> use cookies to sell your data or to build
          advertising profiles.
        </p>

        <h2>3. Third-Party Cookies</h2>
        <p>
          When you make a payment, our payment processors{" "}
          <strong>PayPal</strong> and <strong>Razorpay</strong> may set their own
          cookies to enable and secure the transaction. These are governed by
          those providers&rsquo; own cookie and privacy policies.
        </p>

        <h2>4. Managing Cookies</h2>
        <p>
          You can control or delete cookies through your browser settings, and set
          your browser to block them. Please note that blocking strictly necessary
          cookies will prevent you from signing in and using your account and
          courses.
        </p>

        <h2>5. Changes to This Policy</h2>
        <p>
          We may update this Cookie Policy from time to time. Changes are reflected
          by the &ldquo;Last updated&rdquo; date above.
        </p>

        <h2>6. Contact Us</h2>
        <p>
          Questions about our use of cookies? Email{" "}
          <a href="mailto:info@hariomyogavidyaschool.com">
            info@hariomyogavidyaschool.com
          </a>{" "}
          or use our <Link href="/contact">Contact page</Link>.
        </p>
      </LegalDoc>
    </>
  );
}
