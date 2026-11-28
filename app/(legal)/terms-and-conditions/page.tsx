import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/landing/PageHero";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "The terms governing your use of YogSphere Yoga Vidya School's online yoga school, courses, accounts and certificates.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms & Conditions"
        subtitle="The agreement between you and YogSphere Yoga Vidya School."
      />
      <LegalDoc lastUpdated="19 July 2026">
        <p>
          These Terms &amp; Conditions (&ldquo;Terms&rdquo;) govern your use of the
          online school operated by YogSphere Yoga Vidya School (&ldquo;YogSphere
          Online&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;). By creating an
          account, purchasing a course or otherwise using our platform, you agree
          to these Terms. If you do not agree, please do not use the platform.
        </p>

        <h2>1. Eligibility</h2>
        <p>
          You must be at least 18 years old and able to form a binding contract to
          use our platform. By using it, you confirm that the information you
          provide is accurate and that you will keep it up to date.
        </p>

        <h2>2. Your Account</h2>
        <p>
          You are responsible for maintaining the confidentiality of your login
          credentials and for all activity under your account. Accounts are
          personal to you and may not be shared, sold or transferred. Notify us
          immediately of any unauthorised use.
        </p>

        <h2>3. Courses and Enrollment</h2>
        <p>
          Our courses consist of pre-recorded video lessons and related materials.
          Once you purchase a course, you receive access to its content for your
          personal, non-commercial learning. Course structure, lessons and
          included materials may be updated or improved over time.
        </p>

        <h2>4. Pricing and Payment</h2>
        <p>
          Course prices are listed in US Dollars (USD) and are displayed at
          checkout. You may pay through <strong>PayPal</strong>, which charges in
          USD, or through <strong>Razorpay</strong> (UPI, cards, netbanking and
          wallets), which charges the equivalent amount in Indian Rupees (INR)
          using the school&rsquo;s published conversion rate. The exact rupee
          amount is shown before you pay. Applicable platform fees or taxes, if
          any, are also shown before you pay. We may change prices, conversion
          rates and offers at any time, but changes do not affect courses you have
          already purchased.
        </p>

        <h2>5. Access</h2>
        <p>
          Subject to these Terms and continued availability of the platform,
          purchased courses remain accessible to you through your account. Access
          is provided on an &ldquo;as available&rdquo; basis and may occasionally
          be interrupted for maintenance or reasons beyond our control.
        </p>

        <h2>6. Refunds</h2>
        <p>
          Because our courses are digital products delivered instantly, refunds
          are governed by our{" "}
          <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>,
          which forms part of these Terms.
        </p>

        <h2>7. Certificates</h2>
        <p>
          Certificates of completion are issued on satisfying a course&rsquo;s
          requirements. While we are a Yoga Alliance Registered School (RYS 200),
          recognition of any certificate by third parties, studios or employers is
          at their discretion and is not guaranteed by us.
        </p>

        <h2>8. Intellectual Property</h2>
        <p>
          All course videos, text, graphics, logos and other materials are owned by
          or licensed to YogSphere Yoga Vidya School and are protected by intellectual
          property laws. You may not copy, download (except where a feature
          expressly allows it), record, redistribute, publicly display, sell or
          create derivative works from any content without our written permission.
        </p>

        <h2>9. Acceptable Use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>Share your account or course access with others;</li>
          <li>Circumvent security, access controls or payment mechanisms;</li>
          <li>Reproduce or distribute our content outside the platform;</li>
          <li>Upload unlawful, infringing or harmful content (e.g. in reviews or support messages);</li>
          <li>Use the platform in any way that disrupts or harms it or other users.</li>
        </ul>

        <h2>10. Health Disclaimer</h2>
        <p>
          Yoga involves physical activity. Please read our{" "}
          <Link href="/disclaimer">Disclaimer</Link> and consult a qualified
          physician before beginning any practice. You participate at your own risk.
        </p>

        <h2>11. Third-Party Services</h2>
        <p>
          The platform relies on third-party services (such as PayPal and Razorpay
          for payments, and cloud hosting for delivery). Your use of those services
          may be subject to their own terms, and we are not responsible for them.
        </p>

        <h2>12. Disclaimers and Limitation of Liability</h2>
        <p>
          The platform and content are provided &ldquo;as is&rdquo; without
          warranties of any kind. To the maximum extent permitted by law, YogSphere
          Yoga Vidya School shall not be liable for any indirect, incidental or
          consequential damages, and our total liability for any claim shall not
          exceed the amount you paid for the course giving rise to the claim.
        </p>

        <h2>13. Termination</h2>
        <p>
          We may suspend or terminate your access if you breach these Terms or use
          the platform unlawfully. You may stop using the platform at any time.
        </p>

        <h2>14. Governing Law</h2>
        <p>
          These Terms are governed by the laws of India, and the courts at
          Rishikesh/Dehradun, Uttarakhand shall have jurisdiction, subject to any
          mandatory consumer-protection rights available to you locally.
        </p>

        <h2>15. Changes to These Terms</h2>
        <p>
          We may update these Terms from time to time. Continued use of the platform
          after changes take effect constitutes acceptance of the revised Terms.
        </p>

        <h2>16. Contact Us</h2>
        <p>
          Questions about these Terms? Email{" "}
          <a href="mailto:info@hariomyogavidyaschool.com">
            info@hariomyogavidyaschool.com
          </a>{" "}
          or use our <Link href="/contact">Contact page</Link>.
        </p>
      </LegalDoc>
    </>
  );
}
