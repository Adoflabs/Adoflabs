"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentType } from "react";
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

type Rep = { n: string; code: string; title: string; text: string; Graphic: ComponentType };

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

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -10% 0px" },
  transition: { duration: 0.8, delay, ease: EASE },
});

export function RepresentationsSection() {
  const reduce = useReducedMotion();

  return (
    <section id="deliverables" aria-labelledby="representations-title" className="relative overflow-hidden border-t border-white/[.06] bg-ink">
      <div className="mx-auto max-w-[1440px] px-5 pt-24 sm:px-8 lg:px-12 lg:pt-32">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-end lg:gap-20">
          <div>
            <motion.p {...reveal(0)} className="font-mono text-[11px] tracking-[0.14em] text-amber uppercase">
              Data representations
            </motion.p>
            <motion.h2
              {...reveal(0.06)}
              id="representations-title"
              className="mt-4 text-[clamp(30px,min(3.5vw,6.2vh),54px)] leading-[1.03] font-normal tracking-[-0.035em] text-balance text-fg"
            >
              Every interaction, captured as <span className="text-grad">twelve learning signals.</span>
            </motion.h2>
          </div>
          <motion.p {...reveal(0.12)} className="max-w-[36rem] text-[16px] leading-relaxed text-dim">
            From what a camera sees to what happens when an action goes wrong, each recording is turned into aligned,
            verified representations a model can learn from.
          </motion.p>
        </div>
      </div>

      {/* ---------- one row, drifting right to left ---------- */}
      <motion.div {...reveal(0.18)} className="mt-14 lg:mt-20">
        <PlayContext.Provider value={!reduce}>
          {reduce ? (
            <div className="overflow-x-auto border-y border-white/[.08] [scrollbar-width:thin]">
              <ul className="flex w-max">{REPS.map((r) => <Card key={r.n} r={r} />)}</ul>
            </div>
          ) : (
            <div className="group/marquee relative border-y border-white/[.08] [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
              <div className="flex w-max animate-[rep-marquee_90s_linear_infinite] group-hover/marquee:[animation-play-state:paused]">
                <ul className="flex">{REPS.map((r) => <Card key={r.n} r={r} />)}</ul>
                <ul className="flex" aria-hidden>
                  {REPS.map((r) => (
                    <Card key={r.n} r={r} />
                  ))}
                </ul>
              </div>
            </div>
          )}
        </PlayContext.Provider>
      </motion.div>

      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 pt-5 pb-24 font-mono text-[10.5px] tracking-[0.12em] text-faint uppercase sm:px-8 lg:px-12 lg:pb-32">
        <span>12 representations · aligned per frame</span>
        <span className="hidden sm:inline">{reduce ? "Scroll to see all" : "Hover to pause"}</span>
      </div>
    </section>
  );
}

function Card({ r }: { r: Rep }) {
  const { Graphic } = r;
  return (
    <li className="group flex w-[300px] shrink-0 flex-col border-r border-white/[.08] p-5 transition-colors duration-500 hover:bg-white/[.02] sm:w-[340px] sm:p-6">
      <span className="font-mono text-[11px] tracking-[0.1em] text-faint">{r.n}</span>
      <div className="relative mt-3">
        <Corners />
        <Graphic />
      </div>
      <h3 className="mt-5 text-[17px] leading-snug font-medium tracking-[-0.01em] text-fg">{r.title}</h3>
      <p className="mt-1 font-mono text-[10.5px] tracking-[0.12em] text-ember/80 uppercase">
        {r.code}-{r.n} · ADF-REP
      </p>
      <p className="mt-3 text-[14px] leading-relaxed text-dim">{r.text}</p>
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
