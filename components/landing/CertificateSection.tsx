import Link from "next/link";
import { Check, ShieldCheck } from "lucide-react";
import { LotusMark, LeafSprig, Mandala } from "./Motifs";
import { Reveal } from "./Reveal";

const CHECKLIST = [
  "Yoga Alliance recognised — accepted at studios worldwide",
  "Issued once you complete your final module",
  "Downloadable PDF + shareable directly to LinkedIn",
  "Verifiable certificate ID for employers & studios",
];

export function CertificateSection() {
  return (
    <section className="relative overflow-hidden bg-white py-24">
      <Mandala className="pointer-events-none absolute -right-28 top-8 h-96 w-96 text-gold/6" />
      <div className="relative mx-auto grid max-w-[1180px] items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
        {/* Certificate visual */}
        <Reveal className="relative mx-auto w-full max-w-[460px]">
          <div className="rounded-[20px] border border-gold/40 bg-linen p-2.5 shadow-card-lg">
            <div className="rounded-[14px] border border-gold/30 bg-white px-9 py-10 text-center">
              <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full border border-gold/40 bg-gold-soft text-plum">
                <LotusMark className="h-9 w-9" />
              </span>
              <p className="font-serif text-[13px] uppercase tracking-[0.3em] text-gold-dark">
                Certificate of Completion
              </p>
              <div className="mx-auto my-4 flex items-center justify-center gap-2 text-gold">
                <LeafSprig className="h-2 w-7 -scale-x-100" />
                <span className="text-[11px] text-ink-muted">This certifies that</span>
                <LeafSprig className="h-2 w-7" />
              </div>
              <p className="font-serif text-[30px] font-medium italic text-navy">
                Your Name Here
              </p>
              <div className="mx-auto my-4 h-px w-3/4 bg-sand" />
              <p className="text-[12px] leading-relaxed text-ink-muted">
                has successfully completed the 200-Hour Yoga Teacher Training
                <br />
                Yoga Alliance RYS 200
              </p>
            </div>
          </div>
        </Reveal>

        <div>
          <span className="mb-4 inline-flex items-center gap-2.5 text-[13px] font-medium uppercase tracking-[0.22em] text-gold-dark">
            <LeafSprig className="h-2.5 w-8 text-gold" />
            Real Accreditation
          </span>
          <h2 className="mb-5 font-serif text-[34px] font-medium leading-[1.15] tracking-tight text-navy md:text-[42px]">
            A Certificate That Actually Opens Doors
          </h2>
          <ul className="space-y-4">
            {CHECKLIST.map((item) => (
              <li key={item} className="flex items-start gap-3.5">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-plum-soft text-plum-dark">
                  <Check size={14} strokeWidth={2.5} />
                </span>
                <span className="text-[14.5px] leading-relaxed text-ink-soft">{item}</span>
              </li>
            ))}
          </ul>

          {/* Guarantee strip */}
          <div className="mt-8 flex items-start gap-4 rounded-[18px] border border-gold/40 bg-gold-soft/60 p-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-white text-gold-dark shadow-card">
              <ShieldCheck size={20} />
            </span>
            <div>
              <p className="text-[14px] font-bold text-navy">
                Enroll with confidence — 7-day guarantee
              </p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-ink-muted">
                Not the right fit? Tell us within 7 days of starting and we&rsquo;ll
                make it right — see our{" "}
                <Link
                  href="/refund-policy"
                  className="font-semibold text-plum-dark underline underline-offset-2 hover:text-plum"
                >
                  refund policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
