"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { SOURCE } from "./aloha";
import { GovernanceVisual } from "./Governance";
import { PackageExplorer } from "./PackageExplorer";
import { ProvenanceVisual } from "./Provenance";
import { ReviewStrip, VERIFY_ACTIONS, VerificationControls, VerificationVisual, useAutoCycle } from "./Verification";

const EASE = [0.22, 1, 0.36, 1] as const;

const PILLARS = [
  {
    n: "01",
    tag: "Verification",
    title: "Quality you can inspect.",
    text: "Quality criteria defined before production, with automated checks and targeted human review to identify recording defects, inconsistencies, inaccurate representations and coverage gaps.",
  },
  {
    n: "02",
    tag: "Provenance",
    title: "Data you can trace.",
    text: "Documented data origins, collection context, processing decisions and transformations. A clear distinction between recorded measurements, derived information and estimates.",
  },
  {
    n: "03",
    tag: "Governance",
    title: "Control over your data.",
    text: "Ownership, confidentiality, access, retention and usage permissions agreed for each engagement. Customer data reuse requires appropriate authorization.",
  },
];

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -10% 0px" },
  transition: { duration: 0.8, delay, ease: EASE },
});

export function TrustSection() {
  const [tab, setTab] = useState(0);
  const [action, pickAction] = useAutoCycle(VERIFY_ACTIONS, 3600);
  const p = PILLARS[tab];

  return (
    <section id="quality" aria-labelledby="trust-title" className="relative bg-ink">
      <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        {/* ---------- header ---------- */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-end lg:gap-20">
          <div>
            <motion.p {...reveal(0)} className="font-mono text-[11px] tracking-[0.14em] text-amber uppercase">
              Quality & trust
            </motion.p>
            <motion.h2
              {...reveal(0.06)}
              id="trust-title"
              className="mt-4 text-[clamp(30px,min(3.5vw,6.2vh),54px)] leading-[1.03] font-normal tracking-[-0.035em] text-balance text-fg"
            >
              Know what you&apos;re <span className="text-grad">training on.</span>
            </motion.h2>
          </div>
          <motion.p {...reveal(0.12)} className="max-w-[36rem] text-[16px] leading-relaxed text-dim">
            A dataset should come with more than files. You should know how it was produced, what was verified and where
            its limitations lie.
          </motion.p>
        </div>

        {/* ---------- the three pillars, as one inspector ---------- */}
        <motion.div {...reveal(0.1)} className="mt-12 overflow-hidden rounded-[22px] border border-white/[.08] bg-panel lg:mt-16">
          <div role="tablist" aria-label="Quality and trust" className="grid grid-cols-3 border-b border-white/[.08]">
            {PILLARS.map((x, i) => (
              <button
                key={x.n}
                type="button"
                role="tab"
                aria-selected={i === tab}
                onClick={() => setTab(i)}
                className={`relative px-3 py-4 text-left font-mono text-[11px] tracking-[0.12em] uppercase transition-colors sm:px-7 sm:py-5 sm:text-[12px] ${
                  i > 0 ? "border-l border-white/[.08]" : ""
                } ${i === tab ? "bg-white/[.03] text-fg" : "text-faint hover:text-dim"}`}
              >
                <span className={i === tab ? "text-ember" : ""}>{x.n} /</span> {x.tag}
                {i === tab && <motion.span layoutId="trust-tab" className="bg-grad absolute inset-x-0 bottom-0 h-[2px]" transition={{ duration: 0.4, ease: EASE }} />}
              </button>
            ))}
          </div>

          <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12 lg:p-10">
            <AnimatePresence mode="wait">
              <motion.div key={p.n} className="min-w-0" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: EASE }}>
                <p className="font-mono text-[11px] tracking-[0.14em] uppercase">
                  <span className="text-ember">{p.n} /</span> <span className="text-dim">{p.tag}</span>
                </p>
                <h3 className="mt-4 text-[clamp(26px,2.4vw,36px)] leading-[1.1] tracking-[-0.025em] text-fg">{p.title}</h3>
                <p className="mt-4 text-[15.5px] leading-relaxed text-dim">{p.text}</p>
                {tab === 0 && (
                  <div className="mt-8">
                    <VerificationControls action={action} onPick={pickAction} />
                    <div className="mt-6">
                      <ReviewStrip action={action} />
                    </div>
                  </div>
                )}
                {tab === 1 && <p className="mt-8 font-mono text-[11px] tracking-[0.06em] text-faint">Hover a node to see where it came from →</p>}
                {tab === 2 && <p className="mt-8 font-mono text-[11px] tracking-[0.06em] text-faint">Try the switches, or try to reuse the data →</p>}
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div key={tab} className="min-w-0" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.4, ease: EASE }}>
                {tab === 0 && <VerificationVisual />}
                {tab === 1 && <ProvenanceVisual />}
                {tab === 2 && <GovernanceVisual />}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* ---------- what comes with the dataset ---------- */}
        <div className="mt-20 lg:mt-28">
          <motion.h3 {...reveal(0)} className="text-[clamp(24px,2.3vw,34px)] leading-[1.1] tracking-[-0.025em] text-fg">
            Everything behind your dataset.
          </motion.h3>
          <motion.div {...reveal(0.08)} className="mt-8">
            <PackageExplorer />
          </motion.div>
        </div>

        <p className="mt-6 font-mono text-[10.5px] leading-relaxed tracking-[0.04em] text-faint">
          Footage and joint data:{" "}
          <a href={SOURCE.href} target="_blank" rel="noopener noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-dim">
            {SOURCE.name}
          </a>{" "}
          ({SOURCE.repo}, {SOURCE.licence} licence),{" "}
          <a href={SOURCE.paper} target="_blank" rel="noopener noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-dim">
            Zhao et al. 2023
          </a>
          . Review statuses, reports and agreements shown are examples.
        </p>
      </div>
    </section>
  );
}
