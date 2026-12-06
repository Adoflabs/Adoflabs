"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, useState, useSyncExternalStore } from "react";
import { HUMANOID } from "./humanoid";
import { LAYER_COPY } from "./parts";
import { RobotDrawing, openAmount } from "./RobotDrawing";

const EASE = [0.22, 1, 0.36, 1] as const;
const NUMBERS = ["01", "02", "03", "04", "05", "06"] as const;

/** How many parts are open (they open 06 → 01). */
function countOpen(p: number): number {
  return NUMBERS.filter((n) => openAmount(n, p) >= 0.65).length;
}

/** Phones and portrait tablets get the portrait sheet; landscape screens the wide one. */
const PHONE = "(max-width: 639px), (max-width: 1023px) and (max-aspect-ratio: 1/1)";
function useIsPhone() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(PHONE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
}

export function RobotHero() {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const phone = useIsPhone();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const full = useTransform(scrollYProgress, () => 1);
  const progress = reduce ? full : scrollYProgress;

  const [opened, setOpened] = useState(reduce ? 6 : 0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!reduce) setOpened(countOpen(p));
  });

  const robot = HUMANOID;

  return (
    <section id="overview" className="relative" aria-label="Overview">
      {/* phones and tablets: one card holding the copy, then the drawing that pins below it.
          overflow-clip (not hidden) keeps position: sticky working inside the card. */}
      <div className="p-3 lg:p-0">
        <div className="relative overflow-clip rounded-[22px] border border-white/[.06] bg-panel lg:contents">
          <div className="px-5 pt-[104px] pb-2 sm:px-8 lg:hidden">
            <Copy />
          </div>

          <div ref={track} className="relative h-[430vh]">
            <div className="sticky top-0 h-svh lg:p-3">
              <div className="relative h-full overflow-hidden lg:rounded-[22px] lg:border lg:border-white/[.06] lg:bg-panel">
                <div className="grid-sheet pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_65%_50%,#000_35%,transparent_85%)]" />
                <CropMarks />

                <div className="relative mx-auto grid h-full max-w-[1440px] gap-4 px-4 pt-[84px] pb-4 sm:px-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-6 lg:px-12 lg:pt-20 lg:pb-8">
                  {/* ---------- left: copy + parts list ---------- */}
                  <div className="hidden min-h-0 flex-col justify-center overflow-hidden lg:flex">
                    <Copy />
                    <PartsList opened={opened} className="mt-10 [@media(max-height:860px)]:hidden" />
                  </div>

                  {/* ---------- right: drawing sheet ---------- */}
                  <div className="relative flex min-h-0 flex-col">
                    <div className="flex items-center justify-between gap-3">
                      <p className="hidden font-mono text-[10.5px] tracking-[0.12em] text-faint uppercase sm:block">
                        {robot.drawingNo} · Physical data layer
                      </p>
                    </div>

                    <div className="relative min-h-0 flex-1">
                      <RobotDrawing robot={robot} progress={progress} phone={phone} className="h-full w-full" />
                    </div>

                    <TitleBlock robot={robot.name} drawingNo={robot.drawingNo} className="absolute right-0 bottom-0 hidden lg:block [@media(max-height:820px)]:!hidden" />
                  </div>
                </div>
              </div>
            </div>
            <div id="hero-end" className="absolute bottom-0 h-px w-full" aria-hidden />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- pieces ---------- */

function Copy() {
  return (
    <div>
      <motion.h1
        className="text-[clamp(30px,min(3.5vw,6.2vh),54px)] leading-[1.03] font-normal tracking-[-0.035em] text-balance text-fg"
        initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.9, delay: 0.08, ease: EASE }}
      >
        Reliable training data for <span className="text-grad">Physical AI</span>
      </motion.h1>
      <motion.p
        className="mt-5 max-w-[30rem] text-[16px] leading-relaxed text-dim"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
      >
        We combine applied research with physical data production and engineering to deliver verified, multimodal
        datasets, capturing not just actions, but their physical consequences.
      </motion.p>
      <motion.div
        className="mt-7 flex flex-wrap gap-2.5"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
      >
        <a
          href="#work-with-us"
          className="group inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-[14px] font-medium text-ink transition-transform hover:-translate-y-px"
        >
          Book a demo
          <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>→</span>
        </a>
        <a
          href="#solutions"
          className="group inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-[14px] text-fg transition-colors hover:border-white/30 hover:bg-white/[.04]"
        >
          Explore our solutions
          <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>→</span>
        </a>
      </motion.div>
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

function TitleBlock({ robot, drawingNo, className = "" }: { robot: string; drawingNo: string; className?: string }) {
  const rows: [string, string][] = [
    ["Drawing", drawingNo],
    ["Unit", robot],
    ["Title", "Physical data layer"],
    ["Scale", "1:4 · ISO 30°"],
    ["Sheet", "1 of 1"],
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
    <div className="pointer-events-none absolute inset-3 hidden lg:block" aria-hidden>
      <span className={`${mark} top-0 left-0 border-t border-l`} />
      <span className={`${mark} top-0 right-0 border-t border-r`} />
      <span className={`${mark} bottom-0 left-0 border-b border-l`} />
      <span className={`${mark} right-0 bottom-0 border-r border-b`} />
    </div>
  );
}
