"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface AudienceItem {
  id: string;
  label: string;
  title: string;
  text: string;
  tags: string;
  image: string;
  imageAlt: string;
}

const AUDIENCES: AudienceItem[] = [
  {
    id: "robotics",
    label: "Robotics & Humanoids",
    title: "Data for robotic learning.",
    text: "Human demonstrations and robotic interaction data for manipulation, task execution and policy training.",
    tags: "Imitation learning · VLA · Robot policies",
    image: "/images/physical-robotics.jpg",
    imageAlt: "Dual robotic manipulator arms coordinating a wooden block on a warm sandstone studio surface",
  },
  {
    id: "world-models",
    label: "World Models",
    title: "Data for understanding physical dynamics.",
    text: "Multimodal physical interaction sequences capturing motion, contact, state changes and action outcomes over time.",
    tags: "Action-conditioned video · Dynamics · Consequence",
    image: "/images/physical-world-models.jpg",
    imageAlt: "Physical blocks and cylinder with predicted wireframe states and trajectory arcs on a light studio surface",
  },
  {
    id: "foundation",
    label: "Foundation Models",
    title: "Physical experience for foundational learning.",
    text: "Diverse human and robotic observations for learning visual, spatial, motion and language representations.",
    tags: "Vision-language-action · Depth · Tactile",
    image: "/images/physical-multimodal.jpg",
    imageAlt: "Robotic gripper with synchronized vision frustum lines, depth point-cloud dots, and force vectors",
  },
  {
    id: "improvement",
    label: "Model Improvement",
    title: "Targeted recovery and edge cases.",
    text: "Failure trajectories, near-misses and human corrective interventions that close capability gaps in post-training and evaluation.",
    tags: "Post-training · Recovery · Evaluation",
    image: "/images/physical-improvement.jpg",
    imageAlt: "Robotic arm correcting an off-center slip trajectory into an aligned target placement",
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

interface FormatItem {
  id: string;
  label: string;
}

const FORMATS: FormatItem[] = [
  { id: "mp4", label: "MP4" },
  { id: "png-jpeg", label: "PNG / JPEG" },
  { id: "json", label: "JSON / JSONL" },
  { id: "parquet", label: "Parquet" },
  { id: "hdf5", label: "HDF5" },
  { id: "lerobot", label: "LeRobot" },
  { id: "rlds", label: "RLDS" },
  { id: "custom", label: "Custom schemas" },
];

function FormatIcon({ id }: { id: string }) {
  const common = {
    width: 15,
    height: 15,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "#d94814",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (id) {
    case "mp4":
      return (
        <svg {...common}>
          <rect x="1.5" y="3.5" width="9.5" height="9" rx="1.5" />
          <path d="M11 6.5l3.5-2v7L11 9.5" />
        </svg>
      );
    case "png-jpeg":
      return (
        <svg {...common}>
          <rect x="2" y="2.5" width="12" height="11" rx="1.5" />
          <circle cx="5.5" cy="6" r="1" fill="#d94814" stroke="none" />
          <path d="M2.5 11.5l3.2-3.2 2.3 2.3 2.2-2.2 3.3 3.1" />
        </svg>
      );
    case "json":
      return (
        <svg {...common}>
          <path d="M5.5 2.5C4 2.5 3.5 3.3 3.5 4.5v2c0 1-.8 1.5-1.5 1.5.7 0 1.5.5 1.5 1.5v2c0 1.2.5 2 2 2" />
          <path d="M10.5 2.5c1.5 0 2 .8 2 2v2c0 1 .8 1.5 1.5 1.5-.7 0-1.5.5-1.5 1.5v2c0 1.2-.5 2-2 2" />
        </svg>
      );
    case "parquet":
      return (
        <svg {...common}>
          <rect x="2" y="2.5" width="12" height="11" rx="1.5" />
          <path d="M6 2.5v11M10 2.5v11M2 6.5h12" />
        </svg>
      );
    case "hdf5":
      return (
        <svg {...common}>
          <path d="M8 2l5.5 3L8 8 2.5 5 8 2z" />
          <path d="M2.5 8L8 11l5.5-3M2.5 11L8 14l5.5-3" />
        </svg>
      );
    case "lerobot":
      return (
        <svg {...common}>
          <circle cx="8" cy="4" r="1.5" />
          <path d="M8 5.5v3M4.5 12.5L8 8.5l3.5 4" />
          <circle cx="4" cy="13" r="1" fill="#d94814" stroke="none" />
          <circle cx="12" cy="13" r="1" fill="#d94814" stroke="none" />
        </svg>
      );
    case "rlds":
      return (
        <svg {...common}>
          <circle cx="3.5" cy="8" r="1.5" />
          <circle cx="8" cy="4.5" r="1.5" />
          <circle cx="12.5" cy="8" r="1.5" />
          <path d="M4.8 7l2-1.6M9.2 5.4l2 1.6M4.8 9.2c1.2 2 5.2 2 6.4 0" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="2" y="2.5" width="5" height="4.5" rx="1" />
          <rect x="9" y="9" width="5" height="4.5" rx="1" />
          <path d="M7 4.75h3.5A1.5 1.5 0 0 1 12 6.25V9M4.5 7v2.75A1.5 1.5 0 0 0 6 11.25h3" />
        </svg>
      );
  }
}

function FormatStrip() {
  const reduce = useReducedMotion();

  return (
    <motion.div {...reveal(0.18)} className="relative mt-8 overflow-hidden">
      {reduce ? (
        <div className="overflow-x-auto [scrollbar-width:thin]">
          <ul className="flex w-max items-center">
            {FORMATS.map((f) => (
              <FormatPill key={f.id} item={f} />
            ))}
          </ul>
        </div>
      ) : (
        <div className="relative">
          <div className="[mask-image:linear-gradient(90deg,transparent_0%,#000_12%,#000_88%,transparent_100%)]">
            <div className="flex w-max animate-[rep-marquee_34s_linear_infinite]">
              <ul className="flex shrink-0 items-center">
                {FORMATS.map((f) => (
                  <FormatPill key={f.id} item={f} />
                ))}
              </ul>
              <ul className="flex shrink-0 items-center" aria-hidden>
                {FORMATS.map((f) => (
                  <FormatPill key={f.id} item={f} />
                ))}
              </ul>
            </div>
          </div>
          {/* Soft cinematic blur at both ends */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-14 backdrop-blur-[4px] [mask-image:linear-gradient(to_right,black,transparent)] sm:w-24"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-14 backdrop-blur-[4px] [mask-image:linear-gradient(to_left,black,transparent)] sm:w-24"
          />
        </div>
      )}
    </motion.div>
  );
}

function FormatPill({ item }: { item: FormatItem }) {
  return (
    <li className="flex shrink-0 items-center gap-2.5 border-r border-[#181715]/10 px-6 py-3 transition-colors duration-200 hover:bg-[#e5ded1]/60">
      <FormatIcon id={item.id} />
      <span className="font-mono text-[11px] font-medium tracking-[0.09em] whitespace-nowrap text-[#181715]/82 uppercase">
        {item.label}
      </span>
    </li>
  );
}

/**
 * Built for Physical AI section in the warm light-paper theme.
 * Hovering or selecting one of the four tracks smoothly switches the blended showcase card.
 */
export function PhysicalAiSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = AUDIENCES[activeIndex];

  return (
    <section id="physical-ai" aria-labelledby="physical-ai-title" className="relative bg-ink p-3">
      <div className="rounded-[22px] bg-[#ede7dc] text-[#181715]">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          {/* ---------- header ---------- */}
          <div>
            <motion.p {...reveal(0)} className="font-mono text-[11px] tracking-[0.14em] text-[#d94814] uppercase">
              Built for Physical AI
            </motion.p>
            <motion.h2
              {...reveal(0.06)}
              id="physical-ai-title"
              className="mt-4 text-[clamp(30px,min(3.5vw,6.2vh),54px)] leading-[1.03] font-normal tracking-[-0.035em] text-balance text-[#181715]"
            >
              For the teams building <span className="text-[#181715]/48">physical intelligence.</span>
            </motion.h2>
            <motion.p {...reveal(0.12)} className="mt-4 max-w-[42rem] text-[16px] leading-relaxed text-[#181715]/68">
              Custom training data for robotics, world models and foundation models, from pre training to post training.
            </motion.p>
          </div>

          {/* ---------- interactive switcher + blended showcase ---------- */}
          <div className="mt-10 grid gap-6 lg:mt-12 lg:grid-cols-[290px_1fr] lg:items-stretch lg:gap-8">
            {/* left: 4 hover-to-switch & click tabs with sliding active indicator */}
            <div role="tablist" aria-label="Physical AI tracks" className="flex flex-col gap-3">
              {AUDIENCES.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(index)}
                    className={`group relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-xl border px-5 py-4 text-left text-[15px] font-medium transition-colors duration-250 ease-out active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-[#d94814] ${
                      isActive
                        ? "border-[#181715] text-[#ede7dc]"
                        : "border-[#181715]/14 bg-[#e6dfd2]/65 text-[#181715]/72 hover:border-[#181715]/30 hover:bg-[#e6dfd2] hover:text-[#181715]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="physical-ai-active-tab"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 bg-[#181715] shadow-[0_14px_30px_-14px_rgba(24,23,21,.45)]"
                        aria-hidden
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                    <span
                      aria-hidden
                      className={`relative z-10 text-[15px] transition-all duration-300 ease-out ${
                        isActive
                          ? "translate-x-0 text-[#f9a11b] opacity-100"
                          : "-translate-x-1 text-[#d94814] opacity-0 group-hover:translate-x-0 group-hover:opacity-70"
                      }`}
                    >
                      →
                    </span>
                  </button>
                );
              })}
            </div>

            {/* right: blended light-paper showcase panel (overlapping cross-fade, no blink) */}
            <div className="relative min-h-[440px] overflow-hidden rounded-[20px] border border-[#181715]/12 bg-[#e5ded1] sm:min-h-[480px]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="absolute inset-0 flex flex-col justify-between"
                >
                  {/* Blended background visual */}
                  <div className="pointer-events-none absolute inset-0">
                    <Image
                      src={current.image}
                      alt={current.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 980px"
                      className="object-cover object-right-bottom"
                      priority={activeIndex === 0}
                    />
                    {/* Soft top-left blur so copy remains effortless to read */}
                    <div
                      aria-hidden
                      className="absolute inset-0 backdrop-blur-[3px] [mask-image:linear-gradient(135deg,black_0%,transparent_52%)]"
                    />
                    {/* Seamless warm sandstone blend from top & left into the visual */}
                    <div
                      aria-hidden
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to bottom, #e5ded1 0%, rgba(229,222,209,0.92) 26%, rgba(229,222,209,0.28) 54%, transparent 78%)",
                      }}
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to right, #e5ded1 0%, rgba(229,222,209,0.75) 22%, rgba(229,222,209,0.18) 48%, transparent 70%)",
                      }}
                    />
                  </div>

                  {/* Copy blended over the top-left */}
                  <div className="relative z-10 p-6 sm:p-9 lg:p-10">
                    <h3 className="max-w-[28rem] text-[clamp(24px,2.2vw,34px)] leading-[1.1] font-normal tracking-[-0.025em] text-balance text-[#181715]">
                      {current.title}
                    </h3>
                    <p className="mt-3 max-w-[30rem] text-[15.5px] leading-relaxed text-[#181715]/74">
                      {current.text}
                    </p>
                    <p className="mt-4 font-mono text-[11px] tracking-[0.08em] text-[#d94814]">
                      {current.tags}
                    </p>
                  </div>

                  {/* Action pill */}
                  <div className="relative z-10 px-6 pb-6 sm:px-9 sm:pb-9 lg:px-10 lg:pb-10">
                    <a
                      href="#work-with-us"
                      className="group inline-flex items-center gap-2 rounded-lg bg-[#d94814] px-4 py-2.5 text-[13.5px] font-medium text-white shadow-[0_10px_24px_-8px_rgba(217,72,20,.55)] transition-all duration-300 ease-out hover:bg-[#c23d0e]"
                    >
                      Learn more
                      <span className="transition-transform duration-300 ease-out group-hover:translate-x-0.5" aria-hidden>
                        →
                      </span>
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* ---------- animated export formats strip ---------- */}
          <FormatStrip />
        </div>
      </div>
    </section>
  );
}
