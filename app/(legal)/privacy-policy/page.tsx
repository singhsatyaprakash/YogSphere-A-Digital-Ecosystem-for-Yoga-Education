import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/landing/PageHero";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How YogSphere Yoga Vidya School collects, uses, stores and protects your personal information when you use our online yoga school.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        subtitle="How we collect, use and protect your information."
      />
      <LegalDoc lastUpdated="19 July 2026">
        <p>
          This Privacy Policy explains how YogSphere Yoga Vidya School (&ldquo;YogSphere
          Om Online&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo; or &ldquo;our&rdquo;)
          collects, uses and safeguards your information when you visit our
          website, create an account, or purchase and access our online courses.
          By using our platform, you agree to the practices described here.
        </p>

        <h2>1. Information We Collect</h2>
        <p>We collect the following categories of information:</p>
        <ul>
          <li>
            <strong>Account information</strong> — your name, email address,
            phone/WhatsApp number, password (stored only in encrypted/hashed
            form) and any profile photo you upload.
          </li>
          <li>
            <strong>Purchase information</strong> — the courses you buy, order
            history and coupon usage. Card and payment details are handled by our
            payment processors (PayPal and Razorpay) and are never stored on our
            servers.
          </li>
          <li>
            <strong>Learning activity</strong> — your course progress, lesson
            completions, reviews and support tickets.
          </li>
          <li>
            <strong>Technical data</strong> — cookies and session identifiers
            needed to keep you signed in, plus basic device and log information.
            See our <Link href="/cookie-policy">Cookie Policy</Link>.
          </li>
        </ul>

        <h2>2. How We Use Your Information</h2>
        <ul>
          <li>To create and manage your account and give you access to purchased courses.</li>
          <li>To process payments, issue receipts and provide certificates.</li>
          <li>To respond to your enquiries and provide customer support.</li>
          <li>To send essential service messages (e.g. purchase confirmations, account or policy updates).</li>
          <li>To maintain the security, integrity and performance of our platform.</li>
          <li>To comply with our legal and regulatory obligations.</li>
        </ul>

        <h2>3. Payments</h2>
        <p>
          Payments are processed securely by <strong>PayPal</strong> and{" "}
          <strong>Razorpay</strong>. When you check out, your payment details are
          provided directly to the processor you choose and are subject to that
          provider&rsquo;s privacy policy. We receive only confirmation of the
          transaction and limited details needed to fulfil your order.
        </p>

        <h2>4. How We Store and Protect Your Data</h2>
        <p>
          Account and course data is stored in our managed database, and uploaded
          images (such as profile photos) are stored in private cloud storage
          (Amazon Web Services S3) that is not publicly listable. We use industry-standard
          measures including encryption in transit (HTTPS), hashed passwords and
          access controls. No method of transmission or storage is completely
          secure, so we cannot guarantee absolute security.
        </p>

        <h2>5. Sharing Your Information</h2>
        <p>
          We do <strong>not</strong> sell your personal information. We share data
          only with trusted service providers who help us operate the platform,
          and only to the extent necessary — for example:
        </p>
        <ul>
          <li>Payment processing (PayPal, Razorpay);</li>
          <li>Cloud hosting and file storage (Amazon Web Services);</li>
          <li>Transactional email delivery;</li>
          <li>Where required by law, regulation or valid legal process.</li>
        </ul>

        <h2>6. Data Retention</h2>
        <p>
          We keep your information for as long as your account is active or as
          needed to provide you access to purchased courses, and thereafter only
          as required for legitimate business or legal purposes (such as tax and
          accounting records).
        </p>

        <h2>7. Your Rights</h2>
        <p>
          Depending on your location, you may have the right to access, correct,
          update or delete your personal information, or to object to or restrict
          certain processing. You can update most details from your account
          settings, or contact us to exercise these rights.
        </p>

        <h2>8. International Transfers</h2>
        <p>
          We serve students worldwide and operate from India. Your information may
          be processed and stored in countries other than your own, which may have
          different data-protection laws. By using our platform you consent to
          such transfers.
        </p>

        <h2>9. Children&rsquo;s Privacy</h2>
        <p>
          Our platform is intended for adults. We do not knowingly collect
          personal information from anyone under 18. If you believe a minor has
          provided us information, please contact us so we can remove it.
        </p>

        <h2>10. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. Material changes
          will be reflected by the &ldquo;Last updated&rdquo; date above, and where
          appropriate we will notify you.
        </p>

        <h2>11. Contact Us</h2>
        <p>
          Questions about this policy or your data? Email us at{" "}
          <a href="mailto:info@hariomyogavidyaschool.com">
            info@hariomyogavidyaschool.com
          </a>{" "}
          or reach us via the <Link href="/contact">Contact page</Link>. YogSphere
          Yoga Vidya School, Tapovan, Rishikesh, Uttarakhand, India.
        </p>
      </LegalDoc>
    </>
  );
}
