"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import type { ReactNode } from "react";
import { OPEN, partStart, type PartDef, type Robot } from "./parts";
import { ACCENT, INK, INK_FAINT, SketchDefs } from "./sketch";

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function ease(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** How far a part has opened (0–1) at scroll progress p. */
export function openAmount(n: string, p: number): number {
  return ease(clamp01((p - partStart(n)) / OPEN.dur));
}

/**
 * The exploded-view drawing. "wide" is the landscape sheet (desktop and tablet) with labels
 * either side; "phone" is a portrait sheet with labels above and below the robot.
 */
export function RobotDrawing({
  robot,
  progress,
  phone = false,
  className,
}: {
  robot: Robot;
  progress: MotionValue<number>;
  phone?: boolean;
  className?: string;
}) {
  const ordered = [...robot.parts].sort((a, b) => a.z - b.z);
  const k = phone ? robot.phoneK : 1;
  const axis = robot.axis ?? 500;
  const layer = (part: PartDef, body: () => ReactNode, key: string) => (
    <g key={key}>
      <PartLayer part={part} progress={progress} k={k}>
        {body()}
      </PartLayer>
      {part.mirror && (
        <g transform={`matrix(-1 0 0 1 ${2 * axis} 0)`}>
          <PartLayer part={part} progress={progress} k={k}>
            {body()}
          </PartLayer>
        </g>
      )}
    </g>
  );
  return (
    <svg
      viewBox={phone ? robot.phoneViewBox : robot.viewBox}
      className={className}
      role="img"
      aria-label={`${robot.name} drawing. As you scroll it separates into six parts, each labelled with the data captured from it: ${robot.parts
        .map((p) => p.title)
        .join(", ")}.`}
    >
      <SketchDefs />

      {robot.floor !== null && <Floor y={robot.floor} />}
      <g filter="url(#rough)">
        {robot.frame?.()}
        {ordered.map((part) => layer(part, part.draw, part.key))}
        {ordered.filter((p) => p.over).map((part) => layer(part, part.over!, `${part.key}-over`))}
      </g>

      {robot.parts.map((part) => (
        <Callout key={part.key} part={part} progress={progress} k={k} phone={phone} />
      ))}
    </svg>
  );
}

function Floor({ y }: { y: number }) {
  return (
    <g>
      <ellipse cx={530} cy={y + 4} rx={200} ry={16} fill="url(#floorShadow)" />
      <line x1={330} x2={740} y1={y} y2={y} stroke={INK_FAINT} strokeWidth={0.9} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={340 + i * 48} x2={330 + i * 48} y1={y + 1} y2={y + 9} stroke={INK_FAINT} strokeWidth={0.7} />
      ))}
    </g>
  );
}

/** k scales how far parts travel (shorter on phones so they stay in frame). */
function PartLayer({ part, progress, k = 1, children }: { part: PartDef; progress: MotionValue<number>; k?: number; children: ReactNode }) {
  const t = useTransform(progress, (p) => openAmount(part.n, p));
  const x = useTransform(t, (v) => v * part.explode.x * k);
  const y = useTransform(t, (v) => v * part.explode.y * k);
  const rotate = useTransform(t, (v) => v * (part.explode.r ?? 0));
  const scale = useTransform(t, (v) => 1 + v * ((part.explode.s ?? 1) - 1));
  return <motion.g style={{ x, y, rotate, scale }}>{children}</motion.g>;
}

function Callout({ part, progress, k, phone }: { part: PartDef; progress: MotionValue<number>; k: number; phone: boolean }) {
  const t = useTransform(progress, (p) => openAmount(part.n, p));
  const opacity = useTransform(t, [0.55, 0.95], [0, 1]);
  const draw = useTransform(t, [0.6, 1], [0, 1]);
  const ex = part.explode.x * k * (part.anchorMirrored ? -1 : 1);
  const a = (phone && part.phoneAnchor) || part.anchor;
  const start: [number, number] = [a[0] + ex, a[1] + part.explode.y * k];
  const { x, y, align } = phone ? part.phoneLabel : part.label;
  const end = align === "end";
  const anchor = align;
  // phones: bigger type (the sheet is scaled down), and the leader meets an underline
  // below a label that sits above the robot, or above a label that sits below it
  const fs = phone ? 1.5 : 1;
  let d: string;
  if (phone) {
    const above = y < start[1];
    const uy = above ? y + 34 * fs : y - 34 * fs;
    const s0 = `M${start[0].toFixed(1)} ${start[1].toFixed(1)}`;
    if (align === "middle") d = `${s0} L${x} ${uy} M${x - 40} ${uy} H${x + 40}`;
    else d = `${s0} L${end ? x - 70 : x + 70} ${uy} H${x}`;
  } else {
    const tick = end ? x + 12 : x - 12;
    d = `M${start[0].toFixed(1)} ${start[1].toFixed(1)} L${tick} ${y + 8} H${x}`;
  }
  return (
    <motion.g style={{ opacity }}>
      <circle cx={start[0]} cy={start[1]} r={2.6 * fs} fill={ACCENT} />
      <circle cx={start[0]} cy={start[1]} r={6 * fs} fill="none" stroke={ACCENT} strokeOpacity={0.5} strokeWidth={0.8 * fs} />
      <motion.path d={d} fill="none" stroke={INK} strokeOpacity={0.55} strokeWidth={0.8 * fs} style={{ pathLength: draw }} />
      <text x={x} y={y - 18 * fs} textAnchor={anchor} className="font-mono" fontSize={11 * fs} letterSpacing=".06em" fill={ACCENT}>
        {part.n} /
      </text>
      <text x={x} y={y + 2 * fs} textAnchor={anchor} fontSize={19.5 * fs} letterSpacing="-.01em" fill="#ecebe6">
        {part.title}
      </text>
      <text x={x} y={y + 22 * fs} textAnchor={anchor} className="font-mono" fontSize={10.5 * fs} letterSpacing=".02em" fill="rgba(236,235,230,.5)">
        {part.sub}
      </text>
    </motion.g>
  );
}
