"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { SECTIONS } from "@/lib/sections";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Navbar modelled on a "docked tab": while the hero is on screen it hangs from the
 * top edge like a notch cut into the hero card (with curved fillets); once the hero
 * scrolls away it detaches into a floating pill. The menu opens as a large card.
 */
export function Navbar() {
  const [open, setOpen] = useState(false);
  const [detached, setDetached] = useState(false);
  const [current, setCurrent] = useState(SECTIONS[0]);
  const [hover, setHover] = useState(0);
  const menuBtn = useRef<HTMLButtonElement>(null);

  // Docked while the hero is pinned, floating afterwards.
  useEffect(() => {
    const end = document.getElementById("hero-end");
    if (!end) return;
    const onScroll = () => setDetached(end.getBoundingClientRect().top < window.innerHeight - 2);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Current section label follows the scroll position.
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const mid = window.innerHeight * 0.4;
      let hit = SECTIONS[0];
      for (const el of els) {
        if (el.getBoundingClientRect().top <= mid) hit = SECTIONS.find((s) => s.id === el.id) ?? hit;
      }
      setCurrent(hit);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu: lock scroll, close on Escape, return focus to the button.
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const btn = menuBtn.current;
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      btn?.focus();
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }));
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center">
        <motion.div
          className="pointer-events-auto relative"
          animate={{ y: detached ? 12 : 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {/* curved fillets that join the docked tab to the frame (hidden once detached) */}
          <span
            aria-hidden
            className="absolute top-3 -left-4 h-4 w-4 transition-opacity duration-300"
            style={{
              opacity: detached ? 0 : 1,
              background: "radial-gradient(circle at 0 100%, transparent 15.5px, var(--color-ink) 16px)",
            }}
          />
          <span
            aria-hidden
            className="absolute top-3 -right-4 h-4 w-4 transition-opacity duration-300"
            style={{
              opacity: detached ? 0 : 1,
              background: "radial-gradient(circle at 100% 100%, transparent 15.5px, var(--color-ink) 16px)",
            }}
          />
          <nav
            aria-label="Main"
            className={[
              "flex h-[58px] items-center gap-1 pl-5 pr-2 transition-[border-radius,background-color,box-shadow,border-color] duration-500",
              detached
                ? "rounded-full border border-white/10 bg-[#0e0f12]/75 shadow-[0_10px_40px_-10px_rgba(0,0,0,.8)] backdrop-blur-xl"
                : "rounded-b-[18px] border border-transparent bg-ink pt-3 h-[70px]",
            ].join(" ")}
          >
            <a href="#overview" onClick={(e) => { e.preventDefault(); go("overview"); }} aria-label="Adoflabs home">
              <Logo />
            </a>
            <span className="mx-4 h-4 w-px bg-white/12" aria-hidden />
            <span className="relative hidden h-5 w-[118px] overflow-hidden sm:block" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={current.id}
                  className="absolute inset-0 truncate font-mono text-[11.5px] leading-5 tracking-[0.04em] text-dim uppercase"
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <span className="text-faint">{current.n}</span> {current.label}
                </motion.span>
              </AnimatePresence>
            </span>
            <button
              ref={menuBtn}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              className="group ml-2 grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-white/[.06] focus-visible:outline-2 focus-visible:outline-amber"
            >
              <span className="sr-only">Open menu</span>
              <span className="flex w-[18px] flex-col gap-[5px]" aria-hidden>
                <span className="h-px w-full bg-fg transition-transform group-hover:translate-x-0.5" />
                <span className="h-px w-full bg-fg transition-transform group-hover:-translate-x-0.5" />
              </span>
            </button>
          </nav>
        </motion.div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            className="fixed inset-0 z-[60] flex justify-center p-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.div
              id="site-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              className="relative h-fit max-h-[calc(100svh-24px)] w-full max-w-[920px] overflow-auto rounded-[22px] border border-white/10 bg-[#0f1013] shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)]"
              initial={{ y: -16, scale: 0.98, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: -10, scale: 0.98, opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <div className="flex items-center justify-between px-7 pt-6">
                <Logo />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-full text-fg transition-colors hover:bg-white/[.06]"
                  autoFocus
                >
                  <span className="sr-only">Close menu</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                    <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <div className="grid gap-8 px-7 pt-6 pb-7 md:grid-cols-[1fr_340px]">
                <ol className="grid gap-x-8 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                  {SECTIONS.map((s, i) => (
                    <motion.li
                      key={s.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 + i * 0.03, duration: 0.4, ease: EASE }}
                    >
                      <a
                        href={`#${s.id}`}
                        onClick={(e) => { e.preventDefault(); go(s.id); }}
                        onMouseEnter={() => setHover(i)}
                        onFocus={() => setHover(i)}
                        className="group flex items-baseline gap-3 border-b border-white/[.06] py-3 outline-none"
                      >
                        <span className="w-5 font-mono text-[11px] text-faint">{s.n}</span>
                        <span
                          className={`text-[19px] tracking-[-0.01em] transition-colors ${
                            hover === i ? "text-fg" : "text-dim"
                          } group-focus-visible:text-fg`}
                        >
                          {s.title}
                        </span>
                        <span
                          className={`ml-auto text-amber transition-all ${
                            hover === i ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"
                          }`}
                          aria-hidden
                        >
                          →
                        </span>
                      </a>
                    </motion.li>
                  ))}
                </ol>

                {/* preview: the question each section answers */}
                <div className="relative hidden min-h-[260px] overflow-hidden rounded-2xl border border-white/[.07] bg-panel md:block">
                  <div className="grid-paper absolute inset-0 opacity-70" />
                  <MenuGlyph index={hover} />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={hover}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25 }}
                      >
                        <p className="font-mono text-[10.5px] tracking-[0.08em] text-faint uppercase">
                          {SECTIONS[hover].n} · {SECTIONS[hover].label}
                        </p>
                        <p className="mt-1.5 text-[20px] leading-tight tracking-[-0.01em] text-fg">
                          {SECTIONS[hover].question}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[.07] px-7 py-5">
                <p className="text-[13px] text-dim">Physical experience, engineered into learning signals.</p>
                <p className="hidden font-mono text-[11px] tracking-[0.06em] text-faint uppercase md:block">
                  Pre-training · Post-training
                </p>
                <a
                  href="#work-with-us"
                  onClick={(e) => { e.preventDefault(); go("work-with-us"); }}
                  className="bg-grad rounded-full px-5 py-2.5 text-[13px] font-medium text-black transition-transform hover:-translate-y-px"
                >
                  Talk to us
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Small isometric stack in the menu preview; the hovered section's layer lights up. */
function MenuGlyph({ index }: { index: number }) {
  const C = 0.866;
  const plate = (y: number) => {
    const w = 64;
    return `M0 ${y} L${w * C} ${y + w / 2} L0 ${y + w} L${-w * C} ${y + w / 2}Z`;
  };
  const layers = 5;
  const lit = Math.min(layers - 1, Math.floor((index / (SECTIONS.length - 1)) * (layers - 1) + 0.0001));
  return (
    <svg viewBox="-90 -40 180 180" className="absolute top-6 left-1/2 h-[170px] -translate-x-1/2" aria-hidden>
      {Array.from({ length: layers }).map((_, i) => {
        const y = 80 - i * 22;
        const on = layers - 1 - i === layers - 1 - lit;
        return (
          <motion.path
            key={i}
            d={plate(y)}
            initial={false}
            animate={{
              fill: on ? "rgba(249,161,27,.16)" : "rgba(255,255,255,.025)",
              stroke: on ? "rgba(249,161,27,.85)" : "rgba(255,255,255,.18)",
            }}
            transition={{ duration: 0.3 }}
            strokeWidth={0.8}
          />
        );
      })}
    </svg>
  );
}
