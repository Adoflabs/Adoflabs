"use client";

/**
 * Four small animated diagrams for the data-problem section, one per problem. Each loops on
 * a shared clock (every element uses the same duration with its own keyframe times), so a
 * loop always resets cleanly. With play=false they render their finished state as a still.
 */
import { motion } from "motion/react";
import type { ReactNode } from "react";

const INK = "#181715";
const FAINT = "rgba(24,23,21,.16)";
const DIM = "rgba(24,23,21,.52)";
const SUN = "#b4690e";
const EMBER = "#d94814";
const CARD_BG = "#e6dfd2";
const MONO = { fontFamily: "var(--font-geist-mono), ui-monospace, monospace", letterSpacing: ".06em" } as const;

interface G {
  play: boolean;
}

/** Keyframed loop: values at times (0–1) over duration seconds, repeating. */
function loop(play: boolean, duration: number, times: number[], values: Record<string, (number | string)[]>, still: Record<string, number | string>) {
  if (!play) return { initial: false as const, animate: still };
  return {
    initial: false as const,
    animate: values,
    transition: { duration, times, repeat: Infinity, ease: "easeInOut" as const },
  };
}

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 400 220" className="mx-auto block h-auto max-h-[190px] w-full" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

function Txt({ x, y, children, fill = DIM, anchor = "start", size = 9.5 }: { x: number; y: number; children: ReactNode; fill?: string; anchor?: "start" | "middle" | "end"; size?: number }) {
  return (
    <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} style={MONO}>
      {children}
    </text>
  );
}

/* ---------- deterministic pseudo-random ---------- */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ======================= 01 · scarcity & coverage ======================= */
/* A coverage map: objects × environments. Thousands of demos still pile into a few
   clusters; whole regions of the space stay empty. */
const COLS = 12;
const ROWS = 6;
const CELL = 24;
const GX = 52;
const GY = 26;
const DOTS = (() => {
  const r = rng(11);
  const clusters = [
    { c: 2.4, r: 3.6, s: 1.3, n: 26 },
    { c: 6.2, r: 1.8, s: 1.0, n: 18 },
    { c: 9.0, r: 4.2, s: 0.8, n: 10 },
  ];
  const out: { x: number; y: number; cell: string; at: number }[] = [];
  clusters.forEach((cl) => {
    for (let i = 0; i < cl.n; i++) {
      const gx = Math.min(COLS - 0.2, Math.max(0.2, cl.c + (r() + r() + r() - 1.5) * cl.s));
      const gy = Math.min(ROWS - 0.2, Math.max(0.2, cl.r + (r() + r() + r() - 1.5) * cl.s * 0.8));
      out.push({ x: GX + gx * CELL, y: GY + gy * CELL, cell: `${Math.floor(gx)}-${Math.floor(gy)}`, at: 0 });
    }
  });
  // reveal order: interleave clusters so it looks like collection over time
  const order = out.map((_, i) => i).sort(() => r() - 0.5);
  order.forEach((idx, n) => (out[idx].at = 0.05 + (n / out.length) * 0.55));
  return out;
})();
const COVERED = (() => {
  const m = new Map<string, number>();
  DOTS.forEach((d) => m.set(d.cell, Math.min(m.get(d.cell) ?? 1, d.at)));
  return m;
})();
const GAPS = ["10-1", "4-5", "0-0", "11-5"];

export function CoverageGraphic({ play }: G) {
  const P = 9;
  const coverage = Math.round((COVERED.size / (COLS * ROWS)) * 100);
  return (
    <Frame label="A grid of objects by environments. Demonstrations pile up in a few clusters, leaving most of the grid uncovered.">
      {/* cells */}
      {Array.from({ length: COLS * ROWS }).map((_, i) => {
        const c = i % COLS;
        const r = Math.floor(i / COLS);
        const key = `${c}-${r}`;
        const at = COVERED.get(key);
        return (
          <g key={key}>
            <rect x={GX + c * CELL + 1} y={GY + r * CELL + 1} width={CELL - 2} height={CELL - 2} fill="none" stroke={FAINT} strokeWidth={0.6} />
            {at !== undefined && (
              <motion.rect
                x={GX + c * CELL + 1}
                y={GY + r * CELL + 1}
                width={CELL - 2}
                height={CELL - 2}
                fill={SUN}
                {...loop(play, P, [0, at, at + 0.04, 0.92, 0.98, 1], { opacity: [0, 0, 0.13, 0.13, 0, 0] }, { opacity: 0.13 })}
              />
            )}
          </g>
        );
      })}
      {/* gaps the demos never reach */}
      {GAPS.map((g) => {
        const [c, r] = g.split("-").map(Number);
        return (
          <motion.rect
            key={g}
            x={GX + c * CELL + 1}
            y={GY + r * CELL + 1}
            width={CELL - 2}
            height={CELL - 2}
            fill="none"
            stroke={EMBER}
            strokeWidth={1}
            strokeDasharray="3 2"
            {...loop(play, P, [0, 0.62, 0.68, 0.92, 0.98, 1], { opacity: [0, 0, 1, 1, 0, 0] }, { opacity: 1 })}
          />
        );
      })}
      {/* demonstrations */}
      {DOTS.map((d, i) => (
        <motion.circle key={i} cx={d.x} cy={d.y} r={2} fill={INK} {...loop(play, P, [0, d.at, d.at + 0.02, 0.92, 0.98, 1], { opacity: [0, 0, 1, 1, 0, 0] }, { opacity: 1 })} />
      ))}
      {/* axes */}
      <Txt x={GX} y={GY + ROWS * CELL + 16}>OBJECTS →</Txt>
      <Txt x={GX - 10} y={GY + ROWS * CELL} anchor="end">ENV ↑</Txt>
      <Txt x={GX + COLS * CELL} y={GY + ROWS * CELL + 16} anchor="end" fill={EMBER}>
        ▢ UNCOVERED
      </Txt>
      <Txt x={GX + COLS * CELL + 0} y={16} anchor="end">
        {DOTS.length * 50} DEMOS · {coverage}% COVERAGE
      </Txt>
    </Frame>
  );
}

/* ======================= 02 · data fidelity ======================= */
/* A demo that succeeds but takes a hesitant detour, with sensor dropouts along the way.
   The learned policy reproduces the detour. */
const A = [60, 118];
const B = [340, 118];
const DEMO = "M60 118 C 100 118, 120 64, 160 60 C 196 56, 206 108, 186 118 C 168 126, 170 80, 214 72 C 258 64, 300 118, 340 118";
const LEARNED = "M60 124 C 100 124, 120 70, 160 66 C 196 62, 206 114, 186 124 C 168 132, 170 86, 214 78 C 258 70, 300 124, 340 124";
const DROPS = [0.3, 0.52, 0.71];

export function FidelityGraphic({ play }: G) {
  const P = 9;
  return (
    <Frame label="A successful demonstration takes a hesitant detour with sensor dropouts, and the learned policy copies the detour.">
      {/* the efficient path the demo should have taken */}
      <path d="M60 118 C 140 136, 260 136, 340 118" fill="none" stroke={DIM} strokeWidth={1} strokeDasharray="3 4" />
      {/* demo */}
      <motion.path d={DEMO} fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" {...loop(play, P, [0, 0.05, 0.42, 0.92, 0.98, 1], { pathLength: [0, 0, 1, 1, 1, 0], opacity: [1, 1, 1, 1, 0, 0] }, { pathLength: 1, opacity: 1 })} />
      {/* learned policy, reproducing the detour */}
      <motion.path d={LEARNED} fill="none" stroke={EMBER} strokeWidth={1.4} strokeDasharray="5 3" strokeLinecap="round" {...loop(play, P, [0, 0.48, 0.85, 0.92, 0.98, 1], { pathLength: [0, 0, 1, 1, 1, 0], opacity: [1, 1, 1, 1, 0, 0] }, { pathLength: 1, opacity: 1 })} />
      <circle cx={A[0]} cy={A[1]} r={4} fill={INK} />
      <circle cx={B[0]} cy={B[1]} r={5} fill="none" stroke={SUN} strokeWidth={1.4} />
      <circle cx={B[0]} cy={B[1]} r={2} fill={SUN} />
      <Txt x={A[0]} y={A[1] + 20} anchor="middle">START</Txt>
      <Txt x={B[0]} y={B[1] + 20} anchor="middle" fill={SUN}>
        ✓ SUCCESS
      </Txt>
      {/* sensor timeline with dropouts */}
      <line x1={60} x2={340} y1={178} y2={178} stroke={FAINT} />
      {Array.from({ length: 29 }).map((_, i) => {
        const k = i / 28;
        const drop = DROPS.some((d) => Math.abs(d - k) < 0.03);
        return (
          <motion.rect
            key={i}
            x={60 + k * 280 - 2}
            y={172}
            width={4}
            height={12}
            rx={1}
            fill={drop ? EMBER : DIM}
            {...loop(play, P, [0, 0.05 + k * 0.37, 0.06 + k * 0.37, 0.92, 0.98, 1], { opacity: [0, 0, drop ? 1 : 0.7, drop ? 1 : 0.7, 0, 0] }, { opacity: drop ? 1 : 0.7 })}
          />
        );
      })}
      <Txt x={60} y={164}>SENSOR FRAMES</Txt>
      <Txt x={340} y={164} anchor="end" fill={EMBER}>
        ▮ DROPOUT
      </Txt>
      {/* legend */}
      <line x1={60} x2={76} y1={206} y2={206} stroke={INK} strokeWidth={1.6} />
      <Txt x={82} y={209}>DEMO</Txt>
      <line x1={134} x2={150} y1={206} y2={206} stroke={DIM} strokeDasharray="3 4" />
      <Txt x={156} y={209}>EFFICIENT</Txt>
      <line x1={236} x2={252} y1={206} y2={206} stroke={EMBER} strokeWidth={1.4} strokeDasharray="5 3" />
      <Txt x={258} y={209} fill={EMBER}>LEARNED</Txt>
      <motion.g {...loop(play, P, [0, 0.82, 0.86, 0.92, 0.98, 1], { opacity: [0, 0, 1, 1, 0, 0] }, { opacity: 1 })}>
        <Txt x={186} y={18} anchor="middle" fill={EMBER}>
          LEARNED POLICY COPIES THE DETOUR
        </Txt>
        <line x1={186} x2={186} y1={24} y2={52} stroke={EMBER} strokeWidth={0.8} strokeDasharray="2 2" />
      </motion.g>
    </Frame>
  );
}

/* ======================= 03 · embodiment gap ======================= */
/* A human hand (five fingers, many joints) mapped onto a two-finger gripper: two
   correspondences hold, the rest have nowhere to go. */
const HUMAN_TIPS: { x: number; y: number; ok: boolean; name: string }[] = [
  { x: 86, y: 128, ok: true, name: "thumb" },
  { x: 104, y: 50, ok: true, name: "index" },
  { x: 124, y: 42, ok: false, name: "middle" },
  { x: 142, y: 50, ok: false, name: "ring" },
  { x: 158, y: 66, ok: false, name: "little" },
];

function finger(base: [number, number], tip: { x: number; y: number }) {
  const mid1: [number, number] = [base[0] + (tip.x - base[0]) * 0.4, base[1] + (tip.y - base[1]) * 0.4];
  const mid2: [number, number] = [base[0] + (tip.x - base[0]) * 0.72, base[1] + (tip.y - base[1]) * 0.72];
  return { path: `M${base[0]} ${base[1]} L${mid1[0]} ${mid1[1]} L${mid2[0]} ${mid2[1]} L${tip.x} ${tip.y}`, joints: [mid1, mid2, [tip.x, tip.y] as [number, number]] };
}

export function EmbodimentGraphic({ play }: G) {
  const P = 8;
  const bases: [number, number][] = [
    [104, 150],
    [108, 104],
    [124, 100],
    [140, 104],
    [152, 112],
  ];
  const ROBOT = [
    { x: 300, y: 92 },
    { x: 300, y: 146 },
  ];
  return (
    <Frame label="A five-fingered human hand mapped to a two-finger robot gripper. Two fingers map; three have no counterpart.">
      {/* human hand */}
      <path d="M100 104 L156 110 L150 168 L108 172 Z" fill="rgba(24,23,21,.04)" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M112 172 L115 196 M146 168 L144 196" stroke={DIM} strokeWidth={1} />
      {HUMAN_TIPS.map((t, i) => {
        const f = finger(bases[i], t);
        return (
          <g key={t.name}>
            <path d={f.path} fill="none" stroke={INK} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
            {f.joints.map((j, k) => (
              <circle key={k} cx={j[0]} cy={j[1]} r={2.1} fill={CARD_BG} stroke={INK} strokeWidth={0.9} />
            ))}
          </g>
        );
      })}
      <Txt x={128} y={24} anchor="middle">HUMAN HAND · ~27 DOF</Txt>

      {/* robot gripper */}
      <rect x={334} y={100} width={36} height={38} rx={3} fill="rgba(24,23,21,.04)" stroke={INK} strokeWidth={1.2} />
      <rect x={370} y={112} width={20} height={14} fill="none" stroke={DIM} />
      <path d="M334 106 L300 98 L296 88 M334 132 L300 140 L296 150" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      {ROBOT.map((r, i) => (
        <circle key={i} cx={r.x} cy={r.y} r={3} fill={SUN} />
      ))}
      <Txt x={350} y={24} anchor="middle">GRIPPER · 1 DOF</Txt>

      {/* correspondences */}
      {HUMAN_TIPS.map((t, i) => {
        const start = i * 0.12 + 0.08;
        const target = t.ok ? ROBOT[t.name === "thumb" ? 1 : 0] : { x: 240, y: 70 + (i - 2) * 26 };
        const d = `M${t.x} ${t.y} C ${t.x + 60} ${t.y}, ${target.x - 60} ${target.y}, ${target.x} ${target.y}`;
        return (
          <g key={t.name}>
            <motion.path
              d={d}
              fill="none"
              stroke={t.ok ? SUN : EMBER}
              strokeWidth={1}
              strokeDasharray={t.ok ? undefined : "3 3"}
              {...loop(play, P, [0, start, start + 0.12, 0.9, 0.97, 1], { pathLength: [0, 0, 1, 1, 1, 0], opacity: [1, 1, 1, 1, 0, 0] }, { pathLength: 1, opacity: 1 })}
            />
            {!t.ok && (
              <motion.text
                x={target.x + 6}
                y={target.y + 4}
                fill={EMBER}
                fontSize={11}
                style={MONO}
                {...loop(play, P, [0, start + 0.12, start + 0.15, 0.9, 0.97, 1], { opacity: [0, 0, 1, 1, 0, 0] }, { opacity: 1 })}
              >
                ✕ {t.name}
              </motion.text>
            )}
          </g>
        );
      })}
      <motion.g {...loop(play, P, [0, 0.7, 0.75, 0.9, 0.97, 1], { opacity: [0, 0, 1, 1, 0, 0] }, { opacity: 1 })}>
        <Txt x={392} y={204} anchor="end" fill={EMBER}>
          3 OF 5 FINGERS HAVE NO COUNTERPART
        </Txt>
      </motion.g>
    </Frame>
  );
}

/* ======================= 04 · consequences & recovery ======================= */
/* The demonstrated path is one line through a space of outcomes. The failures branching
   off it, and the way back from them, never appear in the demos. */
const PATH = "M40 160 C 110 160, 140 110, 200 110 C 260 110, 290 70, 360 70";
const BRANCHES = [
  { d: "M110 150 C 130 170, 150 190, 176 196", end: [176, 196], label: "SLIP", at: 0.36, left: false },
  { d: "M200 110 C 220 140, 236 160, 258 172", end: [258, 172], label: "COLLISION", at: 0.48, left: false },
  { d: "M286 88 C 280 60, 270 44, 252 34", end: [252, 34], label: "MISSED GRASP", at: 0.6, left: true },
];
const RECOVERY = "M258 172 C 300 168, 320 120, 308 92";

export function RecoveryGraphic({ play }: G) {
  const P = 9;
  return (
    <Frame label="A single demonstrated path from start to goal, with failure branches and a recovery path that demonstrations never show.">
      <motion.path d={PATH} fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" {...loop(play, P, [0, 0.04, 0.3, 0.92, 0.98, 1], { pathLength: [0, 0, 1, 1, 1, 0], opacity: [1, 1, 1, 1, 0, 0] }, { pathLength: 1, opacity: 1 })} />
      <circle cx={40} cy={160} r={4} fill={INK} />
      <circle cx={360} cy={70} r={5} fill="none" stroke={SUN} strokeWidth={1.4} />
      <circle cx={360} cy={70} r={2} fill={SUN} />
      <Txt x={40} y={182} anchor="middle">START</Txt>
      <Txt x={372} y={52} anchor="end" fill={SUN}>
        DEMONSTRATED ✓
      </Txt>
      {BRANCHES.map((b) => (
        <g key={b.label}>
          <motion.path d={b.d} fill="none" stroke={EMBER} strokeWidth={1.1} strokeDasharray="4 3" {...loop(play, P, [0, b.at, b.at + 0.08, 0.92, 0.98, 1], { pathLength: [0, 0, 1, 1, 1, 0], opacity: [1, 1, 1, 1, 0, 0] }, { pathLength: 1, opacity: 1 })} />
          <motion.g {...loop(play, P, [0, b.at + 0.08, b.at + 0.11, 0.92, 0.98, 1], { opacity: [0, 0, 1, 1, 0, 0] }, { opacity: 1 })}>
            <circle cx={b.end[0]} cy={b.end[1]} r={4} fill={CARD_BG} stroke={EMBER} strokeWidth={1.2} />
            <Txt x={b.end[0] + (b.left ? -8 : 8)} y={b.end[1] + 3.5} fill={EMBER} anchor={b.left ? "end" : "start"}>
              ✕ {b.label}
            </Txt>
          </motion.g>
        </g>
      ))}
      <motion.path d={RECOVERY} fill="none" stroke={SUN} strokeWidth={1.1} strokeDasharray="2 3" {...loop(play, P, [0, 0.74, 0.84, 0.92, 0.98, 1], { pathLength: [0, 0, 1, 1, 1, 0], opacity: [1, 1, 1, 1, 0, 0] }, { pathLength: 1, opacity: 1 })} />
      <motion.g {...loop(play, P, [0, 0.82, 0.86, 0.92, 0.98, 1], { opacity: [0, 0, 1, 1, 0, 0] }, { opacity: 1 })}>
        <Txt x={322} y={140} fill={SUN}>
          RECOVERY?
        </Txt>
        <Txt x={40} y={204}>
          NOT IN THE DEMOS:
        </Txt>
        <Txt x={40} y={217} fill={EMBER}>
          FAILURES · ALTERNATIVES · RECOVERY
        </Txt>
      </motion.g>
    </Frame>
  );
}
