"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { type ComponentType, useRef } from "react";
import { CoverageGraphic, EmbodimentGraphic, FidelityGraphic, RecoveryGraphic } from "./graphics";

const EASE = [0.22, 1, 0.36, 1] as const;

const PROBLEMS: {
  n: string;
  tag: string;
  title: string;
  text: string;
  href: string;
  Graphic: ComponentType<{ play: boolean }>;
}[] = [
  {
    n: "01",
    tag: "Scarcity & coverage",
    title: "Physical experience is expensive. Diversity is even harder.",
    text: "Collecting thousands of demonstrations can still leave critical gaps in object diversity, environmental conditions and physical interactions.",
    href: "https://arxiv.org/abs/2410.18647",
    Graphic: CoverageGraphic,
  },
  {
    n: "02",
    tag: "Data fidelity",
    title: "A successful demonstration can teach the wrong behavior.",
    text: "Incomplete observations, sensing inconsistencies and inefficient operator movements can become embedded in the behavior a model learns.",
    href: "https://arxiv.org/abs/2611.22388",
    Graphic: FidelityGraphic,
  },
  {
    n: "03",
    tag: "Embodiment gap",
    title: "What humans do is not necessarily what robots can learn.",
    text: "Differences in motion, perception, kinematics and physical constraints complicate the transfer of experience across humans and robotic systems.",
    href: "https://arxiv.org/abs/2606.06627",
    Graphic: EmbodimentGraphic,
  },
  {
    n: "04",
    tag: "Consequences & recovery",
    title: "Knowing how to succeed is not knowing how to recover.",
    text: "Successful demonstrations provide limited evidence about failure conditions, alternative action outcomes and the behavior required to recover.",
    href: "https://arxiv.org/abs/2611.41560",
    Graphic: RecoveryGraphic,
  },
];

function reveal(delay = 0) {
  return {
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px -10% 0px" },
    transition: { duration: 0.8, delay, ease: EASE },
  };
}

export function DataProblemSection() {
  return (
    <section id="data-problem" aria-labelledby="data-problem-title" className="relative bg-ink p-3">
      <div className="rounded-[22px] bg-[#ede7dc] text-[#181715]">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          {/* ---------- header ---------- */}
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-20">
            <div>
              <motion.p {...reveal(0)} className="font-mono text-[11px] tracking-[0.14em] text-[#d94814] uppercase">
                The data problem
              </motion.p>
              <motion.h2
                {...reveal(0.06)}
                id="data-problem-title"
                className="mt-4 text-[clamp(30px,min(3.5vw,6.2vh),54px)] leading-[1.03] font-normal tracking-[-0.035em] text-balance text-[#181715]"
              >
                Physical AI has a data problem. <span className="text-[#181715]/48">And it goes beyond scale.</span>
              </motion.h2>
            </div>
            <motion.p {...reveal(0.12)} className="max-w-[34rem] text-[16px] leading-relaxed text-[#181715]/68">
              Physical intelligence must generalize across environments, objects, embodiments and unpredictable
              interactions. The challenge is not simply collecting more data, but ensuring that the experience contains the
              information necessary for learning.
            </motion.p>
          </div>

          {/* ---------- the four problems ---------- */}
          <ol className="mt-12 grid border-t border-l border-[#181715]/12 md:grid-cols-2 lg:mt-14">
            {PROBLEMS.map((p, i) => (
              <Problem key={p.n} p={p} index={i} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Problem({ p, index }: { p: (typeof PROBLEMS)[number]; index: number }) {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const { Graphic } = p;
  return (
    <motion.li
      {...reveal(0.05 + (index % 2) * 0.08)}
      className="group flex flex-col border-r border-b border-[#181715]/12 p-5 transition-colors duration-500 hover:bg-[#e4ddd0]/60 sm:p-6 lg:p-7"
    >
      <div ref={box} className="relative border border-[#181715]/10 bg-[#e6dfd2]/70 px-3 py-3 sm:px-4">
        <Graphic play={inView && !reduce} />
      </div>

      <p className="mt-5 font-mono text-[11px] tracking-[0.14em] uppercase">
        <span className="text-[#d94814]">{p.n} /</span> <span className="text-[#181715]/55">{p.tag}</span>
      </p>
      <h3 className="mt-2.5 text-[clamp(20px,1.6vw,24px)] leading-[1.2] tracking-[-0.02em] text-balance text-[#181715]">{p.title}</h3>
      <p className="mt-2.5 max-w-[34rem] text-[15px] leading-[1.55] text-[#181715]/65">{p.text}</p>
      <a
        href={p.href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto inline-flex w-fit items-center gap-1.5 pt-4 font-mono text-[11.5px] tracking-[0.08em] text-[#181715]/75 uppercase transition-colors hover:text-[#d94814]"
      >
        Supporting research
        <span aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          ↗
        </span>
        <span className="sr-only">(opens arXiv in a new tab)</span>
      </a>
    </motion.li>
  );
}
