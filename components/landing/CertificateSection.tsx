import { CheckCircle2, GraduationCap } from "lucide-react";

const CHECKLIST = [
  "Yoga Alliance recognized — accepted at studios worldwide",
  "Issued once you complete your final module",
  "Downloadable PDF + shareable directly to LinkedIn",
  "Verifiable certificate ID for employers & studios",
];

export function CertificateSection() {
  return (
    <section className="border-y border-sand bg-white py-[78px]">
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-5 md:px-8 lg:grid-cols-2">
        {/* Certificate visual */}
        <div className="mx-auto w-full max-w-[440px] rounded-[16px] border-2 border-saffron-soft bg-white p-9 text-center shadow-card-lg">
          <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-saffron-soft">
            <GraduationCap size={28} className="text-saffron-dark" />
          </span>
          <h3 className="mb-2 text-lg font-bold text-navy">
            Certificate of Completion
          </h3>
          <p className="text-[12px] text-ink-muted">This certifies that</p>
          <div className="mx-auto my-3 h-px w-3/4 bg-sand" />
          <p className="text-[22px] font-bold text-navy">Your Name Here</p>
          <div className="mx-auto my-3 h-px w-3/4 bg-sand" />
          <p className="text-[12px] leading-relaxed text-ink-muted">
            has successfully completed the 200-Hour Yoga Teacher Training
            <br />
            Yoga Alliance RYS 200
          </p>
        </div>

        <div>
          <span className="mb-3 inline-block rounded-[20px] bg-saffron-soft px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-wide text-saffron-dark">
            Real Accreditation
          </span>
          <h2 className="mb-4 text-[26px] font-bold tracking-tight text-navy md:text-[32px]">
            A Certificate That Actually Opens Doors
          </h2>
          <ul className="space-y-3.5">
            {CHECKLIST.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2
                  size={19}
                  className="mt-0.5 shrink-0 text-wa-green-dark"
                />
                <span className="text-[14px] text-ink-soft">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
