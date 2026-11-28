import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/landing/PageHero";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "Refund and cancellation terms for online courses purchased from YogSphere Yoga Vidya School.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Refund & Cancellation Policy"
        subtitle="Our approach to refunds for digital courses."
      />
      <LegalDoc lastUpdated="19 July 2026">
        <p>
          This policy explains when refunds are available for online courses
          purchased from YogSphere Yoga Vidya School (&ldquo;YogSphere Online&rdquo;).
          Because our courses are <strong>digital products</strong> delivered
          instantly, please read this carefully before you buy.
        </p>

        <h2>1. Nature of Our Products</h2>
        <p>
          Our courses consist of pre-recorded video lessons and downloadable or
          streamable materials that become available immediately upon purchase.
          This is relevant to whether a purchase can be refunded.
        </p>

        <h2>2. Eligibility for a Refund</h2>
        <p>You may request a refund if <strong>all</strong> of the following apply:</p>
        <ul>
          <li>You request it within <strong>7 days</strong> of purchase;</li>
          <li>You have completed no more than <strong>20%</strong> of the course lessons;</li>
          <li>No certificate of completion has been issued for the course.</li>
        </ul>
        <p>
          These conditions let you evaluate a course while ensuring the policy is
          not used to consume a course in full and then reclaim payment.
        </p>

        <h2>3. Non-Refundable Situations</h2>
        <ul>
          <li>Requests made more than 7 days after purchase;</li>
          <li>Courses where more than 20% of the content has been accessed;</li>
          <li>Courses for which a certificate has already been issued;</li>
          <li>Free courses, promotional items or coupon-discounted amounts already redeemed.</li>
        </ul>

        <h2>4. Duplicate or Erroneous Charges</h2>
        <p>
          If you were charged more than once for the same course, or a technical
          error prevented access that our team could not resolve, contact us and we
          will investigate and issue a full refund where appropriate — these cases
          are not limited by the conditions above.
        </p>

        <h2>5. How to Request a Refund</h2>
        <p>
          Email{" "}
          <a href="mailto:info@hariomyogavidyaschool.com">
            info@hariomyogavidyaschool.com
          </a>{" "}
          from the address on your account, including your name, the course name and
          your order or payment reference. You may also reach us via the{" "}
          <Link href="/contact">Contact page</Link> or WhatsApp.
        </p>

        <h2>6. Processing</h2>
        <p>
          Approved refunds are issued to your original payment method through the
          processor used for the purchase &mdash;<strong> PayPal</strong> or
          <strong> Razorpay</strong>. Once approved, refunds are typically
          processed within 5&ndash;10 business days; the time for funds to appear
          depends on that processor and your bank or card issuer. Refunds of
          rupee payments are returned in rupees, and may differ slightly from the
          US Dollar list price because of the conversion rate applied at the time
          of purchase.
        </p>

        <h2>7. Cancellation</h2>
        <p>
          You can stop using the platform at any time. As access to purchased
          courses is granted immediately and is not a recurring subscription, there
          is no ongoing billing to cancel.
        </p>

        <h2>8. Changes to This Policy</h2>
        <p>
          We may update this policy from time to time. The version in effect at the
          time of your purchase applies to that purchase.
        </p>

        <h2>9. Contact Us</h2>
        <p>
          Questions about refunds? Email{" "}
          <a href="mailto:info@hariomyogavidyaschool.com">
            info@hariomyogavidyaschool.com
          </a>{" "}
          or use our <Link href="/contact">Contact page</Link>.
        </p>
      </LegalDoc>
    </>
  );
}
