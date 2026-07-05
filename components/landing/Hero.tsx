import { Play, CheckCircle2, Trophy } from "lucide-react";

const STATS = [
  { value: "3,000+", label: "Alumni Worldwide" },
  { value: "15+", label: "Years Teaching" },
  { value: "71%", label: "Course Completion" },
  { value: "4.9★", label: "Student Rating" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(160deg,#1a2b4a_0%,#22355c_55%,#2a3f68_100%)] pb-[90px] pt-[76px] text-white">
      {/* saffron glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(232,134,26,0.18),transparent_70%)]" />

      <div className="mx-auto grid max-w-[1180px] items-center gap-14 px-5 md:px-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="mb-5 inline-flex items-center gap-1.5 rounded-[20px] bg-white/10 px-3.5 py-1.5 text-[12px] font-semibold">
            🕉️ Yoga Alliance Certified · Rishikesh, India
          </span>
          <h1 className="mb-4 text-[32px] font-bold leading-[1.15] tracking-tight md:text-[43px]">
            Become a Certified Yoga Teacher,{" "}
            <span className="text-saffron">Anywhere in the World.</span>
          </h1>
          <p className="mb-7 max-w-[480px] text-[15px] leading-relaxed text-[#c3cadd]">
            Authentic teacher training from Hari Om Yoga Vidya School,
            Rishikesh — recorded courses taught by real Himalayan teachers,
            with certification that studios worldwide recognize.
          </p>
          <div className="mb-10 flex flex-wrap gap-3.5">
            <a
              href="#courses"
              className="inline-flex items-center justify-center rounded-[10px] bg-saffron px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-px hover:bg-saffron-dark"
            >
              Explore Courses
            </a>
            <a
              href="#how"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-px hover:border-white/60"
            >
              <Play size={15} className="fill-current" /> How It Works
            </a>
          </div>
          <div className="flex flex-wrap gap-6 md:gap-0">
            {STATS.map((s, i) => (
              <div
                key={s.label}
                className={
                  i === 0
                    ? "md:pr-7"
                    : "md:border-l md:border-white/15 md:px-7"
                }
              >
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-[11.5px] text-[#a9b1c8]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Visual */}
        <div className="relative hidden lg:block">
          <div className="rounded-[20px] border border-white/15 bg-white/8 p-4 backdrop-blur-sm">
            <div className="flex aspect-[4/3] items-center justify-center rounded-[14px] bg-[linear-gradient(135deg,#0e1626,#1a2b4a_60%,#c96f0f)]">
              <span className="flex size-16 items-center justify-center rounded-full border border-white/40 bg-white/15 backdrop-blur-sm">
                <Play size={22} className="ml-1 fill-white text-white" />
              </span>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-6 flex items-center gap-3 rounded-[14px] bg-white px-4 py-3 text-navy shadow-card-lg">
            <span className="flex size-9 items-center justify-center rounded-[9px] bg-wa-green-soft">
              <CheckCircle2 size={18} className="text-wa-green-dark" />
            </span>
            <span>
              <p className="text-[12.5px] font-bold">Learn at Your Pace</p>
              <p className="text-[11px] text-ink-muted">
                Lifetime access · All devices
              </p>
            </span>
          </div>
          <div className="absolute -right-4 -top-5 flex items-center gap-3 rounded-[14px] bg-white px-4 py-3 text-navy shadow-card-lg">
            <span className="flex size-9 items-center justify-center rounded-[9px] bg-saffron-soft">
              <Trophy size={18} className="text-saffron-dark" />
            </span>
            <span>
              <p className="text-[12.5px] font-bold">312 Certified</p>
              <p className="text-[11px] text-ink-muted">This Year</p>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustBar() {
  const items = [
    <>🏅 Yoga Alliance Registered School (RYS 200)</>,
    <>
      <span className="text-saffron">★★★★★</span> 4.9/5 from 340+ student
      reviews
    </>,
    <>🌍 Students from 40+ countries</>,
    <>📍 Rooted in Tapovan, Rishikesh since 2011</>,
  ];
  return (
    <div className="border-b border-sand bg-white py-[22px]">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 md:justify-between md:px-8">
        {items.map((item, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
