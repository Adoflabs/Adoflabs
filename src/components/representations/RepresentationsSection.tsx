"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ComponentType, useEffect, useRef, useState } from "react";
import {
  AlternativesGraphic,
  DepthGraphic,
  FailureGraphic,
  ForceGraphic,
  HandGraphic,
  PlayContext,
  ProgressGraphic,
  RecoveryGraphic,
  RobotStateGraphic,
  SegmentationGraphic,
  TrackingGraphic,
  TransitionGraphic,
  VisualGraphic,
} from "./graphics";

const EASE = [0.22, 1, 0.36, 1] as const;

interface Rep {
  n: string;
  code: string;
  title: string;
  text: string;
  Graphic: ComponentType;
}

const REPS: Rep[] = [
  { n: "01", code: "VO", title: "Visual Observations", text: "Egocentric and external camera observations of physical activities. Provides visual context for learning.", Graphic: VisualGraphic },
  { n: "02", code: "DG", title: "Depth & Scene Geometry", text: "Distance, surfaces, object geometry and 3D spatial structure. Supports spatial understanding.", Graphic: DepthGraphic },
  { n: "03", code: "OT", title: "Object Tracking & Pose", text: "Object identity, position, orientation and movement over time. Captures how objects behave during interactions.", Graphic: TrackingGraphic },
  { n: "04", code: "HB", title: "Human Hand & Body Pose", text: "Hand articulation, body movement and joint configurations. Represents how humans perform physical tasks.", Graphic: HandGraphic },
  { n: "05", code: "RS", title: "Robot States & Actions", text: "Robot joint positions, velocities, gripper states and recorded control commands. Provides embodiment specific training information.", Graphic: RobotStateGraphic },
  { n: "06", code: "TS", title: "Temporal Action Segmentation", text: "Divides continuous activities into meaningful actions such as reaching, grasping, inserting and releasing.", Graphic: SegmentationGraphic },
  { n: "07", code: "CF", title: "Contact & Force", text: "Contact events, pressure and applied forces where observable or measured. Important for contact rich manipulation.", Graphic: ForceGraphic },
  { n: "08", code: "ST", title: "Physical State Transitions", text: "Changes in object and environmental states following an interaction. Relevant to learning physical dynamics.", Graphic: TransitionGraphic },
  { n: "09", code: "TP", title: "Task Progress & Outcomes", text: "Intermediate milestones, completion conditions and task success. Supports progress estimation and reward learning.", Graphic: ProgressGraphic },
  { n: "10", code: "FE", title: "Failure Events", text: "Slippage, collisions, missed grasps, misalignment and unsuccessful execution. Represents where and how behavior breaks down.", Graphic: FailureGraphic },
  { n: "11", code: "CR", title: "Corrective & Recovery Actions", text: "Interventions, regrasping, realignment and corrective trajectories. Provides examples of how unsuccessful behavior can be corrected.", Graphic: RecoveryGraphic },
  { n: "12", code: "AO", title: "Alternative Action Outcomes", text: "Observed differences in outcomes when actions or physical conditions are deliberately varied. Supports consequence aware learning.", Graphic: AlternativesGraphic },
];

function reveal(delay = 0) {
  return {
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px -10% 0px" },
    transition: { duration: 0.8, delay, ease: EASE },
  };
}

export function RepresentationsSection() {
  const reduce = useReducedMotion();
  const [expanded, setExpanded] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollRef = useRef(0);

  // Auto-advance scrollLeft smoothly unless a card is expanded or user is dragging; wraps seamlessly.
  useEffect(() => {
    if (reduce) return;
    const el = scrollerRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 68;

    function tick(now: number) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (el && expanded === null && !draggingRef.current) {
        const half = el.scrollWidth / 2;
        if (half > 0) {
          let next = el.scrollLeft + speedPxPerSec * dt;
          if (next >= half) next -= half;
          el.scrollLeft = next;
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [expanded, reduce]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const el = scrollerRef.current;
    if (!el || reduce) return;
    draggingRef.current = true;
    movedRef.current = false;
    startXRef.current = e.clientX;
    startScrollRef.current = el.scrollLeft;
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = scrollerRef.current;
    if (!el || !draggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    if (!movedRef.current && Math.abs(dx) > 5) {
      movedRef.current = true;
      el.setPointerCapture(e.pointerId);
    }
    const half = el.scrollWidth / 2;
    let next = startScrollRef.current - dx;
    if (half > 0) {
      if (next < 0) next += half;
      else if (next >= half) next -= half;
    }
    el.scrollLeft = next;
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const el = scrollerRef.current;
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (el && el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
  }

  function handleCardClick(n: string) {
    if (movedRef.current) {
      movedRef.current = false;
      return;
    }
    setExpanded((prev) => (prev === n ? null : n));
  }

  return (
    <section id="deliverables" aria-label="Data representations" className="relative overflow-hidden bg-ink pb-14 lg:pb-20">
      <div className="mx-auto max-w-[1440px] px-5 pt-6 sm:px-8 lg:px-12 lg:pt-8">
        <motion.p {...reveal(0)} className="font-mono text-[11px] tracking-[0.14em] text-amber uppercase">
          Data representations
        </motion.p>
      </div>

      {/* ---------- one row, auto-drifting, edge-blurred, and click-to-expand ---------- */}
      <motion.div {...reveal(0.1)} className="mt-4 lg:mt-5">
        <PlayContext.Provider value={!reduce}>
          {reduce ? (
            <div className="overflow-x-auto px-5 py-4 [scrollbar-width:thin] sm:px-8 lg:px-12">
              <ul className="flex w-max gap-4">
                {REPS.map((r) => (
                  <Card
                    key={r.n}
                    r={r}
                    isExpanded={expanded === r.n}
                    onToggle={() => setExpanded((prev) => (prev === r.n ? null : r.n))}
                  />
                ))}
              </ul>
            </div>
          ) : (
            <div className="relative">
              <div className="[mask-image:linear-gradient(90deg,transparent_0%,#000_12%,#000_88%,transparent_100%)]">
                <div
                  ref={scrollerRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="flex cursor-grab items-start overflow-x-auto py-4 select-none [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
                >
                  <ul className="flex shrink-0 items-start gap-4 pr-4">
                    {REPS.map((r) => (
                      <Card
                        key={r.n}
                        r={r}
                        isExpanded={expanded === r.n}
                        onToggle={() => handleCardClick(r.n)}
                      />
                    ))}
                  </ul>
                  <ul className="flex shrink-0 items-start gap-4 pr-4" aria-hidden>
                    {REPS.map((r) => (
                      <Card
                        key={r.n}
                        r={r}
                        isExpanded={expanded === r.n}
                        onToggle={() => handleCardClick(r.n)}
                      />
                    ))}
                  </ul>
                </div>
              </div>
              {/* Soft optical blur at both horizontal ends */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-16 backdrop-blur-[5px] [mask-image:linear-gradient(to_right,black,transparent)] sm:w-28"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 right-0 w-16 backdrop-blur-[5px] [mask-image:linear-gradient(to_left,black,transparent)] sm:w-28"
              />
            </div>
          )}
        </PlayContext.Provider>
      </motion.div>
    </section>
  );
}

function Card({ r, isExpanded, onToggle }: { r: Rep; isExpanded: boolean; onToggle: () => void }) {
  const { Graphic } = r;
  return (
    <li
      onClick={onToggle}
      className={`group flex w-[236px] shrink-0 cursor-pointer flex-col rounded-2xl border bg-gradient-to-b from-[#13161d] to-[#0b0d11] p-4 transition-all duration-300 ease-out sm:w-[258px] sm:p-4.5 ${
        isExpanded
          ? "border-amber/40 shadow-[0_24px_55px_-14px_rgba(0,0,0,.95),inset_0_1px_0_rgba(255,255,255,.1)]"
          : "border-white/[.09] shadow-[0_18px_40px_-16px_rgba(0,0,0,.9),inset_0_1px_0_rgba(255,255,255,.06)] hover:-translate-y-1 hover:border-white/[.18] hover:shadow-[0_24px_50px_-14px_rgba(0,0,0,.95),inset_0_1px_0_rgba(255,255,255,.1)]"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10.5px] tracking-[0.1em] text-faint">{r.n}</span>
        <span
          className={`font-mono text-[12px] transition-colors duration-200 ${
            isExpanded ? "text-amber" : "text-faint group-hover:text-fg"
          }`}
          aria-hidden
        >
          {isExpanded ? "−" : "+"}
        </span>
      </div>
      <div className="relative mt-2">
        <Corners />
        <Graphic />
      </div>
      <h3 className="mt-3.5 text-[15px] leading-snug font-medium tracking-[-0.01em] text-fg">{r.title}</h3>
      <p className="mt-0.5 font-mono text-[10px] tracking-[0.12em] text-ember/80 uppercase">
        {r.code}-{r.n} · ADF-REP
      </p>
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="pt-2.5 text-[13px] leading-relaxed text-dim">{r.text}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function Corners() {
  const c = "absolute h-2 w-2 border-white/15";
  return (
    <div className="pointer-events-none absolute -inset-1" aria-hidden>
      <span className={`${c} top-0 left-0 border-t border-l`} />
      <span className={`${c} top-0 right-0 border-t border-r`} />
      <span className={`${c} bottom-0 left-0 border-b border-l`} />
      <span className={`${c} right-0 bottom-0 border-r border-b`} />
    </div>
  );
}
