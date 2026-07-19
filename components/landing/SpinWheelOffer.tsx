"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Gift, Copy, Check, Loader2, PartyPopper } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useAuthModal } from "./AuthModalProvider";
import { LotusMark } from "./Motifs";

/** Wheel segments in display order + a color per wedge. Must match lib/spin.ts. */
const SEGMENTS = [5, 10, 15, 20, 25];
const COLORS = ["#c89b3c", "#734875", "#1a2b4a", "#a67d26", "#5c3a5e"];
const SEG = 360 / SEGMENTS.length; // 72°

const CONIC = `conic-gradient(from 0deg, ${COLORS.map(
  (c, i) => `${c} ${i * SEG}deg ${(i + 1) * SEG}deg`
).join(", ")})`;

type Phase = "loading" | "ready" | "spinning" | "done";

export function SpinWheelOffer() {
  const { status } = useSession();
  const { openAuth } = useAuthModal();

  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("loading");
  const [percent, setPercent] = useState<number | null>(null);
  const [couponCode, setCouponCode] = useState<string>("");
  const [spinTurns, setSpinTurns] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleTriggerClick() {
    if (status === "loading") return;
    if (status !== "authenticated") {
      openAuth("login", "/");
      return;
    }
    setOpen(true);
    loadStatus();
  }

  async function loadStatus() {
    setPhase("loading");
    setError(null);
    try {
      const res = await fetch("/api/spin");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }
      if (data.spun) {
        setPercent(data.percent ?? null);
        setCouponCode(data.couponCode ?? "");
        setPhase("done");
      } else {
        setPhase("ready");
      }
    } catch {
      setError("Network error — please try again.");
    }
  }

  async function spin() {
    if (phase !== "ready") return;
    setPhase("spinning");
    setError(null);
    try {
      const res = await fetch("/api/spin", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Spin failed");
        setPhase("ready");
        return;
      }
      const pct: number = data.percent;
      setPercent(pct);
      setCouponCode(data.couponCode ?? "");

      // Land the winning segment under the top pointer: several full turns minus
      // the segment's center offset, plus a little jitter (kept inside the wedge).
      const index = Math.max(0, SEGMENTS.indexOf(pct));
      const jitter = (Math.random() * 2 - 1) * (SEG / 2 - 12);
      setSpinTurns(6 * 360 - (index * SEG + SEG / 2) + jitter);

      window.setTimeout(() => setPhase("done"), 4300);
    } catch {
      setError("Network error — please try again.");
      setPhase("ready");
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(couponCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard may be unavailable; the code is visible to copy manually */
    }
  }

  const wheelSpinning = phase === "spinning" || phase === "done";

  return (
    <>
      {/* Fixed trigger tab — right edge, vertically centered */}
      <button
        type="button"
        onClick={handleTriggerClick}
        aria-label="Spin & Win a discount"
        className="fixed right-0 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-2 rounded-l-2xl bg-linear-to-b from-plum to-plum-dark py-4 pl-3 pr-2.5 text-white shadow-[0_10px_28px_-6px_rgba(115,72,117,0.6)] ring-1 ring-white/25 transition-all hover:pr-3.5"
      >
        <Gift size={18} />
        <span className="text-[12px] font-bold uppercase tracking-wider [writing-mode:vertical-rl]">
          Spin &amp; Win
        </span>
      </button>

      <Modal open={open} onClose={() => setOpen(false)}>
        <div className="text-center">
          {phase === "done" && percent != null ? (
            <>
              <span className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-gold-soft text-gold-dark">
                <PartyPopper size={26} />
              </span>
              <h2 className="mb-1 font-serif text-[26px] font-semibold text-navy">
                You won {percent}% off!
              </h2>
              <p className="mb-5 text-[13.5px] text-ink-muted">
                Use this code at checkout — it&rsquo;s valid for 7 days.
              </p>
              <div className="mb-2 flex items-center justify-between gap-3 rounded-[12px] border border-dashed border-plum/40 bg-plum-soft/50 px-4 py-3">
                <span className="font-mono text-[18px] font-bold tracking-wider text-plum-dark">
                  {couponCode || "—"}
                </span>
                <button
                  type="button"
                  onClick={copyCode}
                  className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-plum"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <Link
                href="/courses"
                onClick={() => setOpen(false)}
                className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-linear-to-br from-plum to-plum-dark px-6 py-3 text-[14px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(115,72,117,0.75)] transition-transform hover:-translate-y-0.5"
              >
                Browse Courses
              </Link>
            </>
          ) : (
            <>
              <h2 className="mb-1 font-serif text-[26px] font-semibold text-navy">
                Spin &amp; Win!
              </h2>
              <p className="mb-6 text-[13.5px] text-ink-muted">
                One free spin — win up to <strong>25% off</strong> your course.
              </p>

              {/* Wheel */}
              <div className="relative mx-auto size-64">
                {/* pointer */}
                <div className="absolute -top-1.5 left-1/2 z-20 size-0 -translate-x-1/2 border-x-[11px] border-t-[18px] border-x-transparent border-t-gold drop-shadow" />
                {/* rotating disc */}
                <div
                  className={`size-full rounded-full border-4 border-white shadow-card-lg ${
                    wheelSpinning ? "animate-wheel-spin" : ""
                  }`}
                  style={
                    {
                      background: CONIC,
                      "--spin-turns": `${spinTurns}deg`,
                    } as CSSProperties
                  }
                >
                  {SEGMENTS.map((pct, i) => {
                    const a = ((i * SEG + SEG / 2) * Math.PI) / 180;
                    const r = 96;
                    const x = Math.sin(a) * r;
                    const y = -Math.cos(a) * r;
                    return (
                      <span
                        key={pct}
                        className="absolute left-1/2 top-1/2 text-[15px] font-bold text-white drop-shadow"
                        style={{
                          transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
                        }}
                      >
                        {pct}%
                      </span>
                    );
                  })}
                </div>
                {/* center hub (fixed, does not rotate) */}
                <div className="absolute left-1/2 top-1/2 z-10 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-navy text-gold-soft shadow-card">
                  <LotusMark className="h-6 w-6" />
                </div>
              </div>

              {error && (
                <p className="mt-4 text-[13px] font-medium text-red-600">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={spin}
                disabled={phase !== "ready"}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-linear-to-br from-plum to-plum-dark px-6 py-3 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(115,72,117,0.75)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {phase === "loading" && <Loader2 size={16} className="animate-spin" />}
                {phase === "spinning"
                  ? "Spinning…"
                  : phase === "loading"
                    ? "Loading…"
                    : "Spin the Wheel"}
              </button>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
