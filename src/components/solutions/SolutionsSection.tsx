"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { useRef } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface SolutionItem {
  n: string;
  tag: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  image: string;
  imageAlt: string;
}

const SOLUTIONS: SolutionItem[] = [
  {
    n: "01",
    tag: "Data production",
    title: "Collect physical world training data.",
    text: "Acquire human demonstrations and robotic interaction data across specific tasks, objects and environments. Build datasets around the physical variations and behaviors your model needs to learn.",
    cta: "Explore data production",
    href: "#work-with-us",
    image: "/images/solution-production.jpg",
    imageAlt: "Operator wearing a head-mounted camera and motion-capture glove stacking wooden blocks beside a robotic arm",
  },
  {
    n: "02",
    tag: "Data engineering",
    title: "Process, enrich and validate physical data.",
    text: "Transform existing human recordings, robot trajectories and multimodal data into training-ready datasets. Extract motion, actions, physical outcomes and corrective behavior, with verification grounded in the available evidence.",
    cta: "Explore data engineering",
    href: "#work-with-us",
    image: "/images/solution-engineering.jpg",
    imageAlt: "Engineer reviewing synchronized robot video, point clouds, hand pose, and trajectory telemetry on a workstation monitor",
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

/**
 * Our solutions section with a pinned page-over-page scroll stage on a dark canvas.
 * Card 01 pins in view while Card 02 slides smoothly over the top of it to 100% coverage.
 */
export function SolutionsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  return (
    <section id="solutions" aria-labelledby="solutions-title" className="relative border-t border-white/[.06] bg-ink text-fg">
      <div className="mx-auto max-w-[1440px] px-5 pt-24 pb-12 sm:px-8 lg:px-12 lg:pt-32">
        {/* ---------- header ---------- */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-end lg:gap-20">
          <div>
            <motion.p {...reveal(0)} className="font-mono text-[11px] tracking-[0.14em] text-amber uppercase">
              Our solutions
            </motion.p>
            <motion.h2
              {...reveal(0.06)}
              id="solutions-title"
              className="mt-4 text-[clamp(30px,min(3.5vw,6.2vh),54px)] leading-[1.03] font-normal tracking-[-0.035em] text-balance text-fg"
            >
              From physical experience to <span className="text-grad">model ready data.</span>
            </motion.h2>
          </div>
          <motion.p {...reveal(0.12)} className="max-w-[36rem] text-[16px] leading-relaxed text-dim">
            Research driven data production and engineering for Physical AI, turning human and robotic interactions
            into verified learning signals that capture motion, actions and their physical consequences. Built for
            pre training and post training.
          </motion.p>
        </div>

        {/* ---------- page-over-page pinned stage ---------- */}
        {reduce ? (
          <div className="mt-14 space-y-10 sm:mt-16 lg:mt-20">
            {SOLUTIONS.map((item, index) => (
              <SolutionCardContent key={item.n} item={item} priority={index === 0} />
            ))}
          </div>
        ) : (
          <div ref={trackRef} className="relative mt-10 h-[240svh] sm:mt-12 lg:mt-16">
            <div className="sticky top-0 flex h-svh items-center pt-[76px] pb-6">
              <div className="relative h-[calc(100svh-104px)] max-h-[700px] min-h-[520px] w-full overflow-hidden rounded-[22px]">
                <BaseCard item={SOLUTIONS[0]} progress={scrollYProgress} />
                <OverlayCard item={SOLUTIONS[1]} progress={scrollYProgress} />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function BaseCard({ item, progress }: { item: SolutionItem; progress: MotionValue<number> }) {
  const scale = useTransform(progress, [0.15, 0.78], [1, 0.94]);
  const opacity = useTransform(progress, [0.15, 0.78], [1, 0.35]);
  const y = useTransform(progress, [0.15, 0.78], [0, -14]);
  const filter = useTransform(progress, [0.15, 0.78], ["blur(0px)", "blur(4px)"]);

  return (
    <motion.div
      style={{ scale, opacity, y, filter }}
      className="absolute inset-0 z-10 will-change-transform"
    >
      <SolutionCardContent item={item} priority />
    </motion.div>
  );
}

function OverlayCard({ item, progress }: { item: SolutionItem; progress: MotionValue<number> }) {
  const y = useTransform(progress, [0.15, 0.78], ["104%", "0%"]);

  return (
    <motion.div
      style={{ y }}
      className="absolute inset-0 z-20 will-change-transform"
    >
      <SolutionCardContent item={item} priority={false} />
    </motion.div>
  );
}

function SolutionCardContent({ item, priority }: { item: SolutionItem; priority: boolean }) {
  return (
    <article className="flex h-full w-full flex-col justify-between overflow-hidden rounded-[22px] border border-white/[.08] bg-[#0d0f13] shadow-[0_32px_90px_-24px_rgba(0,0,0,.95)]">
      {/* ---------- blended visual with in-image blur ---------- */}
      <div className="relative min-h-0 w-full flex-1 overflow-hidden">
        <Image
          src={item.image}
          alt={item.imageAlt}
          fill
          sizes="(max-width: 1440px) 100vw, 1344px"
          className="object-cover object-top"
          priority={priority}
        />
        {/* Progressive in-image blur only near the bottom edge so the interaction stays crisp */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 backdrop-blur-[6px] [mask-image:linear-gradient(to_bottom,transparent_62%,black_96%)]"
        />
        {/* Subtle bottom-only dark blend into the card text */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, #0d0f13 0%, rgba(13,15,19,0.72) 22%, rgba(13,15,19,0.18) 42%, transparent 62%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0d0f13]/20 via-transparent to-[#0d0f13]/20"
        />
      </div>

      {/* ---------- text blended below the image ---------- */}
      <div className="relative z-10 -mt-14 px-6 pb-7 sm:-mt-16 sm:px-10 sm:pb-9 lg:px-12 lg:pb-10">
        <p className="font-mono text-[11px] tracking-[0.14em] uppercase">
          <span className="text-ember">{item.n} /</span> <span className="text-dim">{item.tag}</span>
        </p>
        <h3 className="mt-3 max-w-[36rem] text-[clamp(24px,2.3vw,34px)] leading-[1.12] font-normal tracking-[-0.025em] text-balance text-fg">
          {item.title}
        </h3>
        <p className="mt-3 max-w-[44rem] text-[15.5px] leading-[1.6] text-dim">{item.text}</p>
        <a
          href={item.href}
          className="group mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.04] px-5 py-2.5 text-[13.5px] font-medium text-fg transition-all duration-300 ease-out hover:border-amber/50 hover:bg-white/[.08]"
        >
          {item.cta}
          <span className="transition-transform duration-300 ease-out group-hover:translate-x-0.5" aria-hidden>
            →
          </span>
        </a>
      </div>
    </article>
  );
}
