"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";

const EASE = [0.22, 1, 0.36, 1] as const;

const MENU = [
  { id: "solutions", label: "Solutions", text: "New physical-world data capture, and turning the data you already have into model-ready datasets." },
  { id: "deliverables", label: "Data", text: "What you receive: modalities, annotations, formats and the evidence behind every label." },
  { id: "engine", label: "Research", text: "The physical data engine: how we capture, verify and explain what happened in each episode." },
  { id: "who-we-are", label: "Company", text: "Who we are, why we built Adoflabs, and how we work with robotics teams." },
] as const;

/** Solutions, grouped two ways: by what the customer needs, and by what the model is for. */
const SOLUTIONS = [
  {
    group: "By requirement",
    items: [
      { title: "Data Production", text: "Acquire new physical experience." },
      { title: "Data Engineering", text: "Transform existing physical data." },
    ],
  },
  {
    group: "By training objective",
    items: [
      { title: "Pre-training", text: "Build physical understanding." },
      { title: "Post-training", text: "Develop specific model capabilities." },
    ],
  },
] as const;

function SolutionGroups({ onGo, className = "" }: { onGo: (id: string) => void; className?: string }) {
  return (
    <div className={`grid grid-cols-2 gap-x-6 gap-y-6 ${className}`}>
      {SOLUTIONS.map((g) => (
        <div key={g.group}>
          <p className="font-mono text-[10.5px] tracking-[0.1em] text-faint uppercase">{g.group}</p>
          <ul className="mt-3 space-y-3">
            {g.items.map((it) => (
              <li key={it.title}>
                <a
                  href="#solutions"
                  onClick={(e) => { e.preventDefault(); onGo("solutions"); }}
                  className="group/sol -mx-2 block rounded-lg px-2 py-1.5 transition-colors hover:bg-white/[.05] focus-visible:bg-white/[.05] focus-visible:outline-none"
                >
                  <span className="flex items-center gap-1.5 text-[15px] font-medium text-fg">
                    {it.title}
                    <span className="text-amber opacity-0 transition-opacity group-hover/sol:opacity-100" aria-hidden>→</span>
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-dim">{it.text}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/**
 * Navbar modelled on a "docked tab": while the hero is on screen it hangs from the
 * top edge like a notch cut into the hero card (with curved fillets); once the hero
 * scrolls away it detaches into a floating pill. The menu opens as a large card.
 */
export function Navbar() {
  const [open, setOpen] = useState(false);
  const [detached, setDetached] = useState(false);
  const [hover, setHover] = useState(0);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  // The menu opens when the pointer rests on the menu button and closes shortly after it
  // leaves the menu card. Click and keyboard still work for touch and keyboard users.
  const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const openMenu = () => {
    cancelClose();
    setOpen(true);
  };
  const scheduleClose = () => {
    if (!canHover()) return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), 260);
  };
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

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
              "flex h-[58px] items-center gap-1 pl-6 pr-2 transition-[border-radius,background-color,box-shadow,border-color] duration-500",
              detached
                ? "rounded-full border border-white/10 bg-[#0e0f12]/75 shadow-[0_10px_40px_-10px_rgba(0,0,0,.8)] backdrop-blur-xl"
                : "rounded-b-[18px] border border-transparent bg-ink pt-3 h-[70px]",
            ].join(" ")}
          >
            <a href="#overview" onClick={(e) => { e.preventDefault(); go("overview"); }} aria-label="Adoflabs home">
              <Logo />
            </a>
            <button
              ref={menuBtn}
              type="button"
              onClick={openMenu}
              onMouseEnter={() => canHover() && openMenu()}
              aria-expanded={open}
              aria-controls="site-menu"
              className="group ml-12 grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-white/[.06] focus-visible:outline-2 focus-visible:outline-amber"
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
              onMouseEnter={cancelClose}
              onMouseLeave={scheduleClose}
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

              <div className="grid gap-8 px-7 pt-6 pb-7 md:grid-cols-[1fr_400px]">
                <ol>
                  {MENU.map((m, i) => (
                    <motion.li
                      key={m.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 + i * 0.05, duration: 0.4, ease: EASE }}
                    >
                      <a
                        href={`#${m.id}`}
                        onClick={(e) => { e.preventDefault(); go(m.id); }}
                        onMouseEnter={() => setHover(i)}
                        onFocus={() => setHover(i)}
                        className="group flex items-center gap-4 border-b border-white/[.06] py-4 outline-none"
                      >
                        <span className="w-6 font-mono text-[11px] text-faint">0{i + 1}</span>
                        <span
                          className={`text-[30px] leading-none tracking-[-0.025em] transition-colors ${
                            hover === i ? "text-fg" : "text-dim"
                          } group-focus-visible:text-fg`}
                        >
                          {m.label}
                        </span>
                        <span
                          className={`ml-auto text-[18px] text-amber transition-all ${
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

                {/* phones: the solutions are always listed under the menu */}
                <SolutionGroups onGo={go} className="md:hidden" />

                {/* preview: Solutions opens its sub-menu; the others show a short description */}
                <div className="relative hidden min-h-[272px] overflow-hidden rounded-2xl border border-white/[.07] bg-panel md:block">
                  <AnimatePresence mode="wait" initial={false}>
                    {hover === 0 ? (
                      <motion.div
                        key="solutions"
                        className="relative p-6"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25 }}
                      >
                        <SolutionGroups onGo={go} />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="other"
                        className="absolute inset-0"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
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
                          0{hover + 1} · {MENU[hover].label}
                        </p>
                        <p className="mt-1.5 text-[17px] leading-snug tracking-[-0.01em] text-fg">{MENU[hover].text}</p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex items-center justify-end border-t border-white/[.07] px-7 py-5">
                <a
                  href="#work-with-us"
                  onClick={(e) => { e.preventDefault(); go("work-with-us"); }}
                  className="bg-grad rounded-full px-5 py-2.5 text-[13px] font-medium text-black transition-transform hover:-translate-y-px"
                >
                  Join us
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
  const lit = Math.min(layers - 1, Math.floor((index / (MENU.length - 1)) * (layers - 1) + 0.0001));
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
