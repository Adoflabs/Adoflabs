"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

const EASE = [0.22, 1, 0.36, 1] as const;

/* What we run today: collect → make training ready → deliver. Training stages are next. */
const READY = ["Sync & clean", "Annotate", "Verify"];
const FUTURE = ["Pre-training", "Post-training"];
const TOOLS: { label: string; icon: ReactNode }[] = [
  { label: "Capture", icon: <path d="M2 4h3l1-1.5h4L11 4h3v8H2Z M8 10.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z" /> },
  { label: "Sync", icon: <path d="M2 5h9l-2-2 M14 11H5l2 2 M2 8h12" /> },
  { label: "Annotate", icon: <path d="M2 2h5v5H2Z M9 9h5v5H9Z M7 4.5h4.5V9" /> },
  { label: "Verify", icon: <path d="M3 8.5l3 3 7-7" /> },
];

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
          <div className="grid-sheet pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_50%_45%,#000_20%,transparent_75%)]" />
          <Desktop />
          <Mobile />
          <div className="relative flex items-center justify-between gap-4 border-t border-white/[.06] px-5 py-3 font-mono text-[10.5px] tracking-[0.12em] text-faint uppercase sm:px-8">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-[2px] bg-grad" /> Live today
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-[2px] border border-dashed border-white/30" /> Coming next
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- pieces ---------- */

function Node({ children, kind = "plain", delay = 0 }: { children: ReactNode; kind?: "plain" | "hot" | "future"; delay?: number }) {
  const base = "relative shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 font-mono text-[12px] tracking-[0.06em] uppercase";
  if (kind === "hot")
    return (
      <span
        className={`${base} pipe-hot border border-amber/60 font-medium text-ink motion-reduce:animate-none`}
        style={{ animationDelay: `${delay}s, ${delay}s` }}
      >
        {children}
      </span>
    );
  if (kind === "future") return <span className={`${base} border border-dashed border-white/20 text-faint`}>{children}</span>;
  return <span className={`${base} border border-white/25 bg-ink text-fg`}>{children}</span>;
}

/** A connector with a pulse of colour running along it. */
function Flow({ vertical = false, delay = 0, dashed = false, className = "" }: { vertical?: boolean; delay?: number; dashed?: boolean; className?: string }) {
  if (dashed)
    return (
      <span
        aria-hidden
        className={`${vertical ? "h-8 w-0 border-l" : "h-0 border-t"} shrink-0 border-dashed border-white/20 ${className}`}
      />
    );
  return (
    <span aria-hidden className={`relative shrink-0 overflow-hidden bg-white/20 ${vertical ? "w-px" : "h-px"} ${className}`}>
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
      <div className="relative px-6 py-3">
        <span aria-hidden className="pipe-halo absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgba(249,161,27,.28),transparent)] motion-reduce:animate-none" />
        <Logo className="relative h-[42px] w-auto" />
      </div>
      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {TOOLS.map((t, i) => (
          <li
            key={t.label}
            className="pipe-chip flex items-center gap-2 rounded-md border border-white/10 bg-ink px-3 py-2 font-mono text-[11.5px] tracking-[0.06em] text-fg uppercase motion-reduce:animate-none"
            style={{ animationDelay: `${i * 0.5}s` }}
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {t.icon}
            </svg>
            {t.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Desktop() {
  return (
    <div className="relative hidden px-10 pt-24 pb-14 lg:block">
      <div className="flex items-center">
        <Node>Collect data</Node>
        <Flow className="min-w-8 flex-1" />

        {/* training-ready group, with the brace and the hub hanging below it */}
        <div className="relative">
          <p className="absolute -top-8 left-1/2 -translate-x-1/2 font-mono text-[10.5px] tracking-[0.14em] whitespace-nowrap text-amber uppercase">
            Make it training ready
          </p>
          <div className="flex items-center">
            {READY.map((s, i) => (
              <span key={s} className="flex items-center">
                {i > 0 && <Flow className="w-6" delay={0.5 + i * 0.25} />}
                <Node kind="hot" delay={i * 0.6}>
                  {s}
                </Node>
              </span>
            ))}
          </div>
          <svg className="absolute top-full left-0 mt-3 h-16 w-full overflow-visible" viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden>
            <path
              d="M1 0 C 1 12, 3 14, 10 14 L 44 14 C 48 14, 50 16, 50 22 C 50 16, 52 14, 56 14 L 90 14 C 97 14, 99 12, 99 0 M50 22 L 50 64"
              fill="none"
              stroke="rgba(249,161,27,.7)"
              strokeWidth={1.2}
              strokeDasharray="5 5"
              vectorEffect="non-scaling-stroke"
              className="pipe-dash motion-reduce:animate-none"
            />
          </svg>
          <div className="absolute top-full left-1/2 mt-[84px] w-max -translate-x-1/2">
            <Hub />
          </div>
        </div>

        <Flow className="min-w-8 flex-1" delay={1.4} />
        <Node>Deliver</Node>
        <Flow dashed className="w-10 xl:w-16" />
        <div className="flex flex-col gap-2">
          {FUTURE.map((f) => (
            <Node key={f} kind="future">
              {f}
            </Node>
          ))}
        </div>
      </div>
      {/* room for the hub below */}
      <div className="h-[170px]" />
    </div>
  );
}

function Mobile() {
  return (
    <div className="relative flex flex-col items-center px-5 py-12 lg:hidden">
      <Node>Collect data</Node>
      <Flow vertical className="h-10" />
      <p className="mb-3 font-mono text-[10.5px] tracking-[0.14em] text-amber uppercase">Make it training ready</p>
      {READY.map((s, i) => (
        <span key={s} className="flex flex-col items-center">
          {i > 0 && <Flow vertical className="h-5" delay={0.4 + i * 0.25} />}
          <Node kind="hot" delay={i * 0.6}>
            {s}
          </Node>
        </span>
      ))}
      <Flow vertical className="h-10" delay={1.2} />
      <Node>Deliver</Node>
      <Flow vertical dashed />
      <div className="flex flex-wrap justify-center gap-2">
        {FUTURE.map((f) => (
          <Node key={f} kind="future">
            {f}
          </Node>
        ))}
      </div>
      <div className="mt-12 w-full border-t border-dashed border-white/10 pt-10">
        <Hub />
      </div>
    </div>
  );
}
