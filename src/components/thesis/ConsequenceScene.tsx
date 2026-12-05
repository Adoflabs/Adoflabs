"use client";

/**
 * The thesis figure: the hero's manipulator working a pick-and-place cell, showing what a
 * physical world model does. Before each action it predicts two outcomes (the one it will
 * cause, and the alternative it avoids), then acts, then checks what actually happened
 * against the prediction. The arm is posed with two-link inverse kinematics every frame,
 * so it moves like a real jointed arm rather than a canned animation.
 *
 * Rendering: the drawing is static SVG; each frame only transform/opacity attributes are
 * written through refs, so React doesn't re-render at 60 fps.
 */
import { useInView, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  Base,
  ELBOW,
  Elbow,
  FORE_U,
  Forearm,
  GripperFinger,
  GripperPalm,
  SHOULDER,
  UpperArm,
  WRIST,
  Wrist,
} from "../robot/manipulator";
import {
  ACCENT,
  CREAM,
  CREAM_SIDE,
  DARK_INK,
  FACE,
  FACE_LIGHT,
  INK,
  INK_FAINT,
  INK_SOFT,
  type P,
  SIDE,
  SketchDefs,
  Seam,
  Solid,
  perp,
  roundRect,
} from "../robot/sketch";

/* ---------- geometry ---------- */
const DEG = 180 / Math.PI;
const L1 = Math.hypot(ELBOW[0] - SHOULDER[0], ELBOW[1] - SHOULDER[1]);
const L2 = Math.hypot(WRIST[0] - ELBOW[0], WRIST[1] - ELBOW[1]);
const T1_0 = Math.atan2(ELBOW[1] - SHOULDER[1], ELBOW[0] - SHOULDER[0]);
const T2_0 = Math.atan2(WRIST[1] - ELBOW[1], WRIST[0] - ELBOW[0]);
const G_0 = Math.atan2(FORE_U[1], FORE_U[0]);
const N = perp(FORE_U); // finger travel direction in the gripper's own frame
const GRASP = 115; // wrist → centre of the finger pads
const DOWN = Math.PI / 2;

/** Elbow-up two-link IK: joint angles that put the wrist at t. */
function solve(t: P) {
  const dx = t[0] - SHOULDER[0];
  const dy = t[1] - SHOULDER[1];
  const d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 1, Math.hypot(dx, dy)));
  const phi = Math.atan2(dy, dx);
  const a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const pick = [phi + a, phi - a]
    .map((t1) => ({ t1, e: [SHOULDER[0] + L1 * Math.cos(t1), SHOULDER[1] + L1 * Math.sin(t1)] as P }))
    .sort((p, q) => p.e[1] - q.e[1])[0];
  const w: P = [SHOULDER[0] + dx * (d / Math.hypot(dx, dy)), SHOULDER[1] + dy * (d / Math.hypot(dx, dy))];
  return { t1: pick.t1, t2: Math.atan2(w[1] - pick.e[1], w[0] - pick.e[0]) };
}

/* ---------- the cell ---------- */
const TABLE = { x0: 190, x1: 372, top: 500 };
const TRAY = { x0: 52, x1: 178, rim: 568, floor: 580 };
const FLOOR = 584;
const HIGH = 300; // wrist height for transfers
const HOME: P = [300, 290];

export interface Obj {
  key: string;
  w: number;
  h: number;
  x: number; // start, on the table
  slot: number; // x in the tray
  grip: number; // grasp height above the object's base
  action: string;
  then: string;
  p: number;
  /** The outcome the model predicts for the action it avoids, and where its label sits. */
  alt: { text: [string, string]; p: number; x: number; y: number; r: number; tag: P };
  observed: string;
}

const OBJS: Obj[] = [
  {
    key: "cube",
    w: 44,
    h: 44,
    x: 214,
    slot: 84,
    grip: 22,
    action: "grasp centred, lift slowly",
    then: "seated in tray",
    p: 0.94,
    alt: { text: ["grasp off-centre", "slips, falls"], p: 0.31, x: 226, y: FLOOR, r: 22, tag: [262, 540] },
    observed: "seated",
  },
  {
    key: "bottle",
    w: 26,
    h: 70,
    x: 272,
    slot: 121,
    grip: 24,
    action: "grasp low, transfer slowly",
    then: "stays upright",
    p: 0.91,
    alt: { text: ["fast swing", "drops it"], p: 0.42, x: 190, y: FLOOR, r: 90, tag: [282, 548] },
    observed: "upright",
  },
  {
    key: "can",
    w: 34,
    h: 40,
    x: 334,
    slot: 156,
    grip: 20,
    action: "release low over the tray",
    then: "settles in place",
    p: 0.96,
    alt: { text: ["release high", "bounces out"], p: 0.27, x: 26, y: FLOOR, r: 0, tag: [4, 516] },
    observed: "settled",
  },
];

/* ---------- timeline ---------- */
const STEP = 7.2; // seconds per object
const RESET = 1.6;
const LOOP = OBJS.length * STEP + RESET;
const K = {
  predict: [0.2, 2.4],
  approach: [2.4, 3.3],
  descend: [3.3, 3.8],
  close: [3.8, 4.1],
  lift: [4.1, 4.5],
  transfer: [4.5, 5.6],
  lower: [5.6, 6.0],
  open: [6.0, 6.2],
  drop: [6.05, 6.35],
  retreat: [6.2, 6.9],
} as const;

export type Phase = "predict" | "act" | "observe" | "update";

export interface Readout {
  phase: Phase;
  index: number;
  obj: Obj;
  episodes: number;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function ease(v: number): number {
  return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
}

function span(t: number, [a, b]: readonly [number, number]): number {
  return clamp01((t - a) / (b - a));
}

function mix(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}

function mixP(a: P, b: P, k: number): P {
  return [mix(a[0], b[0], k), mix(a[1], b[1], k)];
}

function restY(o: Obj): number {
  return TABLE.top - o.grip; // grasp point while on the table
}

function releaseY(o: Obj): number {
  return TRAY.rim - 12 - o.grip; // grasp point at release (base just above the rim)
}

function above(x: number): P {
  return [x, HIGH];
}

/** Everything about the scene at time t (seconds into the loop). */
function frame(t: number) {
  const i = Math.min(OBJS.length - 1, Math.floor(t / STEP));
  const inReset = t >= OBJS.length * STEP;
  const lt = inReset ? STEP : t - i * STEP;
  const o = OBJS[i];
  const prev = i > 0 ? OBJS[i - 1] : null;

  // wrist path for object i
  const start: P = prev ? above(prev.slot) : HOME;
  let wrist: P;
  let open = 1;
  if (inReset) {
    wrist = mixP(above(OBJS[OBJS.length - 1].slot), HOME, ease(clamp01((t - OBJS.length * STEP) / RESET)));
  } else if (lt < K.approach[0]) {
    wrist = start;
  } else if (lt < K.descend[0]) {
    wrist = mixP(start, above(o.x), ease(span(lt, K.approach)));
  } else if (lt < K.close[0]) {
    wrist = mixP(above(o.x), [o.x, restY(o) - GRASP], ease(span(lt, K.descend)));
  } else if (lt < K.lift[0]) {
    wrist = [o.x, restY(o) - GRASP];
    open = 1 - ease(span(lt, K.close));
  } else if (lt < K.transfer[0]) {
    wrist = mixP([o.x, restY(o) - GRASP], above(o.x), ease(span(lt, K.lift)));
    open = 0;
  } else if (lt < K.lower[0]) {
    const k = ease(span(lt, K.transfer));
    wrist = [mix(o.x, o.slot, k), HIGH - Math.sin(k * Math.PI) * 18];
    open = 0;
  } else if (lt < K.open[0]) {
    wrist = mixP(above(o.slot), [o.slot, releaseY(o) - GRASP], ease(span(lt, K.lower)));
    open = 0;
  } else if (lt < K.retreat[0]) {
    wrist = [o.slot, releaseY(o) - GRASP];
    open = ease(span(lt, K.open));
  } else {
    wrist = mixP([o.slot, releaseY(o) - GRASP], above(o.slot), ease(span(lt, K.retreat)));
  }

  // objects
  const objs = OBJS.map((ob, j) => {
    let x = ob.x;
    let base = TABLE.top;
    let opacity = 1;
    const done = j < i || (j === i && lt >= K.drop[1]);
    const held = j === i && !inReset && lt >= K.lift[0] && lt < K.open[0] + 0.05;
    if (inReset) {
      const r = clamp01((t - OBJS.length * STEP) / RESET);
      // fade out of the tray, fade back onto the table
      if (r < 0.5) {
        x = ob.slot;
        base = TRAY.floor;
        opacity = 1 - r * 2;
      } else {
        opacity = (r - 0.5) * 2;
      }
    } else if (held) {
      x = wrist[0];
      base = wrist[1] + GRASP + ob.grip;
    } else if (j === i && lt >= K.open[0] + 0.05 && lt < K.drop[1]) {
      // released: falls into the tray
      const k = span(lt, K.drop);
      x = ob.slot;
      base = mix(TRAY.rim - 12, TRAY.floor, k * k);
    } else if (done) {
      x = ob.slot;
      base = TRAY.floor;
      // small settle bounce right after landing
      if (j === i) base -= Math.max(0, Math.sin(span(lt, [K.drop[1], K.drop[1] + 0.25]) * Math.PI)) * 3;
    }
    return { x, base, opacity };
  });

  // prediction overlay for object i
  const p = span(lt, K.predict);
  const pred = inReset
    ? { branch: 0, ghosts: 0, alt: 0, chosen: 0, check: 0, observed: false }
    : {
        branch: clamp01(p / 0.45),
        ghosts: clamp01((p - 0.35) / 0.3),
        alt: lt < K.predict[1] ? clamp01((p - 0.35) / 0.3) * (p > 0.85 ? mix(1, 0.35, (p - 0.85) / 0.15) : 1) : lt < K.descend[1] ? 0.35 * (1 - span(lt, [K.predict[1], K.descend[1]])) : 0,
        chosen: lt < K.drop[1] ? clamp01((p - 0.35) / 0.3) : 1 - span(lt, [STEP - 0.6, STEP - 0.1]),
        check: span(lt, [K.drop[1], K.drop[1] + 0.3]) * (1 - span(lt, [STEP - 0.6, STEP - 0.1])),
        observed: lt >= K.drop[1],
      };

  const phase: Phase = inReset
    ? "update"
    : lt < K.predict[1]
      ? "predict"
      : lt < K.drop[1]
        ? "act"
        : lt < STEP - 0.7
          ? "observe"
          : "update";

  return { i, wrist, open, objs, pred, phase };
}

/** Joint rotations (degrees, nested) for a wrist position with the gripper pointing down. */
function pose(w: P) {
  const { t1, t2 } = solve(w);
  const d1 = (t1 - T1_0) * DEG;
  const d2 = (t2 - T2_0) * DEG - d1;
  const d3 = (DOWN - G_0) * DEG - (t2 - T2_0) * DEG;
  return { d1, d2, d3 };
}

/* ---------- objects ---------- */
function ObjectShape({ o }: { o: Obj }) {
  const { w, h } = o;
  const d: P = [10, -7];
  if (o.key === "cube") {
    return (
      <Solid p={roundRect(-w / 2, -h, w, h, 3)} d={d} face={CREAM} side={CREAM_SIDE} hatch="hatchDark" ink={DARK_INK} light="creamLight" texture="pencil">
        <Seam p={[[-w / 2 + 6, -h + 6], [w / 2 - 6, -h + 6]]} color="rgba(23,24,27,.4)" />
        <text x={0} y={-h / 2 + 5} textAnchor="middle" className="font-mono" fontSize={13} fill={DARK_INK}>
          A
        </text>
      </Solid>
    );
  }
  if (o.key === "bottle") {
    return (
      <g>
        <Solid p={roundRect(-w / 2, -h + 14, w, h - 14, 6)} d={d} face={FACE_LIGHT}>
          <Seam p={[[-w / 2 + 3, -h * 0.45], [w / 2 - 3, -h * 0.45]]} />
          <rect x={-w / 2 + 3} y={-h * 0.42} width={w - 6} height={16} rx={2} fill={SIDE} stroke={INK_SOFT} strokeWidth={0.7} />
          <text x={0} y={-h * 0.42 + 12} textAnchor="middle" className="font-mono" fontSize={10} fill={INK}>
            B
          </text>
        </Solid>
        <Solid p={roundRect(-6, -h, 12, 16, 2)} d={[6, -4]} face={ACCENT} side="#7a2a10" hatch="hatchDense" />
      </g>
    );
  }
  return (
    <Solid p={roundRect(-w / 2, -h, w, h, 4)} d={d} face={ACCENT} side="#7a2a10" hatch="hatchDense" w={1.2}>
      <Seam p={[[-w / 2, -h + 7], [w / 2, -h + 7]]} color="rgba(3,3,4,.6)" />
      <Seam p={[[-w / 2, -7], [w / 2, -7]]} color="rgba(3,3,4,.6)" />
      <text x={0} y={-h / 2 + 4} textAnchor="middle" className="font-mono" fontSize={11} fill={DARK_INK}>
        C
      </text>
    </Solid>
  );
}

/** Dashed outline of an object at a predicted resting place. */
function Ghost({ o, x, y, r, color }: { o: Obj; x: number; y: number; r: number; color: string }) {
  // rotate about the bottom corner it falls toward, so a toppled object lies on the surface
  const pivot = r > 0 ? o.w / 2 : r < 0 ? -o.w / 2 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r} ${pivot} 0)`}>
      <rect x={-o.w / 2} y={-o.h} width={o.w} height={o.h} rx={3} fill={color} fillOpacity={0.07} stroke={color} strokeWidth={1.1} strokeDasharray="4 3" />
    </g>
  );
}

/* ---------- component ---------- */
export function ConsequenceScene({ onReadout, className }: { onReadout?: (r: Readout) => void; className?: string }) {
  const root = useRef<SVGSVGElement>(null);
  const inView = useInView(root, { margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const last = useRef<string>("");
  const episodes = useRef(1283);
  const clock = useRef(0);
  const report = useRef(onReadout);
  useEffect(() => {
    report.current = onReadout;
  }, [onReadout]);

  useEffect(() => {
    const svg = root.current;
    if (!svg) return;
    // elements that move, looked up once by their data-k attribute
    const r: Record<string, Element | null> = {};
    svg.querySelectorAll("[data-k]").forEach((el) => {
      r[el.getAttribute("data-k")!] = el;
    });
    const apply = (t: number) => {
      const f = frame(t);
      const { d1, d2, d3 } = pose(f.wrist);
      r.upper?.setAttribute("transform", `rotate(${d1.toFixed(2)} ${SHOULDER[0]} ${SHOULDER[1]})`);
      r.fore?.setAttribute("transform", `rotate(${d2.toFixed(2)} ${ELBOW[0]} ${ELBOW[1]})`);
      r.wrist?.setAttribute("transform", `rotate(${d3.toFixed(2)} ${WRIST[0]} ${WRIST[1]})`);
      // fingers: closed onto the object's width, open 12 units wider
      const o = OBJS[f.i];
      const shift = o.w / 2 + 6 - 19 + f.open * 12;
      r.fingerA?.setAttribute("transform", `translate(${(-N[0] * shift).toFixed(2)} ${(-N[1] * shift).toFixed(2)})`);
      r.fingerB?.setAttribute("transform", `translate(${(N[0] * shift).toFixed(2)} ${(N[1] * shift).toFixed(2)})`);
      f.objs.forEach((s, j) => {
        const g = r[`obj${j}`];
        g?.setAttribute("transform", `translate(${s.x.toFixed(1)} ${s.base.toFixed(1)})`);
        g?.setAttribute("opacity", s.opacity.toFixed(2));
      });
      OBJS.forEach((_, j) => {
        const on = j === f.i;
        const pathC = r[`pathC${j}`];
        const pathA = r[`pathA${j}`];
        pathC?.setAttribute("stroke-dashoffset", String(1 - (on ? f.pred.branch : 0)));
        pathC?.setAttribute("opacity", (on ? Math.max(f.pred.chosen, 0) * 0.9 : 0).toFixed(2));
        pathA?.setAttribute("opacity", (on ? f.pred.alt : 0).toFixed(2));
        r[`ghostC${j}`]?.setAttribute("opacity", (on ? f.pred.ghosts * (1 - f.pred.check * 0.6) * f.pred.chosen : 0).toFixed(2));
        r[`tagC${j}`]?.setAttribute("opacity", (on && !f.pred.observed ? f.pred.ghosts * f.pred.chosen : 0).toFixed(2));
        r[`ghostA${j}`]?.setAttribute("opacity", (on ? f.pred.alt : 0).toFixed(2));
        r[`tagA${j}`]?.setAttribute("opacity", (on ? f.pred.alt : 0).toFixed(2));
        r[`check${j}`]?.setAttribute("opacity", (on ? f.pred.check : 0).toFixed(2));
      });
      const key = `${f.phase}:${f.i}`;
      if (key !== last.current) {
        if (f.phase === "update" && !last.current.startsWith("update")) episodes.current += 1;
        last.current = key;
        setActive(f.i);
        report.current?.({ phase: f.phase, index: f.i, obj: OBJS[f.i], episodes: episodes.current });
      }
    };

    if (reduce) {
      // a still that shows the idea: object B mid-prediction, both outcomes drawn
      apply(STEP + K.predict[1] - 0.3);
      return;
    }
    if (!inView) return;
    let raf = 0;
    let prev = -1;
    const tick = (now: number) => {
      const dt = prev < 0 ? 0 : Math.min(0.05, Math.max(0, (now - prev) / 1000));
      clock.current = (clock.current + dt) % LOOP;
      prev = now;
      apply(clock.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce]);

  const trajectory = (from: P, to: P, lift = 150) =>
    `M${from[0]} ${from[1]} C ${from[0]} ${from[1] - lift}, ${to[0]} ${to[1] - lift}, ${to[0]} ${to[1]}`;

  return (
    <svg
      ref={root}
      viewBox="-10 150 740 470"
      className={className}
      role="img"
      aria-label="A robot arm picks three objects and places them in a tray. Before each move it predicts two outcomes, the one its action will cause and an alternative it avoids, then acts and checks the result against its prediction."
    >
      <SketchDefs />

      {/* floor */}
      <line x1={-10} x2={730} y1={FLOOR} y2={FLOOR} stroke={INK_FAINT} strokeWidth={0.9} />
      {Array.from({ length: 16 }).map((_, i) => (
        <line key={i} x1={10 + i * 46} x2={2 + i * 46} y1={FLOOR + 1} y2={FLOOR + 8} stroke={INK_FAINT} strokeWidth={0.6} />
      ))}

      {/* table */}
      <Solid p={roundRect(TABLE.x0, TABLE.top, TABLE.x1 - TABLE.x0, 10, 2)} d={[10, -7]} face={FACE_LIGHT} />
      {[TABLE.x0 + 8, TABLE.x1 - 14].map((x) => (
        <Solid key={x} p={roundRect(x, TABLE.top + 10, 6, FLOOR - TABLE.top - 10, 1)} d={[6, -4]} face={FACE} />
      ))}


      {/* prediction branches and ghosts, per object */}
      {OBJS.map((o, j) => {
        const from: P = [o.x, TABLE.top - o.h / 2];
        const toC: P = [o.slot, TRAY.floor - o.h / 2];
        const toA: P = [o.alt.x, o.alt.y - Math.min(o.w, o.h) / 2];
        return (
          <g key={o.key}>
            <path data-k={`pathA${j}`} d={trajectory(from, toA, o.key === "cube" ? 40 : 150)} pathLength={1} strokeDasharray="0.012 0.012" fill="none" stroke={ACCENT} strokeWidth={1.2} opacity={0} />
            <path data-k={`pathC${j}`} d={trajectory(from, toC)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} fill="none" stroke="#ffd43b" strokeWidth={1.3} opacity={0} />
            <g data-k={`ghostA${j}`} opacity={0}>
              <Ghost o={o} x={o.alt.x} y={o.alt.y} r={o.alt.r} color={ACCENT} />
            </g>
            <g data-k={`ghostC${j}`} opacity={0}>
              <Ghost o={o} x={o.slot} y={TRAY.floor} r={0} color="#ffd43b" />
            </g>
          </g>
        );
      })}

      {/* objects */}
      {OBJS.map((o, j) => (
        <g key={o.key} data-k={`obj${j}`} transform={`translate(${o.x} ${TABLE.top})`}>
          <ObjectShape o={o} />
        </g>
      ))}

      {/* tray: front lip, in front of the objects */}
      <Solid p={roundRect(TRAY.x0, TRAY.rim, TRAY.x1 - TRAY.x0, FLOOR - TRAY.rim, 2)} d={[10, -7]} face={FACE_LIGHT}>
        <Seam p={[[TRAY.x0 + 6, TRAY.rim + 6], [TRAY.x1 - 6, TRAY.rim + 6]]} color={INK_FAINT} />
      </Solid>

      {/* the arm (hero manipulator), posed by IK each frame */}
      <Base />
      <g data-k="upper">
        <UpperArm />
        <g data-k="fore">
          <Forearm />
          <g data-k="wrist">
            <Wrist />
            <g data-k="fingerA">
              <GripperFinger side={-1} />
            </g>
            <GripperPalm />
            <g data-k="fingerB">
              <GripperFinger side={1} />
            </g>
          </g>
        </g>
        <Elbow />
      </g>

      {/* outcome labels, on top of everything (phones read them from the caption instead) */}
      {OBJS.map((o, j) => (
        <g key={o.key} className="max-sm:hidden">
          <g data-k={`tagA${j}`} opacity={0}>
            <Tag x={o.alt.tag[0]} y={o.alt.tag[1]} color={ACCENT} anchor="start" second={`→ ${o.alt.text[1]} · p ${o.alt.p.toFixed(2)}`}>
              {`✕ ${o.alt.text[0]}`}
            </Tag>
          </g>
            <g data-k={`tagC${j}`} opacity={0}>
              <Tag x={TRAY.x0 - 4} y={TRAY.rim - 104} color="#ffd43b" anchor="start">
                {`✓ ${o.then} · p ${o.p.toFixed(2)}`}
              </Tag>
            </g>
            <g data-k={`check${j}`} opacity={0}>
              <Tag x={TRAY.x0 - 4} y={TRAY.rim - 104} color={INK} anchor="start">
                {`✓ observed: ${o.observed} = predicted`}
              </Tag>
            </g>
        </g>
      ))}

      {/* labels for the cell */}
      <text x={(TRAY.x0 + TRAY.x1) / 2} y={FLOOR + 22} textAnchor="middle" className="font-mono" fontSize={10.5} letterSpacing=".12em" fill={INK_FAINT}>
        PLACE
      </text>
      <text x={(TABLE.x0 + TABLE.x1) / 2} y={FLOOR + 22} textAnchor="middle" className="font-mono" fontSize={10.5} letterSpacing=".12em" fill={INK_FAINT}>
        PICK · {active + 1}/3
      </text>
    </svg>
  );
}

function Tag({
  x,
  y,
  color,
  anchor,
  second,
  children,
}: {
  x: number;
  y: number;
  color: string;
  anchor: "start" | "middle" | "end";
  second?: string;
  children: ReactNode;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} className="font-mono" fontSize={11.5} letterSpacing=".02em" fill={color} stroke="#07080a" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke">
      {children}
      {second && (
        <tspan x={x} dy={15}>
          {second}
        </tspan>
      )}
    </text>
  );
}

export { OBJS };
