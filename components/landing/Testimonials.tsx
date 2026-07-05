import { SectionHead } from "./SectionHead";
import { Avatar } from "@/components/ui/Avatar";

const STORIES = [
  {
    quote:
      "I trained with Hari Om online from London and the depth was incredible. The teachers treat you like family — I now teach at two studios here.",
    name: "Emma Wilson",
    country: "United Kingdom",
  },
  {
    quote:
      "The recorded format meant I could keep my job while training. The curriculum is authentic — real Rishikesh teaching, not a watered-down version.",
    name: "Vikram Sethi",
    country: "Canada",
  },
  {
    quote:
      "The certificate was accepted by Yoga Alliance without any issue. Best investment I've made in my practice and my new career.",
    name: "Carlos Rivera",
    country: "Mexico",
  },
];

export function Testimonials() {
  return (
    <section id="stories" className="mx-auto max-w-[1180px] scroll-mt-16 px-5 py-[78px] md:px-8">
      <SectionHead
        badge="Student Stories"
        title="3,000+ Graduates, One Community"
      />
      <div className="grid gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
        {STORIES.map((s) => (
          <div
            key={s.name}
            className="flex flex-col rounded-[16px] border border-sand bg-white p-6 shadow-card"
          >
            <span className="mb-3 text-[15px] tracking-wide text-saffron">
              ★★★★★
            </span>
            <p className="mb-5 flex-1 text-[13.5px] italic leading-relaxed text-ink-soft">
              “{s.quote}”
            </p>
            <div className="flex items-center gap-3">
              <Avatar name={s.name} tone="soft" size="md" />
              <span>
                <p className="text-[13.5px] font-bold text-navy">{s.name}</p>
                <p className="text-[11.5px] text-ink-muted">{s.country}</p>
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
