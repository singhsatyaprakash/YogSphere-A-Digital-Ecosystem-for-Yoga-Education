import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/landing/PageHero";
import { LegalDoc } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Health, results and general disclaimers for the online yoga courses offered by YogSphere Yoga Vidya School.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Disclaimer"
        subtitle="Please read this before you begin your practice."
      />
      <LegalDoc lastUpdated="19 July 2026">
        <p>
          The information and courses provided by YogSphere Yoga Vidya School
          (&ldquo;YogSphere Online&rdquo;) are for general educational purposes only.
          By using our platform and practising with our content, you acknowledge
          and agree to the following.
        </p>

        <h2>1. Health &amp; Medical Disclaimer</h2>
        <p>
          Yoga, meditation, pranayama (breathing) and related practices involve
          physical and mental exertion. Our content is <strong>not medical
          advice</strong> and is not a substitute for professional diagnosis or
          treatment. Consult a qualified physician before beginning any yoga,
          exercise, breathing or dietary program, especially if you are pregnant,
          recovering from injury or surgery, or have any medical condition.
        </p>

        <h2>2. Practise at Your Own Risk</h2>
        <p>
          You are responsible for practising safely and within your own limits.
          Never force a posture or breath, and stop immediately if you feel pain,
          dizziness or discomfort. By participating, you assume full responsibility
          for any risk of injury and release YogSphere Yoga Vidya School and its
          teachers from liability to the fullest extent permitted by law.
        </p>

        <h2>3. No Guarantee of Results</h2>
        <p>
          Individual results vary. We make no guarantee regarding any specific
          health, fitness, spiritual, professional or financial outcome from
          completing our courses.
        </p>

        <h2>4. Certification &amp; Recognition</h2>
        <p>
          YogSphere Yoga Vidya School is a Yoga Alliance Registered School (RYS 200).
          Completing a course and receiving a certificate does not guarantee
          employment, and recognition of any certificate by studios, employers or
          other organisations is at their sole discretion.
        </p>

        <h2>5. Accuracy of Content</h2>
        <p>
          We strive to keep our content accurate and up to date, but we make no
          warranty that it is complete, current or error-free. Content may be
          updated or changed at any time.
        </p>

        <h2>6. External Links</h2>
        <p>
          Our platform may reference or link to third-party websites and services.
          We are not responsible for the content, policies or practices of those
          third parties.
        </p>

        <h2>7. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by law, YogSphere Yoga Vidya School shall
          not be liable for any injury, loss or damage arising from your use of our
          content or platform. This Disclaimer forms part of, and should be read
          with, our <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>.
        </p>

        <h2>8. Contact Us</h2>
        <p>
          Questions? Email{" "}
          <a href="mailto:info@hariomyogavidyaschool.com">
            info@hariomyogavidyaschool.com
          </a>{" "}
          or use our <Link href="/contact">Contact page</Link>.
        </p>
      </LegalDoc>
    </>
  );
}
