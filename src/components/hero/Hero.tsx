"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, useState, useSyncExternalStore } from "react";
import { EngineStack } from "./EngineStack";
import { LAYERS, TIMELINE, plateStart } from "./layers";

const EASE = [0.22, 1, 0.36, 1] as const;

/** -1 before the first layer lands, 0–4 per layer, 5 once the stack has opened. */
function stageAt(p: number) {
  if (p >= TIMELINE.explode[0] + 0.02) return LAYERS.length;
  let s = -1;
  LAYERS.forEach((_, i) => {
    if (p >= plateStart(i) + TIMELINE.drop * 0.6) s = i;
  });
  return s;
}

const LG = "(min-width: 1024px)";
function useIsDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(LG);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(LG).matches,
    () => true,
  );
}

export function Hero() {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const desktop = useIsDesktop();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const full = useTransform(scrollYProgress, () => 1);
  const progress = reduce ? full : scrollYProgress;
  const [stage, setStage] = useState(reduce ? LAYERS.length : -1);
  useMotionValueEvent(scrollYProgress, "change", (p) => !reduce && setStage(stageAt(p)));
  const cue = useTransform(scrollYProgress, [0, 0.05], [1, 0]);

  return (
    <section id="overview" className="relative" aria-label="Overview">
      {/* phones: the copy sits in normal flow, then the engine pins below it */}
      <div className="px-3 pt-3 lg:hidden">
        <div className="relative overflow-hidden rounded-[22px] border border-white/[.06] bg-panel px-5 pt-[104px] pb-9">
          <Glow />
          <Copy />
        </div>
      </div>

      <div ref={track} className="relative h-[440vh]">
        <div className="sticky top-0 h-svh p-3">
          <div className="relative h-full overflow-hidden rounded-[22px] border border-white/[.06] bg-panel">
            <div className="grid-paper pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_55%,#000_20%,transparent_75%)]" />
            <Glow />

            <div className="relative mx-auto grid h-full max-w-[1360px] items-center gap-6 px-4 pt-[84px] pb-4 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:px-12 lg:pt-16 lg:pb-8">
              <div className="hidden max-w-[560px] lg:block">
                <Copy />
                <Readout stage={stage} className="mt-12" />
              </div>

              <div className="flex h-full min-h-0 flex-col">
                <motion.div
                  className="relative flex min-h-0 flex-1 items-center justify-center"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.1, delay: 0.15, ease: EASE }}
                >
                  <EngineStack progress={progress} compact={!desktop} className="h-full max-h-[760px] w-full" />
                </motion.div>
                <Readout stage={stage} className="lg:hidden" />
              </div>
            </div>

            <motion.div
              style={{ opacity: cue }}
              className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 font-mono text-[10.5px] tracking-[0.12em] text-faint uppercase lg:flex"
            >
              Scroll
              <motion.span
                className="block h-5 w-px origin-top bg-white/30"
                animate={{ scaleY: [0.2, 1, 0.2] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.div>
          </div>
        </div>
        <div id="hero-end" className="absolute bottom-0 h-px w-full" aria-hidden />
      </div>
    </section>
  );
}

function Glow() {
  return (
    <div className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(249,161,27,.10),transparent)]" />
  );
}

function Copy() {
  return (
    <div className="relative">
      <motion.p
        className="font-mono text-[11px] tracking-[0.12em] text-dim uppercase"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <span className="mr-2 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-amber align-middle" />
        Physical data engine for robotics
      </motion.p>

      <motion.h1
        className="mt-5 text-[clamp(36px,4.5vw,66px)] leading-[1.03] font-normal tracking-[-0.035em] text-fg"
        initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.9, delay: 0.08, ease: EASE }}
      >
        Physical experience, engineered into <span className="text-grad">learning signals.</span>
      </motion.h1>

      <motion.p
        className="mt-5 max-w-[30rem] text-[16px] leading-relaxed text-dim sm:mt-6 sm:text-[17px]"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
      >
        We capture new real-world robot data and turn the data you already have into verified, model-ready
        datasets for pre-training and post-training, including what happened, why, and how to recover.
      </motion.p>

      <motion.div
        className="mt-7 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
      >
        <a
          href="#solutions"
          className="group inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-[14px] font-medium text-ink transition-transform hover:-translate-y-px"
        >
          I need new data
          <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>→</span>
        </a>
        <a
          href="#solutions"
          className="group inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-[14px] text-fg transition-colors hover:border-white/30 hover:bg-white/[.04]"
        >
          I have data to make model-ready
          <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>→</span>
        </a>
      </motion.div>
    </div>
  );
}

/** Which layer is being built, with a five-step progress bar. */
function Readout({ stage, className = "" }: { stage: number; className?: string }) {
  return (
    <motion.div
      className={`max-w-[30rem] border-t border-white/[.08] pt-4 lg:pt-5 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.45 }}
    >
      <div className="flex items-center gap-3 font-mono text-[10.5px] tracking-[0.1em] text-faint uppercase">
        <span>The engine</span>
        <span className="flex flex-1 gap-1" aria-hidden>
          {LAYERS.map((l, i) => (
            <span key={l.n} className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/[.08]">
              <span
                className="bg-grad block h-full origin-left transition-transform duration-500"
                style={{ transform: `scaleX(${stage >= i ? 1 : 0})` }}
              />
            </span>
          ))}
        </span>
        <span className="tabular-nums">{stage < 0 ? "00" : LAYERS[Math.min(stage, LAYERS.length - 1)].n} / 05</span>
      </div>
      <div className="relative mt-3 min-h-[92px] lg:min-h-[76px]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {stage < 0 && (
              <p className="text-[14px] leading-relaxed text-dim">
                Scroll to see how raw physical experience becomes data your model can learn from.
              </p>
            )}
            {stage >= 0 && stage < LAYERS.length && (
              <>
                <p className="text-[15px] text-fg">{LAYERS[stage].name}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-dim">{LAYERS[stage].line}</p>
              </>
            )}
            {stage === LAYERS.length && (
              <>
                <p className="text-[15px] text-fg">One engine, two ways in.</p>
                <p className="mt-1 text-[14px] leading-relaxed text-dim">
                  New data enters at capture. Data you already have enters at validation. Both leave verified and
                  ready for your model.
                </p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
