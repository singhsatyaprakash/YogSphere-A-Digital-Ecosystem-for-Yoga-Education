"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { SectionHead } from "./SectionHead";

/** Marketing FAQ — hardcoded from the homepage mock; also drives the FAQPage schema. */
const HOME_FAQS: { q: string; a: string }[] = [
  {
    q: "Is this online yoga teacher training certificate recognized by Yoga Alliance?",
    a: "Yes. Hari Om Yoga Vidya School is a Yoga Alliance Registered School (RYS 200), and our 100, 200, and 300-hour online courses follow the same curriculum standards as our in-person Rishikesh training.",
  },
  {
    q: "Do I need to attend live classes, or can I learn at my own pace?",
    a: "All our courses are pre-recorded and fully self-paced — study whenever suits you, on any device, with lifetime access to your lessons.",
  },
  {
    q: "How is online training different from training in Rishikesh?",
    a: "The curriculum, teachers, and certification are the same authentic training our Rishikesh school has taught for 15+ years — online simply removes the need to travel. If you'd prefer an immersive, in-person experience, our residential courses remain available at hariomyogavidyaschool.com.",
  },
  {
    q: "What do I need to get started?",
    a: "Just a yoga mat, a device with internet access, and the willingness to practice. No prior teaching experience is required for the 100-hour course.",
  },
  {
    q: "How long do I have access to the course?",
    a: "You get lifetime access to your course recordings and can revisit lessons anytime.",
  },
  {
    q: "What payment methods do you accept?",
    a: "Courses are charged securely via PayPal or Razorpay. Razorpay covers UPI, Indian credit and debit cards, netbanking and wallets; PayPal covers international cards.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-16 bg-linen py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="mx-auto max-w-[1180px] px-5 md:px-8">
        <SectionHead eyebrow="Questions" title="Frequently Asked Questions" />
        <div className="mx-auto max-w-[760px] space-y-3">
          {HOME_FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div
                key={f.q}
                className="overflow-hidden rounded-[14px] border border-sand bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-[14.5px] font-semibold text-navy">
                    {f.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-gold-dark transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-5 pb-5 text-[13.5px] leading-relaxed text-ink-muted">
                    {f.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
