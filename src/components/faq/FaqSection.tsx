"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface FaqItem {
  n: string;
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    n: "01",
    question: "Do we need to collect new data, or can Adoflabs work with data we already have?",
    answer:
      "Both. Through Data Production we capture new human demonstrations and robotic interaction data tailored to your target tasks and environments. Through Data Engineering we ingest your existing recordings, trajectories and logs, then clean, align, annotate and verify them for training.",
  },
  {
    n: "02",
    question: "What makes Adoflabs datasets different from raw teleoperation or scraped video?",
    answer:
      "Raw demonstrations rarely explain why an action succeeded or failed. We structure every episode into aligned multimodal representations that capture motion, contact, state transitions, failure events, corrective recovery and alternative outcomes.",
  },
  {
    n: "03",
    question: "Which robot embodiments, sensors and export formats do you support?",
    answer:
      "We support bimanual manipulators, mobile platforms, humanoids and egocentric human capture rigs. Datasets can be delivered in MP4, PNG/JPEG, JSON/JSONL, Parquet, HDF5, LeRobot, RLDS or your custom schema.",
  },
  {
    n: "04",
    question: "How do you verify dataset quality before delivery?",
    answer:
      "Every engagement starts with explicit acceptance criteria. Automated checks validate frame sync, sensor integrity and kinematics, while targeted human review audits edge cases, failure labels and physical validity—with full provenance recorded per sample.",
  },
  {
    n: "05",
    question: "Who owns the collected data and how is reuse governed?",
    answer:
      "Data rights, retention windows and exclusivity are defined upfront in your engagement agreement. Your proprietary recordings and custom-captured datasets remain isolated and cannot be reused across customers without explicit authorization.",
  },
  {
    n: "06",
    question: "How does an engagement typically start?",
    answer:
      "We begin with a scoped pilot focused on one target task family or existing dataset slice, establish verification criteria and export format, and scale production or engineering once the learning signal meets your benchmark.",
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
 * Frequently asked questions section in the warm light-paper theme.
 */
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-title" className="relative bg-ink p-3">
      <div className="rounded-[22px] bg-[#ede7dc] text-[#181715]">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-20 lg:px-12 lg:py-24">
          {/* ---------- left: sticky header ---------- */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <motion.p {...reveal(0)} className="font-mono text-[11px] tracking-[0.14em] text-[#d94814] uppercase">
              Questions
            </motion.p>
            <motion.h2
              {...reveal(0.06)}
              id="faq-title"
              className="mt-4 text-[clamp(30px,min(3.5vw,6.2vh),54px)] leading-[1.03] font-normal tracking-[-0.035em] text-balance text-[#181715]"
            >
              Frequently asked <span className="text-[#181715]/48">questions.</span>
            </motion.h2>
            <motion.p {...reveal(0.12)} className="mt-4 max-w-[28rem] text-[16px] leading-relaxed text-[#181715]/68">
              Everything teams ask before starting a physical data production or engineering engagement.
            </motion.p>
          </div>

          {/* ---------- right: accordion ---------- */}
          <ol className="border-t border-[#181715]/12">
            {FAQS.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <motion.li
                  key={item.n}
                  {...reveal(0.04 + index * 0.04)}
                  className="border-b border-[#181715]/12"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="group flex w-full cursor-pointer items-start gap-4 py-6 text-left transition-colors sm:gap-6 sm:py-7"
                  >
                    <span className="pt-1 font-mono text-[11.5px] tracking-[0.1em] text-[#d94814]">
                      {item.n}
                    </span>
                    <span className="flex-1 text-[17px] leading-snug font-medium tracking-[-0.015em] text-[#181715] transition-colors group-hover:text-[#d94814] sm:text-[18.5px]">
                      {item.question}
                    </span>
                    <span
                      aria-hidden
                      className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border font-mono text-[14px] transition-all duration-300 ease-out ${
                        isOpen
                          ? "rotate-45 border-[#181715] bg-[#181715] text-[#ede7dc]"
                          : "border-[#181715]/18 text-[#181715]/65 group-hover:border-[#181715]/40 group-hover:text-[#181715]"
                      }`}
                    >
                      +
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 pl-9 text-[15px] leading-[1.65] text-[#181715]/70 sm:pl-11 sm:text-[15.5px]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
