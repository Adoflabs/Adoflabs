"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";

const EASE = [0.22, 1, 0.36, 1] as const;

type Item = { title: string; text: string; href: string; icon: keyof typeof ICONS };
type Group = { heading: string; items: Item[] };
type Menu = { id: string; label: string; groups: Group[] };

/* Line icons, 16 × 16. */
const ICONS = {
  capture: "M2.5 5h2l1.2-1.8h4.6L11.5 5h2v7.5h-11Z M8 10.6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  engineer: "M3 4.5h10M3 8h10M3 11.5h10 M5.5 3v3M10.5 6.5v3M7 10v3",
  pretrain: "M8 2.5 13.5 5.5 8 8.5 2.5 5.5Z M2.5 8.5 8 11.5l5.5-3 M2.5 11 8 14l5.5-3",
  posttrain: "M3 12.5 6.5 9l2.5 2.5 4-5 M10 6.5h3v3",
  robot: "M5 5.5h6v5H5Z M8 3v2.5 M6.5 13l.5-2.5M9.5 13 9 10.5 M3 8h2M11 8h2",
  world: "M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11Z M2.5 8h11 M8 2.5c-2 2.8-2 8.2 0 11M8 2.5c2 2.8 2 8.2 0 11",
  foundation: "M2.5 13h11 M4 13V8M8 13V5M12 13V3",
  improve: "M8 2.5v3M8 10.5v3M2.5 8h3M10.5 8h3 M8 9.6a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Z",
  layers: "M2.5 4.5h11v2h-11Z M2.5 8h11v2h-11Z M2.5 11.5h11v2h-11Z",
  file: "M4 2.5h5l3 3v8H4Z M9 2.5v3h3 M6 9h4M6 11h4",
  problem: "M8 2.5 14 13H2Z M8 6.5v3M8 11.2v.3",
  loop: "M12.5 6A5 5 0 0 0 3.6 5.2 M3.5 10a5 5 0 0 0 8.9.8 M12.5 3v3h-3 M3.5 13v-3h3",
  verify: "M8 2.5 13 4.5v3.8c0 2.7-2 4.6-5 5.2-3-.6-5-2.5-5-5.2V4.5Z M5.8 8.2l1.6 1.6 3-3",
  trace: "M3.5 4a1.5 1.5 0 1 0 0-.01 M12.5 8a1.5 1.5 0 1 0 0-.01 M3.5 12a1.5 1.5 0 1 0 0-.01 M5 4h2.5L11 8M5 12h2.5L11 8",
  lock: "M4 7.5h8v6H4Z M5.5 7.5V5.5a2.5 2.5 0 0 1 5 0v2",
  thesis: "M3 3.5h4.5a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 0-1.5-1.5H3Z M13 3.5H9.5" ,
  faq: "M8 13.5a5.5 5.5 0 1 0-4.8-2.8L2.5 13.5l2.8-.7A5.5 5.5 0 0 0 8 13.5Z M6.6 6.5a1.5 1.5 0 1 1 2 1.4c-.4.2-.6.5-.6.9v.4M8 10.8v.2",
  mail: "M2.5 4h11v8h-11Z M2.5 4.5 8 8.5l5.5-4",
} as const;

const MENUS: Menu[] = [
  {
    id: "solutions",
    label: "Solutions",
    groups: [
      {
        heading: "By requirement",
        items: [
          { title: "Data production", text: "Capture new physical-world data", href: "#solutions", icon: "capture" },
          { title: "Data engineering", text: "Make the data you have training-ready", href: "#solutions", icon: "engineer" },
        ],
      },
      {
        heading: "By training objective",
        items: [
          { title: "Pre-training", text: "Broad physical understanding", href: "#solutions", icon: "pretrain" },
          { title: "Post-training", text: "Specific skills and edge cases", href: "#solutions", icon: "posttrain" },
        ],
      },
      {
        heading: "By use case",
        items: [
          { title: "Robotics & humanoids", text: "Data for robotic learning", href: "#physical-ai", icon: "robot" },
          { title: "World models", text: "Physical dynamics and consequences", href: "#physical-ai", icon: "world" },
          { title: "Foundation models", text: "Diverse physical experience", href: "#physical-ai", icon: "foundation" },
          { title: "Model improvement", text: "Recovery and failure cases", href: "#physical-ai", icon: "improve" },
        ],
      },
    ],
  },
  {
    id: "data",
    label: "Data",
    groups: [
      {
        heading: "What you receive",
        items: [
          { title: "Data representations", text: "12 signals, from video to recovery", href: "#deliverables", icon: "layers" },
          { title: "Formats & delivery", text: "LeRobot, RLDS, HDF5, Parquet, MP4", href: "#physical-ai", icon: "file" },
        ],
      },
      {
        heading: "Why it matters",
        items: [{ title: "The data problem", text: "Why demonstrations alone fall short", href: "#data-problem", icon: "problem" }],
      },
    ],
  },
  {
    id: "how",
    label: "How it works",
    groups: [
      {
        heading: "Process",
        items: [{ title: "Physical data engine", text: "One loop, from capture to delivery", href: "#engine", icon: "loop" }],
      },
      {
        heading: "Quality & trust",
        items: [
          { title: "Verification", text: "Quality you can inspect", href: "#quality", icon: "verify" },
          { title: "Provenance", text: "Data you can trace", href: "#quality", icon: "trace" },
          { title: "Governance", text: "Control over your data", href: "#quality", icon: "lock" },
        ],
      },
    ],
  },
  {
    id: "company",
    label: "Company",
    groups: [
      {
        heading: "Company",
        items: [
          { title: "Our thesis", text: "Why we started Adoflabs", href: "#who-we-are", icon: "thesis" },
          { title: "FAQ", text: "How engagements work", href: "#faq", icon: "faq" },
          { title: "Contact", text: "Talk to the founders", href: "#work-with-us", icon: "mail" },
        ],
      },
    ],
  },
];

const CTA = { label: "Talk to us", href: "#work-with-us" };

function Icon({ name, className = "" }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 10 10" className={`h-2.5 w-2.5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.4} aria-hidden>
      <path d="M2 3.8 5 6.6 8 3.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MenuLink({ it, onGo }: { it: Item; onGo: (href: string) => void }) {
  return (
    <a
      href={it.href}
      onClick={(e) => {
        e.preventDefault();
        onGo(it.href);
      }}
      className="group/it -mx-2.5 flex items-start gap-3 rounded-xl px-2.5 py-2 transition-colors duration-200 hover:bg-white/[.05] focus-visible:bg-white/[.05] focus-visible:outline-none"
    >
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[.03] text-dim transition-colors duration-200 group-hover/it:border-amber/50 group-hover/it:text-amber">
        <Icon name={it.icon} className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] leading-tight font-medium text-fg">{it.title}</span>
        <span className="mt-1 block text-[12.5px] leading-snug text-dim">{it.text}</span>
      </span>
    </a>
  );
}

/** The card on the right of every dropdown: one clear next step. */
function StartCard({ onGo }: { onGo: (href: string) => void }) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[.08] bg-ink p-5">
      <div className="grid-paper pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative">
        <p className="font-mono text-[10.5px] tracking-[0.12em] text-amber uppercase">Start a dataset</p>
        <p className="mt-3 text-[17px] leading-snug tracking-[-0.01em] text-fg">Tell us what your robot needs to learn.</p>
        <p className="mt-2 text-[13px] leading-relaxed text-dim">We&apos;ll scope the data with you: tasks, environments, signals and format.</p>
      </div>
      <a
        href={CTA.href}
        onClick={(e) => {
          e.preventDefault();
          onGo(CTA.href);
        }}
        className="bg-grad group relative mt-auto inline-flex w-fit items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium text-black"
      >
        {CTA.label}
        <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>→</span>
      </a>
    </div>
  );
}

function MegaPanel({ menu, onGo }: { menu: Menu; onGo: (href: string) => void }) {
  const g = menu.groups;
  return (
    <div className="grid grid-cols-[1fr_1fr_230px] gap-6 p-6">
      {g.length === 3 ? (
        <>
          <div className="space-y-5">
            <GroupList g={g[0]} onGo={onGo} />
            <GroupList g={g[1]} onGo={onGo} />
          </div>
          <GroupList g={g[2]} onGo={onGo} />
        </>
      ) : g.length === 2 ? (
        g.map((x) => <GroupList key={x.heading} g={x} onGo={onGo} />)
      ) : (
        <GroupList g={g[0]} onGo={onGo} cols className="col-span-2" />
      )}
      <StartCard onGo={onGo} />
    </div>
  );
}

function GroupList({ g, onGo, cols = false, className = "" }: { g: Group; onGo: (href: string) => void; cols?: boolean; className?: string }) {
  return (
    <div className={className}>
      <p className="font-mono text-[10.5px] tracking-[0.12em] text-faint uppercase">{g.heading}</p>
      <ul className={`mt-2.5 ${cols ? "grid grid-cols-2 gap-x-6 gap-y-0.5" : "space-y-0.5"}`}>
        {g.items.map((it) => (
          <li key={it.title}>
            <MenuLink it={it} onGo={onGo} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Navbar modelled on a "docked tab": while the hero is on screen it hangs from the
 * top edge like a notch cut into the hero card; once the hero scrolls away it detaches
 * into a floating pill. On desktop the sections are always visible, each with a
 * dropdown; on smaller screens they open as a full menu.
 */
export function Navbar() {
  const [detached, setDetached] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const openedAt = useRef(0);
  const wrap = useRef<HTMLDivElement>(null);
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

  // Desktop dropdown: close on Escape or a click outside.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    const onDown = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setMenu(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [menu]);

  // Mobile menu: lock scroll, close on Escape, return focus to the button.
  useEffect(() => {
    if (!mobile) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobile(false);
    window.addEventListener("keydown", onKey);
    const btn = menuBtn.current;
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      btn?.focus();
    };
  }, [mobile]);

  const go = (href: string) => {
    setMenu(null);
    setMobile(false);
    requestAnimationFrame(() => document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" }));
  };

  const hoverOpen = (id: string) => {
    window.clearTimeout(closeTimer.current);
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setMenu((v) => {
      if (v !== id) openedAt.current = Date.now();
      return id;
    });
  };
  const hoverClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMenu(null), 160);
  };

  const active = MENUS.find((m) => m.id === menu);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center">
        <motion.div
          ref={wrap}
          className="pointer-events-auto relative"
          animate={{ y: detached ? 12 : 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          onMouseLeave={hoverClose}
          onMouseEnter={() => window.clearTimeout(closeTimer.current)}
        >
          {/* curved fillets that join the docked tab to the frame (hidden once detached) */}
          {(["-left-4", "-right-4"] as const).map((side) => (
            <span
              key={side}
              aria-hidden
              className={`absolute top-3 ${side} h-4 w-4 transition-opacity duration-300`}
              style={{
                opacity: detached ? 0 : 1,
                background: `radial-gradient(circle at ${side === "-left-4" ? "0" : "100%"} 100%, transparent 15.5px, var(--color-ink) 16px)`,
              }}
            />
          ))}
          <nav
            aria-label="Main"
            className={[
              "flex items-center gap-1 pr-2 pl-6 transition-[border-radius,background-color,box-shadow,border-color] duration-500",
              detached
                ? "h-[58px] rounded-full border border-white/10 bg-[#0e0f12]/80 shadow-[0_10px_40px_-10px_rgba(0,0,0,.8)] backdrop-blur-xl"
                : "h-[70px] rounded-b-[18px] border border-transparent bg-ink pt-3",
            ].join(" ")}
          >
            <a href="#overview" onClick={(e) => { e.preventDefault(); go("#overview"); }} aria-label="Adoflabs home" className="mr-6 shrink-0">
              <Logo className="h-[34px] w-auto" />
            </a>

            {/* desktop: the sections are always visible */}
            <ul className="hidden items-center lg:flex">
              {MENUS.map((m) => (
                <li key={m.id} className="relative">
                  <button
                    type="button"
                    aria-expanded={menu === m.id}
                    aria-controls="nav-panel"
                    onMouseEnter={() => hoverOpen(m.id)}
                    onClick={() => setMenu((v) => (v === m.id && Date.now() - openedAt.current > 600 ? null : m.id))}
                    className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-amber ${
                      menu === m.id ? "text-fg" : "text-dim hover:text-fg"
                    }`}
                  >
                    {menu === m.id && (
                      <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white/[.07]" transition={{ duration: 0.35, ease: EASE }} />
                    )}
                    <span className="relative">{m.label}</span>
                    <span className="relative"><Chevron open={menu === m.id} /></span>
                  </button>
                </li>
              ))}
            </ul>

            <a
              href={CTA.href}
              onClick={(e) => { e.preventDefault(); go(CTA.href); }}
              className="bg-grad group ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-[13.5px] font-medium text-black transition-transform hover:-translate-y-px max-sm:hidden lg:ml-5"
            >
              {CTA.label}
              <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>→</span>
            </a>

            {/* phones and tablets: one button opens the full menu */}
            <button
              ref={menuBtn}
              type="button"
              onClick={() => setMobile(true)}
              aria-expanded={mobile}
              aria-controls="site-menu"
              className="group ml-3 grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-white/[.06] focus-visible:outline-2 focus-visible:outline-amber max-sm:ml-auto lg:hidden"
            >
              <span className="sr-only">Open menu</span>
              <span className="flex w-[18px] flex-col gap-[5px]" aria-hidden>
                <span className="h-px w-full bg-fg" />
                <span className="h-px w-full bg-fg" />
              </span>
            </button>
          </nav>

          {/* desktop dropdown */}
          <AnimatePresence>
            {active && (
              <motion.div
                id="nav-panel"
                key="panel"
                className="absolute top-full left-1/2 hidden w-[min(860px,calc(100vw-48px))] pt-2.5 lg:block"
                style={{ x: "-50%" }}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <div className="overflow-hidden rounded-[22px] border border-white/10 bg-[#0f1013]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)] backdrop-blur-xl">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={active.id}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.22, ease: EASE }}
                    >
                      <MegaPanel menu={active} onGo={go} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </header>

      {/* phones and tablets: full menu */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            key="menu"
            className="fixed inset-0 z-[60] flex justify-center p-3 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <button type="button" aria-label="Close menu" className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm" onClick={() => setMobile(false)} />
            <motion.div
              id="site-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              className="relative flex h-fit max-h-[calc(100svh-24px)] w-full max-w-[640px] flex-col overflow-hidden rounded-[22px] border border-white/10 bg-[#0f1013] shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)]"
              initial={{ y: -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <div className="flex items-center justify-between px-5 pt-5">
                <Logo className="h-[32px] w-auto" />
                <button type="button" onClick={() => setMobile(false)} className="grid h-10 w-10 place-items-center rounded-full text-fg hover:bg-white/[.06]" autoFocus>
                  <span className="sr-only">Close menu</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                    <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <ul className="mt-3 min-h-0 flex-1 overflow-y-auto px-5">
                {MENUS.map((m) => {
                  const on = mobileGroup === m.id;
                  return (
                    <li key={m.id} className="border-b border-white/[.07]">
                      <button
                        type="button"
                        aria-expanded={on}
                        onClick={() => setMobileGroup(on ? null : m.id)}
                        className="flex w-full items-center justify-between py-4 text-left text-[22px] tracking-[-0.02em] text-fg"
                      >
                        {m.label}
                        <span className={on ? "text-amber" : "text-faint"}><Chevron open={on} /></span>
                      </button>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: EASE }}
                            className="overflow-hidden"
                          >
                            <div className="grid gap-x-6 gap-y-4 pb-5 sm:grid-cols-2">
                              {m.groups.map((g) => (
                                <GroupList key={g.heading} g={g} onGo={go} />
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ul>

              <div className="flex items-center justify-between gap-4 border-t border-white/[.07] px-5 py-4">
                <p className="text-[13px] leading-snug text-dim">Tell us what your robot needs to learn.</p>
                <a
                  href={CTA.href}
                  onClick={(e) => { e.preventDefault(); go(CTA.href); }}
                  className="bg-grad shrink-0 rounded-full px-5 py-2.5 text-[13.5px] font-medium text-black"
                >
                  {CTA.label} →
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
