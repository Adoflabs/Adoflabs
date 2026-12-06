"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Logo } from "@/components/Logo";

const EASE = [0.22, 1, 0.36, 1] as const;

const NAV_COL_1 = [
  { label: "Overview", href: "#overview" },
  { label: "Our thesis", href: "#who-we-are" },
  { label: "Data problem", href: "#data-problem" },
  { label: "Solutions", href: "#solutions" },
  { label: "FAQ", href: "#faq" },
];

const NAV_COL_2 = [
  { label: "Representations", href: "#deliverables" },
  { label: "Physical AI", href: "#physical-ai" },
  { label: "Data engine", href: "#engine" },
  { label: "Quality & trust", href: "#quality" },
];

function reveal(delay = 0) {
  return {
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px -8% 0px" },
    transition: { duration: 0.8, delay, ease: EASE },
  };
}

/**
 * Editorial combined CTA & Footer section on the dark obsidian canvas,
 * anchored with a monumental watermark logo rising above a subtle warm horizon.
 */
export function FooterSection() {
  const [copied, setCopied] = useState(false);

  function copyEmail() {
    navigator.clipboard?.writeText("hello@adoflabs.com");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <footer id="work-with-us" aria-labelledby="cta-title" className="relative overflow-hidden bg-ink text-fg">
      <div className="mx-auto max-w-[1440px] px-5 pt-16 sm:px-8 lg:px-12 lg:pt-24">
        {/* ---------- top status bar ---------- */}
        <motion.div
          {...reveal(0)}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[.08] pb-5 font-mono text-[11px] tracking-[0.1em] uppercase"
        >
          <span className="flex items-center gap-2.5 text-dim">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-ember" aria-hidden />
            Open for Data Engagements
          </span>
          <span className="text-faint">Adoflabs — 2026</span>
        </motion.div>

        {/* ---------- main editorial grid ---------- */}
        <motion.div
          {...reveal(0.06)}
          className="grid gap-12 py-14 lg:grid-cols-[auto_1fr] lg:items-start lg:gap-20 lg:py-20"
        >
          {/* left: 2-column navigation */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-14 gap-y-6 sm:gap-x-20">
            <div>
              <p className="font-mono text-[11px] tracking-[0.12em] text-faint uppercase">Navigation</p>
              <ul className="mt-4 space-y-2.5">
                {NAV_COL_1.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-[14.5px] text-dim transition-colors duration-200 hover:text-fg"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-[11px] tracking-[0.12em] text-faint uppercase">Platform</p>
              <ul className="mt-4 space-y-2.5">
                {NAV_COL_2.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-[14.5px] text-dim transition-colors duration-200 hover:text-fg"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          {/* right: editorial CTA */}
          <div className="flex flex-col items-start lg:items-end lg:text-right">
            <h2
              id="cta-title"
              className="max-w-[30rem] text-[clamp(28px,3.2vw,46px)] leading-[1.06] font-normal tracking-[-0.03em] text-balance text-fg"
            >
              Let&apos;s build datasets your <span className="text-grad">models remember.</span>
            </h2>
            <p className="mt-3 max-w-[28rem] text-[14.5px] leading-relaxed text-dim">
              Scoped pilots for physical data collection, multimodal engineering and quality verification.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 lg:justify-end">
              <a
                href="mailto:hello@adoflabs.com?subject=Adoflabs%20Demo%20Request"
                className="group inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-[13.5px] font-medium text-ink transition-transform duration-300 ease-out hover:-translate-y-px"
              >
                Book a demo
                <span className="transition-transform duration-300 ease-out group-hover:translate-x-0.5" aria-hidden>
                  →
                </span>
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex cursor-pointer items-center rounded-full border border-white/15 bg-white/[.03] px-4 py-2.5 font-mono text-[12px] text-dim transition-colors duration-200 hover:border-white/30 hover:text-fg"
              >
                {copied ? "Copied ✓" : "hello@adoflabs.com"}
              </button>
            </div>
          </div>
        </motion.div>

        {/* ---------- copyright bar ---------- */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[.08] py-5 font-mono text-[11px] tracking-[0.06em] text-faint">
          <span>© 2026 Adoflabs. All rights reserved.</span>
          <span>Physical AI Data Infrastructure</span>
        </div>
      </div>

      {/* ---------- full crisp footer logo ---------- */}
      <div aria-hidden className="pointer-events-none mt-4 select-none overflow-hidden pt-6 pb-10 sm:pt-8 sm:pb-14">
        <div className="mx-auto flex max-w-[1440px] justify-center px-5 sm:px-8 lg:px-12">
          <Logo className="h-auto w-[min(88vw,1120px)]" />
        </div>
      </div>
    </footer>
  );
}
