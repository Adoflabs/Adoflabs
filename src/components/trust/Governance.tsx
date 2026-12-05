"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

const ROLES = [
  { who: "Your team", scope: "Full access", on: true, locked: true },
  { who: "Adoflabs project engineers", scope: "This engagement only", on: true, locked: false },
  { who: "Anyone else", scope: "No access", on: false, locked: true },
];

export function GovernanceVisual() {
  const [roles, setRoles] = useState(ROLES.map((r) => r.on));
  const [asked, setAsked] = useState(0);

  return (
    <div className="overflow-hidden rounded-lg border border-white/10 bg-ink">
      {/* header */}
      <div className="flex items-center justify-between border-b border-white/[.08] px-4 py-3">
        <div className="flex items-center gap-3">
          <Shield />
          <div>
            <p className="font-mono text-[11.5px] tracking-[0.08em] text-fg uppercase">Engagement data agreement</p>
            <p className="font-mono text-[10px] tracking-[0.06em] text-faint">Agreed per engagement · example</p>
          </div>
        </div>
        <span className="rounded-full border border-[#8fdc9a]/40 bg-[#8fdc9a]/10 px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-[#8fdc9a] uppercase">Active</span>
      </div>

      <dl className="divide-y divide-white/[.06]">
        <Row k="Ownership" delay={0}>
          <span className="text-fg">Customer</span> <span className="text-faint">· you own the delivered dataset</span>
        </Row>
        <Row k="Confidentiality" delay={0.08}>
          <span className="text-fg">Confidential</span> <span className="text-faint">· terms agreed before collection</span>
        </Row>
        <Row k="Access" delay={0.16}>
          <ul className="flex flex-col gap-2">
            {ROLES.map((r, i) => (
              <li key={r.who} className="flex items-center justify-between gap-3">
                <span>
                  <span className="text-fg">{r.who}</span> <span className="text-faint">· {roles[i] ? r.scope : "No access"}</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={roles[i]}
                  aria-label={`Access for ${r.who}`}
                  disabled={r.locked}
                  onClick={() => setRoles((v) => v.map((x, j) => (j === i ? !x : x)))}
                  className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors ${roles[i] ? "border-amber/60 bg-amber/30" : "border-white/15 bg-white/[.04]"} ${r.locked ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                >
                  <motion.span layout transition={{ duration: 0.25, ease: EASE }} className={`absolute top-0.5 h-3.5 w-3.5 rounded-full ${roles[i] ? "right-0.5 bg-amber" : "left-0.5 bg-white/40"}`} />
                </button>
              </li>
            ))}
          </ul>
        </Row>
        <Row k="Retention" delay={0.24}>
          <div>
            <div className="flex justify-between">
              <span className="text-fg">Agreed term</span>
              <span className="text-faint">then deleted</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[.06]">
              <motion.div initial={{ width: "0%" }} whileInView={{ width: "38%" }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }} className="bg-grad h-full rounded-full" />
            </div>
          </div>
        </Row>
        <Row k="Reuse" delay={0.32}>
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <motion.span key={asked} animate={asked ? { rotate: [0, -12, 10, -6, 0] } : {}} transition={{ duration: 0.5 }} className="inline-flex">
                <Lock />
              </motion.span>
              <span className="text-fg">Requires your authorization</span>
            </span>
            <button
              type="button"
              onClick={() => setAsked((n) => n + 1)}
              className="shrink-0 rounded border border-white/15 px-2.5 py-1.5 font-mono text-[10.5px] tracking-[0.06em] text-dim uppercase transition-colors hover:border-ember/60 hover:text-fg"
            >
              Try reuse
            </button>
          </div>
          <AnimatePresence>
            {asked > 0 && (
              <motion.p
                key={asked}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0 }}
                className="mt-2 font-mono text-[10.5px] text-ember"
              >
                ✕ Blocked · no customer authorization on record
              </motion.p>
            )}
          </AnimatePresence>
        </Row>
      </dl>
    </div>
  );
}

function Row({ k, children, delay }: { k: string; children: React.ReactNode; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay, ease: EASE }}
      className="grid grid-cols-[96px_1fr] gap-3 px-4 py-3.5 text-[13px] sm:grid-cols-[120px_1fr]"
    >
      <dt className="pt-0.5 font-mono text-[10.5px] tracking-[0.1em] text-faint uppercase">{k}</dt>
      <dd>{children}</dd>
    </motion.div>
  );
}

function Shield() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden>
      <path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6l-8-3Z" stroke="#f9a11b" strokeWidth={1.3} />
      <path d="m8.5 12 2.4 2.4 4.6-4.8" stroke="#ecebe6" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className="trust-tick motion-reduce:animate-none" />
    </svg>
  );
}

function Lock() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="#ee5524" strokeWidth={1.4} aria-hidden>
      <rect x="3" y="7" width="10" height="7" rx="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}
