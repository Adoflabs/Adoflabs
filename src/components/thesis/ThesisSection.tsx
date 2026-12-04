"use client";

import { motion } from "motion/react";
import { useCallback, useState } from "react";
import { ConsequenceScene, OBJS, type Phase, type Readout } from "./ConsequenceScene";

const EASE = [0.22, 1, 0.36, 1] as const;
const PHASES: { key: Phase; label: string }[] = [
  { key: "predict", label: "Predict" },
  { key: "act", label: "Act" },
  { key: "observe", label: "Observe" },
  { key: "update", label: "Update" },
];

const POINTS = [
  "Physical intelligence requires more than learning to perform a task. Machines must understand how their actions change the world, why outcomes differ and how to adapt.",
  "Adoflabs is an applied research and engineering company building towards that capability, starting with the data and learning signals that train Physical AI models.",
];

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -12% 0px" },
  transition: { duration: 0.8, delay, ease: EASE },
});

export function ThesisSection() {
  const [r, setR] = useState<Readout>({ phase: "predict", index: 0, obj: OBJS[0], episodes: 1283 });
  const onReadout = useCallback((next: Readout) => setR(next), []);

  return (
    <section id="who-we-are" aria-labelledby="thesis-title" className="relative bg-ink">
      <div className="mx-auto grid max-w-[1440px] items-center gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-20 lg:px-12 lg:py-36">
        {/* ---------- figure ---------- */}
        <motion.figure {...reveal(0)} className="order-2 lg:order-1">
          <div className="flex items-baseline justify-between gap-4 font-mono text-[10.5px] tracking-[0.14em] uppercase">
            <span className="text-ember">Fig 02 — ADF-002 / Consequence model</span>
            <span className="hidden text-faint sm:inline">Pick / place cycle</span>
          </div>

          <div className="relative mt-4 border border-white/[.09]">
            <Corners />
            <ConsequenceScene onReadout={onReadout} className="block h-auto w-full" />
          </div>

          {/* live readout: what the model is doing right now */}
          <figcaption className="grid grid-cols-2 border-x border-b border-white/[.09] font-mono text-[10.5px] sm:grid-cols-[auto_auto_1fr]">
            <div className="col-span-2 flex flex-wrap items-center gap-1 border-b border-white/[.07] px-3 py-2.5 sm:col-span-1 sm:border-r sm:border-b-0">
              {PHASES.map((p) => (
                <span
                  key={p.key}
                  className={`rounded-full px-2 py-0.5 tracking-[0.08em] uppercase transition-colors duration-300 ${
                    r.phase === p.key ? "bg-white/[.09] text-fg" : "text-faint"
                  }`}
                >
                  {p.label}
                </span>
              ))}
            </div>
            <div className="col-span-2 flex items-center gap-1.5 border-b border-white/[.07] px-3 py-2.5 tracking-[0.08em] text-faint uppercase sm:col-span-1 sm:border-r sm:border-b-0">
              Episodes <span className="tabular-nums text-dim">{r.episodes.toLocaleString("en-US")}</span>
            </div>
            <p className="col-span-2 px-3 py-2.5 leading-relaxed text-dim sm:col-span-1" aria-live="polite">
              <span className="text-faint">IF</span> {r.obj.action} <span className="text-faint">→ THEN</span>{" "}
              <span className="text-sun">{r.obj.then}</span> <span className="text-faint">· p {r.obj.p.toFixed(2)}</span>
              {/* phones: the drawing's labels are too small, so the avoided outcome is spelled out here */}
              <span className="mt-1 block sm:hidden">
                <span className="text-faint">AVOIDS</span> {r.obj.alt.text[0]} <span className="text-faint">→</span>{" "}
                <span className="text-ember">{r.obj.alt.text[1]}</span> <span className="text-faint">· p {r.obj.alt.p.toFixed(2)}</span>
              </span>
            </p>
          </figcaption>
        </motion.figure>

        {/* ---------- copy ---------- */}
        <div className="order-1 lg:order-2">
          <motion.p {...reveal(0.05)} className="font-mono text-[11px] tracking-[0.14em] text-amber uppercase">
            Our thesis
          </motion.p>
          <motion.h2
            {...reveal(0.1)}
            id="thesis-title"
            className="mt-5 text-[clamp(38px,4.3vw,66px)] leading-[1.02] font-normal tracking-[-0.035em] text-balance text-fg"
          >
            Teaching machines how the physical world works.
          </motion.h2>

          <ol className="mt-12 border-t border-white/[.09]">
            {POINTS.map((text, i) => (
              <motion.li
                key={i}
                {...reveal(0.18 + i * 0.08)}
                className="grid grid-cols-[64px_1fr] gap-4 border-b border-white/[.09] py-7 sm:grid-cols-[88px_1fr]"
              >
                <span className="pt-1 font-mono text-[12px] tracking-[0.1em] text-ember">( 0{i + 1} )</span>
                <p className="text-[clamp(17px,1.35vw,20px)] leading-[1.55] text-fg/90">{text}</p>
              </motion.li>
            ))}
          </ol>

          <motion.a
            {...reveal(0.34)}
            href="#engine"
            className="group mt-9 inline-flex items-center gap-2 border-b border-ember pb-1 text-[16px] text-ember transition-colors hover:border-amber hover:text-amber"
          >
            Explore our research
            <span className="transition-transform group-hover:translate-x-1" aria-hidden>
              →
            </span>
          </motion.a>
        </div>
      </div>
    </section>
  );
}

function Corners() {
  const c = "absolute h-2.5 w-2.5 border-ember/70";
  return (
    <div className="pointer-events-none absolute -inset-px" aria-hidden>
      <span className={`${c} top-0 left-0 border-t border-l`} />
      <span className={`${c} top-0 right-0 border-t border-r`} />
      <span className={`${c} bottom-0 left-0 border-b border-l`} />
      <span className={`${c} right-0 bottom-0 border-r border-b`} />
    </div>
  );
}
