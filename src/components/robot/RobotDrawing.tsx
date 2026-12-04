"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { OPEN, partStart, type PartDef, type Robot } from "./parts";
import { ACCENT, INK, INK_FAINT, SketchDefs, add } from "./sketch";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const VIEWBOX = { x: -10, y: 60, w: 1010, h: 580 };

/** How far a part has opened (0–1) at scroll progress p. */
export const openAmount = (n: string, p: number) => ease(clamp01((p - partStart(n)) / OPEN.dur));

export function RobotDrawing({
  robot,
  progress,
  compact = false,
  className,
}: {
  robot: Robot;
  progress: MotionValue<number>;
  compact?: boolean;
  className?: string;
}) {
  const ordered = [...robot.parts].sort((a, b) => a.z - b.z);
  const vb = compact ? "100 110 740 500" : `${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.w} ${VIEWBOX.h}`;
  return (
    <svg
      viewBox={vb}
      className={className}
      role="img"
      aria-label={`${robot.name} drawing. As you scroll it separates into six parts, each labelled with the data captured from it: ${robot.parts
        .map((p) => p.title)
        .join(", ")}.`}
    >
      <SketchDefs />

      {robot.floor !== null && <Floor y={robot.floor} />} 
      <g filter="url(#rough)">
        {ordered.map((part) => (
          <PartLayer key={part.key} part={part} progress={progress} k={compact ? 0.6 : 1}>
            {part.draw()}
          </PartLayer>
        ))}
        {ordered
          .filter((p) => p.over)
          .map((part) => (
            <PartLayer key={`${part.key}-over`} part={part} progress={progress} k={compact ? 0.6 : 1}>
              {part.over!()}
            </PartLayer>
          ))}
      </g>

      {!compact && robot.parts.map((part) => <Callout key={part.key} part={part} progress={progress} />)}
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
function PartLayer({ part, progress, k = 1, children }: { part: PartDef; progress: MotionValue<number>; k?: number; children: React.ReactNode }) {
  const t = useTransform(progress, (p) => openAmount(part.n, p));
  const x = useTransform(t, (v) => v * part.explode.x * k);
  const y = useTransform(t, (v) => v * part.explode.y * k);
  const rotate = useTransform(t, (v) => v * (part.explode.r ?? 0));
  return <motion.g style={{ x, y, rotate }}>{children}</motion.g>;
}

function Callout({ part, progress }: { part: PartDef; progress: MotionValue<number> }) {
  const t = useTransform(progress, (p) => openAmount(part.n, p));
  const opacity = useTransform(t, [0.55, 0.95], [0, 1]);
  const draw = useTransform(t, [0.6, 1], [0, 1]);
  const start = add(part.anchor, [part.explode.x, part.explode.y]);
  const { x, y, align } = part.label;
  const end = align === "end";
  const tick = end ? x + 12 : x - 12;
  const d = `M${start[0].toFixed(1)} ${start[1].toFixed(1)} L${tick} ${y + 8} H${x}`;
  return (
    <motion.g style={{ opacity }}>
      <circle cx={start[0]} cy={start[1]} r={2.6} fill={ACCENT} />
      <circle cx={start[0]} cy={start[1]} r={6} fill="none" stroke={ACCENT} strokeOpacity={0.5} strokeWidth={0.8} />
      <motion.path d={d} fill="none" stroke={INK} strokeOpacity={0.55} strokeWidth={0.8} style={{ pathLength: draw }} />
      <text x={x} y={y - 18} textAnchor={end ? "end" : "start"} className="font-mono" fontSize="11" letterSpacing=".06em" fill={ACCENT}>
        {part.n} /
      </text>
      <text x={x} y={y + 2} textAnchor={end ? "end" : "start"} fontSize="19.5" letterSpacing="-.01em" fill="#ecebe6">
        {part.title}
      </text>
      <text x={x} y={y + 22} textAnchor={end ? "end" : "start"} className="font-mono" fontSize="10.5" letterSpacing=".02em" fill="rgba(236,235,230,.5)">
        {part.sub}
      </text>
    </motion.g>
  );
}
