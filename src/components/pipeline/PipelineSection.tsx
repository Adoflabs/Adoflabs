"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

const EASE = [0.22, 1, 0.36, 1] as const;

/* What we run today: source → prepare for learning → deliver. The customer trains on it. */
const READY: { label: string; note?: string }[] = [{ label: "Prepare" }, { label: "Engineer", note: "As required" }, { label: "Verify" }];
const FUTURE = ["Pretrain", "Posttrain"];
const TOOLS = ["Produce", "Engineer", "Verify", "Deliver"];

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -10% 0px" },
  transition: { duration: 0.8, delay, ease: EASE },
});

export function PipelineSection() {
  return (
    <section id="engine" aria-labelledby="pipeline-title" className="relative bg-ink">
      <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        {/* ---------- header ---------- */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[44rem]">
            <motion.p {...reveal(0)} className="font-mono text-[11px] tracking-[0.14em] text-amber uppercase">
              Physical data engine
            </motion.p>
            <motion.h2
              {...reveal(0.06)}
              id="pipeline-title"
              className="mt-4 text-[clamp(30px,min(3.5vw,6.2vh),54px)] leading-[1.03] font-normal tracking-[-0.035em] text-balance text-fg"
            >
              One continuous loop, from <span className="text-grad">capture to training ready.</span>
            </motion.h2>
            <motion.p {...reveal(0.12)} className="mt-5 max-w-[34rem] text-[16px] leading-relaxed text-dim">
              Every handoff between tools and vendors risks losing context. Adoflabs collects, processes and verifies
              physical data in one pipeline, so what reaches your team is ready to train on.
            </motion.p>
          </div>
          <motion.a
            {...reveal(0.18)}
            href="#work-with-us"
            className="group inline-flex w-fit items-center gap-3 rounded-lg border border-white/10 bg-white/[.05] px-5 py-3 font-mono text-[13px] text-fg transition-colors hover:border-amber/40 hover:bg-white/[.08]"
          >
            Start a project
            <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>
              →
            </span>
          </motion.a>
        </div>

        {/* ---------- the diagram ---------- */}
        <motion.div
          {...reveal(0.1)}
          className="relative mt-12 overflow-hidden rounded-[22px] border border-white/[.07] bg-panel lg:mt-14"
        >
          <div className="grid-sheet pointer-events-none absolute inset-0 opacity-80" />
          <Desktop />
          <Mobile />
          <div className="relative flex items-center justify-between gap-4 border-t border-white/[.06] px-5 py-3 font-mono text-[10.5px] tracking-[0.12em] text-faint uppercase sm:px-8">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-[2px] bg-grad" /> Adoflabs pipeline
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-[2px] border border-dashed border-white/30" /> Customer training
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- pieces ---------- */

const NODE = "relative flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-md px-6 font-mono text-[13px] font-medium tracking-[0.06em] uppercase";

function Node({ children, kind = "plain", delay = 0, note }: { children: ReactNode; kind?: "plain" | "hot" | "future"; delay?: number; note?: string }) {
  const cls =
    kind === "hot"
      ? "pipe-hot text-[#1a1206] motion-reduce:animate-none"
      : kind === "future"
        ? "h-11 border border-dashed border-white/25 bg-ink/60 text-dim"
        : "border border-white/35 bg-ink text-fg";
  return (
    <span className={`${NODE} ${cls}`} style={kind === "hot" ? { animationDelay: `${delay}s, ${delay}s` } : undefined}>
      {children}
      {note && (
        <span className="absolute top-full left-1/2 mt-3 -translate-x-1/2 font-mono text-[11px] font-normal tracking-[0.02em] whitespace-nowrap normal-case text-dim">
          {note}
        </span>
      )}
    </span>
  );
}

/** A connector with a pulse of colour running along it. */
function Flow({ vertical = false, delay = 0, dashed = false, className = "" }: { vertical?: boolean; delay?: number; dashed?: boolean; className?: string }) {
  if (dashed)
    return <span aria-hidden className={`${vertical ? "h-8 w-0 border-l" : "h-0 border-t"} shrink-0 border-dashed border-white/30 ${className}`} />;
  return (
    <span aria-hidden className={`relative shrink-0 overflow-hidden bg-white/25 ${vertical ? "w-px" : "h-px"} ${className}`}>
      <span
        className={`absolute motion-reduce:hidden ${vertical ? "pipe-flow-y inset-x-0 top-0 h-1/2 bg-gradient-to-b" : "pipe-flow-x inset-y-[-1px] left-0 w-1/2 bg-gradient-to-r"} from-transparent via-amber to-transparent`}
        style={{ animationDelay: `${delay}s` }}
      />
    </span>
  );
}

function Hub() {
  return (
    <div className="flex flex-col items-center">
      <Logo className="h-[52px] w-auto" />
      <ul className="mt-9 flex flex-wrap justify-center gap-3">
        {TOOLS.map((t) => (
          <li
            key={t}
            className="flex h-11 min-w-[124px] items-center justify-center rounded-md border border-white/20 bg-ink px-6 font-mono text-[12.5px] font-medium tracking-[0.06em] text-fg uppercase"
          >
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Desktop() {
  return (
    <div className="relative hidden px-10 pt-24 pb-16 lg:block xl:px-14">
      <div className="flex items-center">
        {/* source → prepare for learning → deliver, with the brace and hub below */}
        <div className="relative flex min-w-0 flex-1 items-center">
          <Node note="New or existing">Source data</Node>
          <Flow className="min-w-8 flex-1" />
          <div className="relative flex items-center">
            <p className="absolute -top-9 left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-[0.16em] whitespace-nowrap text-amber uppercase">
              Prepare for learning
            </p>
            {READY.map((s, i) => (
              <span key={s.label} className="flex items-center">
                {i > 0 && <Flow className="w-6 xl:w-8" delay={0.5 + i * 0.25} />}
                <Node kind="hot" delay={i * 0.6} note={s.note}>
                  {s.label}
                </Node>
              </span>
            ))}
          </div>
          <Flow className="min-w-8 flex-1" delay={1.4} />
          <Node>Deliver</Node>

          <svg className="absolute top-full left-0 mt-12 h-[72px] w-full overflow-visible" viewBox="0 0 100 72" preserveAspectRatio="none" aria-hidden>
            <path
              d="M0.4 0 C 0.4 12, 1 16, 3 16 L 47 16 C 49 16, 50 18, 50 26 C 50 18, 51 16, 53 16 L 97 16 C 99 16, 99.6 12, 99.6 0 M50 26 L 50 72"
              fill="none"
              stroke="rgba(249,161,27,.75)"
              strokeWidth={1.3}
              strokeDasharray="6 5"
              vectorEffect="non-scaling-stroke"
              className="pipe-dash motion-reduce:animate-none"
            />
          </svg>
          <div className="absolute top-full left-1/2 mt-[148px] w-max -translate-x-1/2">
            <Hub />
          </div>
        </div>

        {/* the customer's training, after delivery */}
        <Flow dashed className="w-8 xl:w-12" />
        <div className="relative pl-6">
          <span aria-hidden className="absolute top-[22px] bottom-[22px] left-0 w-6 rounded-l-sm border-y border-l border-dashed border-white/30" />
          <p className="absolute -top-10 left-6 font-mono text-[10.5px] leading-[1.4] tracking-[0.14em] text-faint uppercase">
            Customer
            <br />
            training
          </p>
          <div className="flex flex-col gap-6">
            {FUTURE.map((f) => (
              <Node key={f} kind="future">
                {f}
              </Node>
            ))}
          </div>
        </div>
      </div>
      {/* room for the brace and hub below */}
      <div className="h-[280px]" />
    </div>
  );
}

function Mobile() {
  return (
    <div className="relative flex flex-col items-center px-5 py-12 lg:hidden">
      <Node>Source data</Node>
      <p className="mt-2 font-mono text-[11px] text-dim">New or existing</p>
      <Flow vertical className="mt-2 h-10" />
      <p className="mb-3 font-mono text-[10.5px] tracking-[0.16em] text-amber uppercase">Prepare for learning</p>
      {READY.map((s, i) => (
        <span key={s.label} className="flex flex-col items-center">
          {i > 0 && <Flow vertical className="h-5" delay={0.4 + i * 0.25} />}
          <Node kind="hot" delay={i * 0.6}>
            {s.label}
          </Node>
          {s.note && <p className="mt-2 font-mono text-[11px] text-dim">{s.note}</p>}
        </span>
      ))}
      <Flow vertical className="mt-2 h-10" delay={1.2} />
      <Node>Deliver</Node>
      <Flow vertical dashed />
      <p className="mb-3 font-mono text-[10.5px] tracking-[0.14em] text-faint uppercase">Customer training</p>
      <div className="flex flex-wrap justify-center gap-3">
        {FUTURE.map((f) => (
          <Node key={f} kind="future">
            {f}
          </Node>
        ))}
      </div>
      <div className="mt-12 w-full border-t border-dashed border-white/15 pt-10">
        <Hub />
      </div>
    </div>
  );
}
