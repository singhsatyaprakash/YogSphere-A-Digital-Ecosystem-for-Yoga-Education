"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

/** Bump the version to re-show the tour after a meaningful UI change. */
const TOUR_KEY = "hariom.tour.dashboard.v1";
/** Fire `window.dispatchEvent(new Event(TOUR_EVENT))` to replay the tour on demand. */
export const TOUR_EVENT = "hariom:tour";

const PAD = 8; // breathing room around the highlighted element
const GAP = 14; // distance between the spotlight and the tooltip
const TIP_H = 200; // rough tooltip height, used only for placement math

interface Step {
  title: string;
  body: string;
  /**
   * CSS selectors tried in order; the first *visible* match is the target.
   * Omit for a centred welcome/finish card with no spotlight.
   */
  target?: string[];
}

function buildSteps(firstName: string): Step[] {
  return [
    {
      title: `Namaste, ${firstName} 🙏`,
      body: "Here's a quick 30-second tour of your learning portal. You can skip it anytime.",
    },
    {
      title: "Your menu",
      body: "Reach your courses, certificates, community and settings from here. On a phone this sits along the bottom of the screen.",
      target: ['[data-tour="nav"]', 'nav[aria-label="Primary"]'],
    },
    {
      title: "Progress at a glance",
      body: "A quick snapshot of courses enrolled, lessons completed, courses finished, and certificates earned.",
      target: ['[data-tour="stats"]'],
    },
    {
      title: "Continue learning",
      body: "Jump back into a course and pick up exactly where you left off — the bar shows how far along you are.",
      target: ['[data-tour="continue"]'],
    },
    {
      title: "Announcements",
      body: "Updates and notices from your teachers and the academy land here.",
      target: ['[data-tour="announcements"]'],
    },
    {
      title: "Your account",
      body: "Tap your avatar for profile, settings and sign out. That's it — happy learning!",
      target: ['[data-tour="account"]'],
    },
  ];
}

interface TipPos {
  top: number | string;
  left: number | string;
  width: number;
  transform?: string;
}

export function DashboardTour({ firstName }: { firstName: string }) {
  const steps = useMemo(() => buildSteps(firstName), [firstName]);
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [tip, setTip] = useState<TipPos | null>(null);

  /** First selector whose element is actually rendered and visible. */
  const getEl = useCallback((selectors?: string[]) => {
    if (!selectors) return null;
    for (const sel of selectors) {
      const el = document.querySelector<HTMLElement>(sel);
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) return el;
      }
    }
    return null;
  }, []);

  /** Nearest step from `from`, walking in `dir`, whose target is visible. */
  const findStep = useCallback(
    (from: number, dir: number) => {
      for (let i = from; i >= 0 && i < steps.length; i += dir) {
        if (!steps[i].target || getEl(steps[i].target)) return i;
      }
      return -1;
    },
    [getEl, steps]
  );

  const start = useCallback(() => {
    const first = findStep(0, 1);
    if (first === -1) return;
    setIndex(first);
    setActive(true);
  }, [findStep]);

  const finish = useCallback(() => {
    setActive(false);
    try {
      localStorage.setItem(TOUR_KEY, "done");
    } catch {
      /* private mode / storage disabled — tour simply shows again next time */
    }
  }, []);

  const next = useCallback(() => {
    const n = findStep(index + 1, 1);
    if (n === -1) finish();
    else setIndex(n);
  }, [index, findStep, finish]);

  const back = useCallback(() => {
    const p = findStep(index - 1, -1);
    if (p !== -1) setIndex(p);
  }, [index, findStep]);

  // Auto-start once for first-time visitors; allow manual replay via TOUR_EVENT.
  useEffect(() => {
    let seen = true;
    try {
      seen = localStorage.getItem(TOUR_KEY) === "done";
    } catch {
      seen = false;
    }
    const timer = seen ? undefined : window.setTimeout(start, 550);
    const replay = () => start();
    window.addEventListener(TOUR_EVENT, replay);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener(TOUR_EVENT, replay);
    };
  }, [start]);

  // Measure the current target and place the tooltip; keep it in sync on
  // scroll/resize so the spotlight tracks the element.
  useEffect(() => {
    if (!active) return;
    const el = getEl(steps[index].target);
    el?.scrollIntoView({ block: "center", inline: "nearest" });

    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const width = Math.min(320, vw - 32);

      if (!el) {
        setRect(null);
        setTip({ top: "50%", left: "50%", width, transform: "translate(-50%,-50%)" });
        return;
      }

      const r = el.getBoundingClientRect();
      setRect(r);

      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const clampX = (x: number) => Math.min(Math.max(x, 16), vw - width - 16);
      const clampY = (y: number) => Math.min(Math.max(y, 16), Math.max(16, vh - 16 - TIP_H));

      const spaceBelow = vh - r.bottom - GAP - PAD;
      const spaceAbove = r.top - GAP - PAD;
      const spaceRight = vw - r.right - GAP - PAD;
      const spaceLeft = r.left - GAP - PAD;

      let top: number;
      let left: number;
      let transform: string | undefined;

      if (spaceBelow >= TIP_H) {
        top = r.bottom + PAD + GAP;
        left = clampX(cx - width / 2);
      } else if (spaceRight >= width) {
        left = r.right + PAD + GAP;
        top = clampY(cy - TIP_H / 2);
      } else if (spaceAbove >= TIP_H) {
        top = r.top - PAD - GAP;
        left = clampX(cx - width / 2);
        transform = "translateY(-100%)";
      } else if (spaceLeft >= width) {
        left = r.left - PAD - GAP - width;
        top = clampY(cy - TIP_H / 2);
      } else {
        top = r.bottom + PAD + GAP;
        left = clampX(cx - width / 2);
      }

      setTip({ top, left, width, transform });
    };

    const raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [active, index, getEl, steps]);

  // Keyboard: Escape skips, arrows step through. (Enter is deliberately left to
  // the focused button so it doesn't advance twice.)
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, finish, next, back]);

  if (!active || !tip) return null;

  const step = steps[index];
  const visible = steps.filter((s) => !s.target || getEl(s.target));
  const stepNo = visible.indexOf(step) + 1;
  const isFirst = findStep(index - 1, -1) === -1;
  const isLast = findStep(index + 1, 1) === -1;

  return (
    <div className="fixed inset-0 z-100">
      {/* Transparent layer that swallows clicks on the rest of the page.
          The visible dimming comes from the spotlight's huge box-shadow. */}
      <div className="absolute inset-0" />

      {rect ? (
        <div
          className="pointer-events-none absolute rounded-[14px] ring-2 ring-white/70 transition-all duration-300 motion-reduce:transition-none"
          style={{
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
            boxShadow: "0 0 0 9999px rgba(26,43,74,0.62)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-navy/60" />
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-label={step.title}
        className="absolute rounded-[16px] border border-sand bg-white p-4 shadow-card-lg transition-all duration-300 motion-reduce:transition-none"
        style={{ top: tip.top, left: tip.left, width: tip.width, transform: tip.transform }}
      >
        <button
          type="button"
          onClick={finish}
          aria-label="Skip tour"
          className="absolute right-2.5 top-2.5 flex size-7 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-navy-soft hover:text-navy"
        >
          <X size={15} />
        </button>

        <p className="pr-6 text-[15px] font-bold text-navy">{step.title}</p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{step.body}</p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" aria-label={`Step ${stepNo} of ${visible.length}`}>
            {visible.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === stepNo - 1 ? "w-4 bg-plum" : "w-1.5 bg-sand"
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={back}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[9px] px-2.5 py-1.5 text-[12.5px] font-semibold text-ink-muted transition-colors hover:bg-navy-soft hover:text-navy"
              >
                <ArrowLeft size={13} /> Back
              </button>
            )}
            <Button size="sm" onClick={next}>
              {isLast ? "Done" : "Next"}
              {!isLast && <ArrowRight size={13} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
