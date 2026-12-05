"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EP3, MEDIA, tracePath } from "./aloha";
import { Clip } from "./Clip";

const EASE = [0.22, 1, 0.36, 1] as const;

type Action = "inspect" | "correct" | "flag" | "exclude";
const ACTIONS: { key: Action; label: string; text: string; icon: string }[] = [
  { key: "inspect", label: "Inspect", text: "Every episode is checked against criteria agreed before production: automated checks first, then targeted human review.", icon: "M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z M10.6 10.6 14 14" },
  { key: "correct", label: "Correct", text: "Fixable defects are repaired and recorded, such as a camera stream re-synchronised to the joint encoders.", icon: "M2.5 8.5l3 3 8-8" },
  { key: "flag", label: "Flag", text: "Uncertain cases are marked for review and reported, such as a partial occlusion of the gripper.", icon: "M3 14V2.5h8l-1.5 3 1.5 3H3" },
  { key: "exclude", label: "Exclude", text: "Episodes that fail acceptance criteria are removed and logged with the reason, never silently dropped.", icon: "M3 3l10 10M13 3 3 13" },
];

/* Example review over real episodes of the dataset (statuses are illustrative). */
const REVIEW: Record<number, { status: Action; note: string }> = {
  12: { status: "correct", note: "Re-synced · Δt 18 ms" },
  26: { status: "flag", note: "Gripper occluded 0.6 s" },
  40: { status: "exclude", note: "Incomplete grasp" },
};

const CHECKS = ["Frames 400 / 400", "Sync ±2 ms", "Exposure OK", "Joint limits OK"];

export function VerificationVisual() {
  const video = useRef<HTMLVideoElement>(null);
  const head = useRef<SVGLineElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { margin: "0px 0px -10% 0px" });

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView]);

  // playhead + clock follow the real video time
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = video.current;
      if (v && head.current && clock.current) {
        const t = v.currentTime || 0;
        const x = (t / EP3.seconds) * 400;
        head.current.setAttribute("x1", String(x));
        head.current.setAttribute("x2", String(x));
        clock.current.textContent = `00:0${Math.floor(t)}.${String(Math.floor((t % 1) * 100)).padStart(2, "0")}`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={box} className="flex flex-col gap-3">
      {/* real recording with a QC overlay */}
      <div className="relative overflow-hidden rounded-lg border border-white/10 bg-black">
        <Clip ref={video} base={MEDIA.top} poster={MEDIA.poster} className="block aspect-[16/10] w-full object-cover opacity-90" />
        <div className="trust-scan pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-amber/15 to-transparent motion-reduce:hidden" />
        <div className="pointer-events-none absolute inset-0 font-mono text-[10px] tracking-[0.1em] uppercase">
          <div className="absolute top-2.5 left-3 flex items-center gap-2 rounded bg-black/60 px-2 py-1 text-fg">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ember" /> EP 003 · cam_high
          </div>
          <div className="absolute top-2.5 right-3 rounded bg-black/60 px-2 py-1 text-fg tabular-nums">
            <span ref={clock}>00:00.00</span><span className="max-sm:hidden"> / 00:08.00</span>
          </div>
          <div className="absolute right-3 bottom-2.5 left-3 flex flex-wrap gap-1.5">
            {CHECKS.map((c, i) => (
              <motion.span
                key={c}
                initial={{ opacity: 0, y: 6 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.3 + i * 0.25, duration: 0.5, ease: EASE }}
                className={`rounded bg-black/70 px-2 py-1 text-[#8fdc9a] ${i > 1 ? "max-sm:hidden" : ""}`}
              >
                ✓ {c}
              </motion.span>
            ))}
          </div>
          {(["top-1 left-1 border-t border-l", "top-1 right-1 border-t border-r", "bottom-1 left-1 border-b border-l", "bottom-1 right-1 border-b border-r"] as const).map((c) => (
            <span key={c} className={`absolute h-3 w-3 border-amber/70 ${c}`} />
          ))}
        </div>
      </div>

      {/* real joint traces, synced to the video */}
      <div className="rounded-lg border border-white/10 bg-ink/80 px-3 pt-2 pb-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
          <span>observation.state · 50 Hz</span>
          <span className="flex gap-3">
            <span className="text-sun">— left_gripper</span>
            <span className="text-ember">— right_gripper</span>
          </span>
        </div>
        <svg viewBox="0 0 400 64" className="mt-1 block h-auto w-full" aria-label="Gripper positions over the 8 second episode">
          {[16, 32, 48].map((y) => (
            <line key={y} x1={0} x2={400} y1={y} y2={y} stroke="rgba(255,255,255,.05)" />
          ))}
          <path d={tracePath(EP3.series.left_gripper, 400, 64)} fill="none" stroke="#ffd43b" strokeWidth={1.4} />
          <path d={tracePath(EP3.series.right_gripper, 400, 64)} fill="none" stroke="#ee5524" strokeWidth={1.4} />
          <line ref={head} x1={0} x2={0} y1={0} y2={64} stroke="#ecebe6" strokeWidth={1} />
        </svg>
      </div>

    </div>
  );
}

export function VerificationControls({ action, onPick }: { action: Action; onPick: (a: Action) => void }) {
  const current = ACTIONS.find((a) => a.key === action)!;
  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {ACTIONS.map((a) => (
          <button
            key={a.key}
            type="button"
            onClick={() => onPick(a.key)}
            aria-pressed={a.key === action}
            className={`flex items-center gap-2.5 rounded-md border px-3.5 py-3 text-left font-mono text-[12px] tracking-[0.06em] uppercase transition-colors ${
              a.key === action ? "border-amber/60 bg-amber/10 text-fg" : "border-white/10 bg-ink text-dim hover:border-white/25 hover:text-fg"
            }`}
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={a.icon} />
            </svg>
            {a.label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={current.key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-4 min-h-[4.5rem] text-[14px] leading-relaxed text-dim"
        >
          {current.text}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

export function ReviewStrip({ action }: { action: Action }) {
  return (
    <div className="flex flex-col gap-3">
      {/* example review over real episodes */}
      <div className="grid grid-cols-4 gap-2">
        {MEDIA.thumbs.map((t) => {
          const r = REVIEW[t.ep];
          const lit = action === "inspect" || r?.status === action;
          const tone = r?.status === "exclude" ? "border-ember" : r?.status === "flag" ? "border-amber" : r?.status === "correct" ? "border-sun" : "border-[#8fdc9a]/70";
          return (
            <figure key={t.ep} className={`relative transition-opacity duration-500 ${lit ? "opacity-100" : "opacity-35"}`}>
              <div className={`relative overflow-hidden rounded border ${lit ? tone : "border-white/10"} transition-colors duration-500`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.src} alt={`Episode ${t.ep}`} className={`block aspect-[4/3] w-full object-cover ${r?.status === "exclude" && lit ? "grayscale" : ""}`} loading="lazy" />
                {r?.status === "exclude" && lit && <span className="absolute inset-0 bg-[linear-gradient(to_top_right,transparent_calc(50%-1px),#ee5524,transparent_calc(50%+1px))]" />}
                {action === "inspect" && <span className="trust-sweep absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent motion-reduce:hidden" style={{ animationDelay: `${(t.ep % 8) * 0.12}s` }} />}
              </div>
              <figcaption className="mt-1 font-mono text-[9.5px] tracking-[0.06em] text-faint">EP {String(t.ep).padStart(3, "0")}</figcaption>
            </figure>
          );
        })}
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={action}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.3 }}
          className="font-mono text-[11px] tracking-[0.04em] text-dim"
        >
          {action === "inspect"
            ? "8 / 8 episodes inspected · 4 automated checks + human review"
            : Object.entries(REVIEW)
                .filter(([, r]) => r.status === action)
                .map(([ep, r]) => `EP ${ep.padStart(3, "0")} · ${r.note}`)
                .join("")}
          <span className="text-faint"> · example review</span>
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

export const VERIFY_ACTIONS = ACTIONS.map((a) => a.key);
export type { Action };

/** Cycles through the actions until the visitor picks one. */
export function useAutoCycle<T>(items: readonly T[], ms: number) {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % items.length), ms);
    return () => window.clearInterval(id);
  }, [held, items.length, ms]);
  return [items[i], (v: T) => (setHeld(true), setI(items.indexOf(v)))] as const;
}
