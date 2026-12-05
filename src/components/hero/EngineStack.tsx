"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { createContext, useContext, type ReactNode } from "react";
import { box, iso, line, pt, COS30, SIN30 } from "@/lib/iso";
import { LAYERS, TIMELINE, plateStart } from "./layers";

/* ---------- geometry ---------- */
const W = 200; // plate width (world units)
const T = 10; // plate thickness
const GAP = 118; // vertical distance between plates once stacked
const SPREAD = 16; // extra distance added when the stack opens at the end

/* ---------- palette ---------- */
const TOP = "rgba(20,22,27,.8)"; // slightly translucent, like glass
const LEFT = "#0a0b0e";
const RIGHT = "#1a1c22";
const EDGE = "rgba(255,255,255,.16)";
const INK = "rgba(236,235,230,.82)";
const SOFT = "rgba(236,235,230,.42)";
const FAINT = "rgba(236,235,230,.18)";
const AMBER = "#F9A11B";
const EMBER = "#EE5524";
const SUN = "#FFD43B";

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

interface Props {
  progress: MotionValue<number>;
  className?: string;
  compact?: boolean;
}
const CompactCtx = createContext(false);

export function EngineStack({ progress, className, compact = false }: Props) {
  const spread = useTransform(progress, (p) =>
    easeOut(clamp01((p - TIMELINE.explode[0]) / (TIMELINE.explode[1] - TIMELINE.explode[0]))),
  );
  const topY = useTransform(spread, (s) => -(LAYERS.length - 1) * (GAP + SPREAD * s));
  const beamLen = useTransform(spread, (s) => s);
  const beamOpacity = useTransform(spread, [0, 0.15, 1], [0, 1, 1]);

  return (
    <svg
      viewBox={compact ? "-186 -590 372 810" : "-320 -590 760 820"}
      className={className}
      role="img"
      aria-label="The Adoflabs Physical Data Engine: five layers stacking up — capture, validate and process, consequence intelligence, verify, and model-ready export."
    >
      <defs>
        <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={AMBER} stopOpacity=".9" />
          <stop offset="1" stopColor={SUN} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="curve" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={SUN} />
          <stop offset="1" stopColor={EMBER} />
        </linearGradient>
        <radialGradient id="floor" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={AMBER} stopOpacity=".10" />
          <stop offset="1" stopColor={AMBER} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* soft glow under the stack */}
      <ellipse cx="0" cy="118" rx="260" ry="120" fill="url(#floor)" />

      {/* ghost outline of the finished stack, so the frame is never empty */}
      {LAYERS.map((_, i) => (
        <Ghost key={`g${i}`} i={i} progress={progress} />
      ))}

      {/* entry points: new data at capture, existing data at validation */}
      {!compact && <Entry progress={progress} i={0} label="New data" sub="we collect it" />}
      {!compact && <Entry progress={progress} i={1} label="Existing data" sub="you send it" spread={spread} />}

      <CompactCtx.Provider value={compact}>
        {LAYERS.map((layer, i) => (
          <Plate key={layer.n} i={i} progress={progress} spread={spread}>
            {SCENES[i]}
          </Plate>
        ))}
      </CompactCtx.Provider>

      {/* output beam leaving the top layer */}
      <motion.g style={{ y: topY, opacity: beamOpacity }}>
        <motion.path
          d={`M${pt(100, 100, 6)} L${iso(100, 100)[0]},${iso(100, 100)[1] - 118}`}
          stroke="url(#beam)"
          strokeWidth="2"
          fill="none"
          style={{ pathLength: beamLen }}
        />
        <text x={iso(100, 100)[0]} y={iso(100, 100)[1] - 128} textAnchor="middle" className="font-mono" fontSize="10.5" letterSpacing=".08em" fill={SUN}>
          LEARNING SIGNAL → YOUR MODEL
        </text>
      </motion.g>
    </svg>
  );
}

/* ---------- a plate (layer) ---------- */

function usePlate(i: number, progress: MotionValue<number>) {
  const s = plateStart(i);
  const drop = useTransform(progress, (p) => clamp01((p - s) / TIMELINE.drop));
  const scene = useTransform(progress, (p) => clamp01((p - s - TIMELINE.drop * 0.55) / (TIMELINE.step * 0.9)));
  return { drop, scene };
}

function Plate({
  i,
  progress,
  spread,
  children,
}: {
  i: number;
  progress: MotionValue<number>;
  spread: MotionValue<number>;
  children: ReactNode;
}) {
  const { drop, scene } = usePlate(i, progress);
  const y = useTransform([drop, spread], ([d, s]: number[]) => -i * (GAP + SPREAD * s) - (1 - easeOut(d)) * 150);
  const opacity = useTransform(drop, [0, 0.35, 1], [0, 1, 1]);
  // the newest layer glows briefly; later layers take over
  const next = plateStart(i + 1);
  const edge = useTransform(progress, (p) =>
    p >= plateStart(i) + TIMELINE.drop * 0.6 && (p < next + TIMELINE.drop * 0.6 || i === LAYERS.length - 1)
      ? "rgba(249,161,27,.75)"
      : EDGE,
  );
  const labelOpacity = useTransform(scene, [0, 0.4], [0, 1]);
  const labelColor = useTransform(edge, (e) => (e === EDGE ? SOFT : "#ecebe6"));
  const sceneOpacity = useTransform(scene, [0, 0.25], [0, 1]);

  const compact = useContext(CompactCtx);
  const b = box(0, 0, -T, W, W, T);
  const right = iso(W, 0);
  const layer = LAYERS[i];

  return (
    <motion.g style={{ y, opacity }}>
      <path d={b.left} fill={LEFT} stroke={EDGE} strokeWidth=".8" />
      <path d={b.right} fill={RIGHT} stroke={EDGE} strokeWidth=".8" />
      <motion.path d={b.top} fill={TOP} strokeWidth=".9" style={{ stroke: edge }} />
      {/* inner hairline frame on the top face */}
      <path d={line([[10, 10], [W - 10, 10], [W - 10, W - 10], [10, W - 10]], true)} fill="none" stroke={FAINT} strokeWidth=".6" strokeDasharray="2 4" />

      <SceneCtx.Provider value={scene}>
        <motion.g style={{ opacity: sceneOpacity }}>{children}</motion.g>
      </SceneCtx.Provider>

      {/* numbered label (on phones the readout below the stack carries it) */}
      <motion.g style={{ opacity: labelOpacity }} display={compact ? "none" : undefined}>
        <path d={`M${right[0] + 8} ${right[1]} H${right[0] + 54}`} stroke={SOFT} strokeWidth=".7" />
        <circle cx={right[0] + 66} cy={right[1]} r="9.5" fill="none" stroke={SOFT} strokeWidth=".8" />
        <text x={right[0] + 66} y={right[1] + 3.4} textAnchor="middle" fontSize="9.5" className="font-mono" fill={SOFT}>
          {i + 1}
        </text>
        <motion.text x={right[0] + 84} y={right[1] + 4.5} fontSize="13.5" style={{ fill: labelColor }} letterSpacing="-.01em">
          {layer.name}
        </motion.text>
      </motion.g>
    </motion.g>
  );
}

function Ghost({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const { drop } = usePlate(i, progress);
  const opacity = useTransform(drop, [0, 0.6], [1, 0]);
  const b = box(0, 0, -T, W, W, T);
  return (
    <motion.g style={{ opacity, y: -i * GAP }}>
      <path d={b.top} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth=".8" strokeDasharray="3 5" />
      <path d={b.left} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth=".8" strokeDasharray="3 5" />
      <path d={b.right} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth=".8" strokeDasharray="3 5" />
    </motion.g>
  );
}

function Entry({
  progress,
  i,
  label,
  sub,
  spread,
}: {
  progress: MotionValue<number>;
  i: number;
  label: string;
  sub: string;
  spread?: MotionValue<number>;
}) {
  const s = plateStart(i) + TIMELINE.drop;
  const opacity = useTransform(progress, [s, s + 0.05], [0, 1]);
  const draw = useTransform(progress, [s, s + 0.07], [0, 1]);
  const zero = useTransform(progress, () => 0);
  const y = useTransform(spread ?? zero, (v: number) => -i * (GAP + SPREAD * v));
  const [lx, ly] = iso(0, W); // left corner of the plate
  const x0 = lx - 128;
  return (
    <motion.g style={{ opacity, y }}>
      <motion.path
        d={`M${x0} ${ly} H${lx - 10}`}
        stroke={AMBER}
        strokeWidth="1.1"
        strokeDasharray="3 3"
        fill="none"
        style={{ pathLength: draw }}
      />
      <path d={`M${lx - 16} ${ly - 4} L${lx - 9} ${ly} L${lx - 16} ${ly + 4}`} stroke={AMBER} strokeWidth="1.1" fill="none" />
      <text x={x0} y={ly - 9} fontSize="12.5" fill="#ecebe6" letterSpacing="-.01em">
        {label}
        <tspan dx="6" fontSize="10" className="font-mono" fill={SOFT}>{sub}</tspan>
      </text>
    </motion.g>
  );
}

/* ---------- scenes drawn on each plate ---------- */

const SceneCtx = createContext<MotionValue<number> | null>(null);

/** A path that draws itself as the plate's scene progresses. */
interface DrawProps {
  d: string;
  delay?: number;
  stroke?: string;
  strokeWidth?: number | string;
  strokeLinecap?: "round" | "butt" | "square";
  strokeLinejoin?: "round" | "miter" | "bevel";
  strokeDasharray?: string;
}
function Draw({ d, delay = 0, ...stroke }: DrawProps) {
  const scene = useContext(SceneCtx)!;
  const len = useTransform(scene, (v) => clamp01((v - delay) / (1 - delay)));
  return <motion.path d={d} fill="none" {...stroke} style={{ pathLength: len }} />;
}

/** Fades in once the scene passes `at`. */
function Appear({ at = 0.5, children }: { at?: number; children: ReactNode }) {
  const scene = useContext(SceneCtx)!;
  const opacity = useTransform(scene, [at, Math.min(1, at + 0.2)], [0, 1]);
  return <motion.g style={{ opacity }}>{children}</motion.g>;
}

function Box({ x, y, z, w, d, h, top = "#22252c", stroke = EDGE, sides = ["#121418", "#1b1e24"] }: {
  x: number; y: number; z: number; w: number; d: number; h: number; top?: string; stroke?: string; sides?: [string, string] | string[];
}) {
  const b = box(x, y, z, w, d, h);
  return (
    <g strokeWidth=".8" stroke={stroke} strokeLinejoin="round">
      <path d={b.left} fill={sides[0]} />
      <path d={b.right} fill={sides[1]} />
      <path d={b.top} fill={top} />
    </g>
  );
}

function Label({ x, y, z = 0, children, fill = SOFT, anchor = "middle", size = 9 }: {
  x: number; y: number; z?: number; children: ReactNode; fill?: string; anchor?: "start" | "middle" | "end"; size?: number;
}) {
  const [a, b] = iso(x, y, z);
  return (
    <text x={a} y={b} textAnchor={anchor} fontSize={size} className="font-mono" fill={fill} letterSpacing=".02em">
      {children}
    </text>
  );
}

/** A small packet that travels along +x on a lane, looping. */
function Packet({ y, x0, dist, z = 0, delay = 0, dur = 3.2, color = "rgba(236,235,230,.75)" }: {
  y: number; x0: number; dist: number; z?: number; delay?: number; dur?: number; color?: string;
}) {
  const b = box(x0, y - 5, z, 11, 10, 7);
  return (
    <motion.g
      animate={{ x: [0, dist * COS30], y: [0, dist * SIN30], opacity: [0, 1, 1, 0] }}
      transition={{ duration: dur, delay, repeat: Infinity, ease: "linear", times: [0, 0.12, 0.85, 1] }}
    >
      <path d={b.left} fill="rgba(0,0,0,.35)" stroke={color} strokeWidth=".6" />
      <path d={b.right} fill="rgba(0,0,0,.2)" stroke={color} strokeWidth=".6" />
      <path d={b.top} fill={color} />
    </motion.g>
  );
}

/* 01 · Capture — a robot arm at a work cell, with camera and force sensing */
function CaptureScene() {
  const arm: [number, number, number][] = [[166, 54, 12], [166, 54, 60], [162, 104, 78], [150, 150, 44]];
  return (
    <g>
      <Box x={150} y={38} z={0} w={32} h={12} d={32} />
      <Box x={66} y={118} z={0} w={104} h={14} d={64} />
      <Box x={140} y={142} z={14} w={18} h={8} d={16} top="rgba(249,161,27,.2)" stroke={AMBER} sides={["rgba(249,161,27,.06)", "rgba(249,161,27,.1)"]} />
      <Draw d={line(arm)} stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <Draw d={line([[150, 150, 44], [150, 144, 30]])} stroke={INK} strokeWidth="3" strokeLinecap="round" delay={0.5} />
      <Draw d={line([[150, 150, 44], [150, 156, 30]])} stroke={INK} strokeWidth="3" strokeLinecap="round" delay={0.5} />
      <Appear at={0.35}>
        {arm.slice(1).map((p, k) => {
          const [a, b] = iso(p[0], p[1], p[2]);
          return <circle key={k} cx={a} cy={b} r="4.2" fill="#14161b" stroke={INK} strokeWidth="1.2" />;
        })}
      </Appear>
      {/* camera on a mast, looking at the work cell */}
      <Draw d={line([[40, 186, 0], [40, 186, 58]])} stroke={SOFT} strokeWidth="1.2" />
      <Appear at={0.45}>
        <Box x={32} y={178} z={58} w={16} h={10} d={14} top="#2a2d35" />
        {[[66, 118, 14], [170, 182, 14]].map((c, k) => (
          <path key={k} d={line([[48, 184, 63], c as [number, number, number]])} stroke={AMBER} strokeOpacity=".6" strokeWidth=".8" strokeDasharray="2 3" />
        ))}
      </Appear>
      {/* contact force at the gripper */}
      <Appear at={0.75}>
        <path d={line([[150, 150, 27], [150, 150, 20]])} stroke={EMBER} strokeWidth="1.5" />
        <path d={`M${pt(150, 150, 15)} l-3 -6 h6 z`} fill={EMBER} />
        <Label x={196} y={196} z={0} anchor="start" fill={SOFT}>video · force · joints</Label>
      </Appear>
    </g>
  );
}

/* 02 · Validate & process — four synced lanes through quality gates, with quarantine */
function ProcessScene() {
  const lanes = [102, 126, 150, 174];
  const gates = [66, 120];
  return (
    <g>
      {lanes.map((y, k) => (
        <Draw key={y} d={line([[12, y], [160, y]])} stroke={SOFT} strokeWidth=".9" delay={k * 0.06} />
      ))}
      {gates.map((gx, k) => (
        <Appear key={gx} at={0.25 + k * 0.15}>
          <path d={line([[gx, 92, 0], [gx, 92, 26], [gx, 186, 26], [gx, 186, 0]])} fill="none" stroke={INK} strokeWidth="1.1" />
          <path d={line([[gx, 92, 26], [gx, 186, 26], [gx, 186, 21], [gx, 92, 21]], true)} fill="rgba(255,255,255,.06)" stroke={SOFT} strokeWidth=".6" />
        </Appear>
      ))}
      <Appear at={0.5}>
        {lanes.map((y, k) => (
          <Packet key={y} y={y} x0={12} dist={136} delay={k * 0.7} />
        ))}
        <Label x={20} y={92} z={4} anchor="end" fill={SOFT}>one clock</Label>
      </Appear>
      <Appear at={0.7}>
        <Box x={168} y={128} z={0} w={24} h={7} d={36} top="rgba(238,85,36,.16)" stroke={EMBER} sides={["rgba(238,85,36,.05)", "rgba(238,85,36,.09)"]} />
        <path d={line([[150, 150, 4], [176, 146, 8]])} stroke={EMBER} strokeWidth=".9" strokeDasharray="2 2" />
        <Label x={186} y={176} z={0} anchor="start" fill={EMBER}>quarantine</Label>
      </Appear>
    </g>
  );
}

/* 03 · Consequence intelligence — action, blocked, recovery, seated, with the cause */
function ConsequenceScene() {
  const Y = 150;
  const curve: [number, number, number][] = [
    [16, Y, 4], [48, Y, 22], [80, Y, 36], [100, Y, 8], [140, Y, 30], [164, Y, 46], [186, Y, 62],
  ];
  const nodes = [
    { p: curve[1], label: "action", color: INK },
    { p: curve[3], label: "blocked", color: EMBER },
    { p: curve[4], label: "recover", color: AMBER },
    { p: curve[6], label: "seated", color: SUN },
  ];
  return (
    <g>
      {/* vertical "progress" panel standing on the plate */}
      <Appear at={0}>
        <path d={line([[14, Y, 0], [186, Y, 0], [186, Y, 70], [14, Y, 70]], true)} fill="rgba(255,255,255,.03)" stroke={FAINT} strokeWidth=".7" />
        {[20, 40, 60].map((z) => (
          <path key={z} d={line([[14, Y, z], [186, Y, z]])} stroke={FAINT} strokeWidth=".5" strokeDasharray="2 4" />
        ))}
        <Label x={14} y={Y} z={74} anchor="start" fill={SOFT} size={8.5}>progress</Label>
      </Appear>
      <Draw d={line(curve)} stroke="url(#curve)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" delay={0.1} />
      {nodes.map((n, k) => {
        const [a, b] = iso(n.p[0], n.p[1], n.p[2]);
        return (
          <Appear key={n.label} at={0.25 + k * 0.15}>
            <path d={line([[n.p[0], Y, 0], n.p])} stroke={FAINT} strokeWidth=".7" strokeDasharray="2 2" />
            <circle cx={a} cy={b} r="4" fill="#14161b" stroke={n.color} strokeWidth="1.5" />
            <text x={a} y={n.label === "blocked" ? b + 16 : b - 9} textAnchor="middle" fontSize="9" className="font-mono" fill={n.color}>
              {n.label}
            </text>
          </Appear>
        );
      })}
      <Appear at={0.6}>
        <Label x={196} y={196} z={0} anchor="start" fill={EMBER}>cause · 6° yaw at contact</Label>
      </Appear>
    </g>
  );
}

/* 04 · Verify — four verification gates, L1 → L4 */
function VerifyScene() {
  const gates = [36, 80, 124, 168];
  return (
    <g>
      <Draw d={line([[10, 150], [192, 150]])} stroke={SOFT} strokeWidth=".9" />
      {gates.map((gx, k) => (
        <Appear key={gx} at={0.15 + k * 0.15}>
          <path d={line([[gx, 124, 0], [gx, 124, 36], [gx, 176, 36], [gx, 176, 0]])} fill="none" stroke={INK} strokeWidth="1.1" />
          <path d={line([[gx, 124, 36], [gx, 176, 36], [gx, 176, 30], [gx, 124, 30]], true)} fill="rgba(249,161,27,.12)" stroke={AMBER} strokeWidth=".6" />
          <Label x={gx} y={150} z={44} fill={k === 3 ? SUN : "#ecebe6"} size={9.5}>
            {`L${k + 1}`}
          </Label>
        </Appear>
      ))}
      <Appear at={0.7}>
        <Packet y={150} x0={12} dist={168} dur={3.6} color="rgba(255,212,59,.9)" />
        <Packet y={150} x0={12} dist={168} dur={3.6} delay={1.8} color="rgba(255,212,59,.9)" />
      </Appear>
    </g>
  );
}

/* 05 · Model-ready export — one column per model family */
function ExportScene() {
  const cols = [
    { x: 30, y: 44, h: 50, t: "WORLD" },
    { x: 86, y: 44, h: 34, t: "VLA" },
    { x: 142, y: 44, h: 62, t: "VLM" },
    { x: 30, y: 120, h: 40, t: "REWARD" },
    { x: 86, y: 120, h: 28, t: "RL" },
    { x: 142, y: 120, h: 46, t: "EVAL" },
  ].sort((a, b) => a.x + a.y - (b.x + b.y));
  const tops = [SUN, "#fdbf2d", AMBER, "#f58a1f", "#f2701f", EMBER];
  return (
    <g>
      {cols.map((c, k) => (
        <Appear key={c.t} at={0.1 + k * 0.1}>
          <Box
            x={c.x}
            y={c.y}
            z={0}
            w={26}
            d={26}
            h={c.h}
            top={tops[k]}
            stroke="rgba(249,161,27,.55)"
            sides={["#1d1710", "#2a2013"]}
          />
        </Appear>
      ))}
      {/* labels drawn last so no column covers them */}
      {cols.map((c, k) => (
        <Appear key={`t${c.t}`} at={0.2 + k * 0.1}>
          <Label x={c.x + 13} y={c.y + 13} z={c.h + 10} fill="#ecebe6" size={8.5}>
            {c.t}
          </Label>
        </Appear>
      ))}
    </g>
  );
}

const SCENES = [<CaptureScene key="c" />, <ProcessScene key="p" />, <ConsequenceScene key="q" />, <VerifyScene key="v" />, <ExportScene key="e" />];
