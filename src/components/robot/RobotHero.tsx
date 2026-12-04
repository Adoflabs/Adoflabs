"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { HUMANOID } from "./humanoid";
import { MANIPULATOR } from "./manipulator";
import { LAYER_COPY } from "./parts";
import { RobotDrawing, openAmount } from "./RobotDrawing";

const EASE = [0.22, 1, 0.36, 1] as const;
const ROBOTS = [MANIPULATOR, HUMANOID];
const NUMBERS = ["01", "02", "03", "04", "05", "06"] as const;
const SWAP_MS = 4500;

/** How many parts are open (they open 06 → 01). */
const countOpen = (p: number) => NUMBERS.filter((n) => openAmount(n, p) >= 0.65).length;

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

export function RobotHero() {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const desktop = useIsDesktop();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const full = useTransform(scrollYProgress, () => 1);
  const progress = reduce ? full : scrollYProgress;

  const [opened, setOpened] = useState(reduce ? 6 : 0);
  const [robotIdx, setRobotIdx] = useState(0);
  const [interacted, setInteracted] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!reduce) setOpened(countOpen(p));
    if (p > 0.01) setInteracted(true);
  });

  // Before the visitor scrolls or picks one, the two robots take turns.
  useEffect(() => {
    if (interacted || reduce) return;
    const id = window.setInterval(() => setRobotIdx((i) => (i + 1) % ROBOTS.length), SWAP_MS);
    return () => window.clearInterval(id);
  }, [interacted, reduce]);

  const pick = (i: number) => {
    setRobotIdx(i);
    setInteracted(true);
  };
  const robot = ROBOTS[robotIdx];

  return (
    <section id="overview" className="relative" aria-label="Overview">
      {/* phones: copy in normal flow, then the drawing pins below it */}
      <div className="px-3 pt-3 lg:hidden">
        <div className="relative overflow-hidden rounded-[22px] border border-white/[.06] bg-panel px-5 pt-[104px] pb-9">
          <Copy />
        </div>
      </div>

      <div ref={track} className="relative h-[430vh]">
        <div className="sticky top-0 h-svh p-3">
          <div className="relative h-full overflow-hidden rounded-[22px] border border-white/[.06] bg-panel">
            <div className="grid-sheet pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_65%_50%,#000_35%,transparent_85%)]" />
            <CropMarks />

            <div className="relative mx-auto grid h-full max-w-[1440px] gap-4 px-4 pt-[84px] pb-4 sm:px-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-6 lg:px-12 lg:pt-20 lg:pb-8">
              {/* ---------- left: copy + parts list ---------- */}
              <div className="hidden flex-col justify-center lg:flex">
                <Copy />
                <PartsList opened={opened} className="mt-10" />
              </div>

              {/* ---------- right: drawing sheet ---------- */}
              <div className="relative flex min-h-0 flex-col">
                <div className="flex items-center justify-between gap-3">
                  <p className="hidden font-mono text-[10.5px] tracking-[0.12em] text-faint uppercase sm:block">
                    {robot.drawingNo} · Physical data layer
                  </p>
                  <RobotSwitch index={robotIdx} onPick={pick} auto={!interacted && !reduce} />
                </div>

                <div className="relative min-h-0 flex-1">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div
                      key={robot.id}
                      className="absolute inset-0"
                      initial={{ opacity: 0, x: 48 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -48 }}
                      transition={{ duration: 0.65, ease: EASE }}
                    >
                      <RobotDrawing robot={robot} progress={progress} compact={!desktop} className="h-full w-full" />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <MobileReadout opened={opened} className="lg:hidden" />
                <TitleBlock robot={robot.name} drawingNo={robot.drawingNo} sheet={robotIdx + 1} className="absolute right-0 bottom-0 hidden lg:block" />
              </div>
            </div>
          </div>
        </div>
        <div id="hero-end" className="absolute bottom-0 h-px w-full" aria-hidden />
      </div>
    </section>
  );
}

/* ---------- pieces ---------- */

function Copy() {
  return (
    <div>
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
        className="mt-5 text-[clamp(34px,3.5vw,54px)] leading-[1.03] font-normal tracking-[-0.035em] text-balance text-fg"
        initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.9, delay: 0.08, ease: EASE }}
      >
        Physical experience, engineered into <span className="text-grad">learning signals.</span>
      </motion.h1>
      <motion.p
        className="mt-5 max-w-[30rem] text-[16px] leading-relaxed text-dim"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
      >
        We capture new real-world robot data and turn the data you already have into verified, model-ready
        datasets for pre-training and post-training, including what happened, why, and how to recover.
      </motion.p>
      <motion.div
        className="mt-7 flex flex-wrap gap-2.5"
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

function RobotSwitch({ index, onPick, auto }: { index: number; onPick: (i: number) => void; auto: boolean }) {
  return (
    <div role="tablist" aria-label="Choose robot" className="relative inline-flex rounded-full border border-white/10 bg-ink/70 p-1 backdrop-blur">
      {ROBOTS.map((r, i) => (
        <button
          key={r.id}
          role="tab"
          type="button"
          aria-selected={i === index}
          onClick={() => onPick(i)}
          className={`relative rounded-full px-4 py-2 text-[12.5px] transition-colors focus-visible:outline-2 focus-visible:outline-amber ${
            i === index ? "text-fg" : "text-dim hover:text-fg"
          }`}
        >
          {i === index && (
            <motion.span
              layoutId="robot-pill"
              className="absolute inset-0 overflow-hidden rounded-full border border-white/10 bg-white/[.08]"
              transition={{ duration: 0.45, ease: EASE }}
            >
              {/* while auto-swapping, a thin bar shows time to the next robot */}
              {auto && (
                <motion.span
                  key={`t${index}`}
                  className="bg-grad absolute bottom-0 left-0 h-[2px] w-full origin-left"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: SWAP_MS / 1000, ease: "linear" }}
                />
              )}
            </motion.span>
          )}
          <span className="relative">{r.name}</span>
        </button>
      ))}
    </div>
  );
}

function PartsList({ opened, className = "" }: { opened: number; className?: string }) {
  const latest = opened > 0 ? NUMBERS[6 - opened] : null;
  return (
    <div className={`max-w-[26rem] ${className}`}>
      <div className="flex items-center justify-between border-b border-white/[.08] pb-2 font-mono text-[10.5px] tracking-[0.1em] text-faint uppercase">
        <span>Parts list · data captured</span>
        <span className="tabular-nums text-dim">{opened} / 6</span>
      </div>
      <ol>
        {NUMBERS.map((n) => {
          const open = 6 - Number(n) < opened;
          const isLatest = n === latest;
          return (
            <li
              key={n}
              className={`flex items-baseline gap-3 border-b border-white/[.05] px-2 py-[7px] transition-colors duration-300 ${
                isLatest ? "bg-white/[.04]" : ""
              }`}
            >
              <span className={`w-5 font-mono text-[10.5px] ${open ? "text-amber" : "text-faint"}`}>{n}</span>
              <span className={`text-[13.5px] transition-colors ${open ? "text-fg" : "text-faint"}`}>{LAYER_COPY[n].title}</span>
              <span className={`ml-auto font-mono text-[10px] tracking-[0.08em] uppercase ${open ? "text-amber" : "text-faint"}`}>
                {open ? "open" : "—"}
              </span>
            </li>
          );
        })}
      </ol>
      <p className={`mt-4 text-[14px] text-dim transition-opacity duration-500 ${opened === 6 ? "opacity-100" : "opacity-0"}`}>
        Every part of the motion, captured as a learning signal.
      </p>
    </div>
  );
}

function MobileReadout({ opened, className = "" }: { opened: number; className?: string }) {
  const latest = opened > 0 ? NUMBERS[6 - opened] : null;
  return (
    <div className={`border-t border-white/[.08] pt-3 ${className}`} aria-live="polite">
      <div className="flex items-center gap-3 font-mono text-[10.5px] tracking-[0.1em] text-faint uppercase">
        <span>Parts</span>
        <span className="flex flex-1 gap-1" aria-hidden>
          {NUMBERS.map((n, i) => (
            <span key={n} className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/[.08]">
              <span className="bg-grad block h-full origin-left transition-transform duration-500" style={{ transform: `scaleX(${i < opened ? 1 : 0})` }} />
            </span>
          ))}
        </span>
        <span className="tabular-nums">{opened} / 6</span>
      </div>
      <div className="mt-2 min-h-[58px]">
        {!latest && <p className="text-[14px] text-dim">Scroll to open the robot and see what we capture from each part.</p>}
        {latest && (
          <>
            <p className="text-[15px] text-fg">
              <span className="mr-2 font-mono text-[11px] text-amber">{latest}</span>
              {LAYER_COPY[latest].title}
            </p>
            <p className="mt-0.5 font-mono text-[11.5px] text-dim">{LAYER_COPY[latest].sub}</p>
          </>
        )}
      </div>
    </div>
  );
}

function TitleBlock({ robot, drawingNo, sheet, className = "" }: { robot: string; drawingNo: string; sheet: number; className?: string }) {
  const rows: [string, string][] = [
    ["Drawing", drawingNo],
    ["Unit", robot],
    ["Title", "Physical data layer"],
    ["Scale", "1:4 · ISO 30°"],
    ["Sheet", `${sheet} of 2`],
  ];
  return (
    <dl className={`w-[260px] border border-white/10 bg-ink/70 font-mono text-[10.5px] backdrop-blur ${className}`}>
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[80px_1fr] border-b border-white/[.07] last:border-b-0">
          <dt className="border-r border-white/[.07] px-3 py-1.5 tracking-[0.1em] text-faint uppercase">{k}</dt>
          <dd className="px-3 py-1.5 text-dim">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function CropMarks() {
  const mark = "absolute h-3 w-3 border-white/25";
  return (
    <div className="pointer-events-none absolute inset-3" aria-hidden>
      <span className={`${mark} top-0 left-0 border-t border-l`} />
      <span className={`${mark} top-0 right-0 border-t border-r`} />
      <span className={`${mark} bottom-0 left-0 border-b border-l`} />
      <span className={`${mark} right-0 bottom-0 border-r border-b`} />
    </div>
  );
}
