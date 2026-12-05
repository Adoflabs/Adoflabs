/**
 * Drawing kit for the hand-drawn technical illustrations.
 *
 * Everything is drawn as a front face plus extruded side faces (a fixed depth vector
 * gives a consistent 3/4 view). Side faces get hatching, edges get a slightly offset
 * "ghost" stroke, and the whole drawing runs through a light roughness filter so the
 * lines read as inked by hand rather than machine-perfect.
 */
import type { ReactNode } from "react";

export type P = [number, number];

/* ---------- palette (dark sheet) ---------- */
export const INK = "#e9e6dd";
export const INK_SOFT = "rgba(233,230,221,.66)";
export const INK_FAINT = "rgba(233,230,221,.36)";
export const FACE = "#202126";
export const FACE_LIGHT = "#292b31";
export const SIDE = "#0d0e10";
export const CREVICE = "#030304";
export const ACCENT = "#ee5524";
export const ACCENT_2 = "#f9a11b";

/* ---------- armour palette (cream plates, inked dark) ---------- */
export const CREAM = "#d8d2c3";
export const CREAM_LIGHT = "#e7e2d5";
export const CREAM_SIDE = "#7d786c";
export const DARK_INK = "#17181b";

/** Depth direction: faces recede up and to the right. */
export const DEPTH: P = [15, -10];

/* ---------- vector helpers ---------- */
export function add(a: P, b: P): P {
  return [a[0] + b[0], a[1] + b[1]];
}

export function sub(a: P, b: P): P {
  return [a[0] - b[0], a[1] - b[1]];
}

export function mul(a: P, k: number): P {
  return [a[0] * k, a[1] * k];
}

export function len(a: P): number {
  return Math.hypot(a[0], a[1]);
}

export function norm(a: P): P {
  return mul(a, 1 / (len(a) || 1));
}

/** Perpendicular pointing to the left of the direction of travel (screen coords). */
export function perp(a: P): P {
  return [a[1], -a[0]];
}

export function rot(a: P, deg: number): P {
  const r = (deg * Math.PI) / 180;
  return [a[0] * Math.cos(r) - a[1] * Math.sin(r), a[0] * Math.sin(r) + a[1] * Math.cos(r)];
}

export function pathOf(p: P[], close = true): string {
  return "M" + p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L") + (close ? " Z" : "");
}

export function arc(c: P, r: number, a0: number, a1: number, steps = 10): P[] {
  const out: P[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
    out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
  }
  return out;
}

/** Rounded rectangle as a polygon (clockwise in screen space). */
export function roundRect(x: number, y: number, w: number, h: number, r: number): P[] {
  r = Math.min(r, w / 2, h / 2);
  return [
    ...arc([x + w - r, y + r], r, -90, 0, 5),
    ...arc([x + w - r, y + h - r], r, 0, 90, 5),
    ...arc([x + r, y + h - r], r, 90, 180, 5),
    ...arc([x + r, y + r], r, 180, 270, 5),
  ];
}

/**
 * A link (arm segment) from a to b, tapering from width w0 to w1, with optional
 * rounded ends.
 */
export function link(a: P, b: P, w0: number, w1: number, roundA = true, roundB = true): P[] {
  const u = norm(sub(b, a));
  const n = perp(u);
  const ang = (Math.atan2(u[1], u[0]) * 180) / Math.PI;
  const out: P[] = [];
  if (roundB) out.push(...arc(b, w1 / 2, ang - 90, ang + 90, 9));
  else out.push(add(b, mul(n, -w1 / 2)), add(b, mul(n, w1 / 2)));
  if (roundA) out.push(...arc(a, w0 / 2, ang + 90, ang + 270, 9));
  else out.push(add(a, mul(n, w0 / 2)), add(a, mul(n, -w0 / 2)));
  return out;
}

/** Point at distance s along axis u from origin o, offset t across it (along n). */
export const along = (o: P, u: P, s: number, t = 0): P => add(add(o, mul(u, s)), mul(perp(u), t));

/** Side faces that are visible for an extrusion of polygon p along d. */
export function sideQuads(p: P[], d: P = DEPTH): P[][] {
  const c: P = mul(p.reduce((s, q) => add(s, q), [0, 0] as P), 1 / p.length);
  const out: P[][] = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i];
    const b = p[(i + 1) % p.length];
    const e = sub(b, a);
    if (len(e) < 0.01) continue;
    let n = perp(e);
    const mid = mul(add(a, b), 0.5);
    if (n[0] * (mid[0] - c[0]) + n[1] * (mid[1] - c[1]) < 0) n = mul(n, -1);
    if (n[0] * d[0] + n[1] * d[1] > 0) out.push([a, b, add(b, d), add(a, d)]);
  }
  return out;
}

/* ---------- primitives ---------- */

/** An inked line: main stroke plus a faint offset ghost stroke. */
export function Ink({
  d,
  w = 1.3,
  color = INK,
  ghost = true,
  dash,
}: {
  d: string;
  w?: number;
  color?: string;
  ghost?: boolean;
  dash?: string;
}) {
  return (
    <>
      {ghost && (
        <path d={d} fill="none" stroke={color} strokeOpacity={0.28} strokeWidth={w * 0.7} transform="translate(1.1 .8)" strokeLinecap="round" strokeLinejoin="round" />
      )}
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
    </>
  );
}

/** Extruded solid: hatched side faces, filled front face, inked edges. */
export function Solid({
  p,
  d = DEPTH,
  face = FACE,
  side = SIDE,
  hatch = "hatch",
  w = 1.35,
  ink = INK,
  light = "faceLight",
  texture,
  children,
}: {
  p: P[];
  d?: P;
  face?: string;
  side?: string;
  hatch?: string | null;
  w?: number;
  ink?: string;
  light?: string;
  texture?: string;
  children?: ReactNode;
}) {
  const quads = sideQuads(p, d);
  const back = p.map((q) => add(q, d));
  return (
    <g>
      {/* back silhouette fills any gaps between side quads */}
      <path d={pathOf(back)} fill={side} />
      {quads.map((q, i) => (
        <path key={`s${i}`} d={pathOf(q)} fill={side} />
      ))}
      {hatch &&
        quads.map((q, i) => <path key={`h${i}`} d={pathOf(q)} fill={`url(#${hatch})`} />)}
      <Ink d={silhouette(p, quads)} w={w * 0.85} ghost={false} color={ink} />
      <path d={pathOf(p)} fill={face} />
      {/* soft highlight along the top-left of the face */}
      <path d={pathOf(p)} fill={`url(#${light})`} />
      {texture && <path d={pathOf(p)} fill={`url(#${texture})`} />}
      <Ink d={pathOf(p)} w={w} color={ink} />
      {children}
    </g>
  );
}

/** Outline of the visible side faces (outer edges only). */
function silhouette(p: P[], quads: P[][]) {
  return quads.map((q) => `M${q[1][0].toFixed(1)} ${q[1][1].toFixed(1)} L${q[2][0].toFixed(1)} ${q[2][1].toFixed(1)} L${q[3][0].toFixed(1)} ${q[3][1].toFixed(1)}`).join(" ");
}

/** A motor drum / disc facing the viewer, with depth, rings, ticks and bolts. */
export function Drum({
  c,
  r,
  rings = [0.78, 0.4],
  ticks = 0,
  bolts = 0,
  accent = true,
  d = DEPTH,
  face = FACE_LIGHT,
}: {
  c: P;
  r: number;
  rings?: number[];
  ticks?: number;
  bolts?: number;
  accent?: boolean;
  d?: P;
  face?: string;
}) {
  const n = norm(perp(d));
  const back = add(c, d);
  const hull: P[] = [add(c, mul(n, r)), add(back, mul(n, r)), add(back, mul(n, -r)), add(c, mul(n, -r))];
  return (
    <g>
      <circle cx={back[0]} cy={back[1]} r={r} fill={SIDE} />
      <path d={pathOf(hull)} fill={SIDE} />
      <path d={pathOf(hull)} fill="url(#hatch)" />
      <circle cx={back[0]} cy={back[1]} r={r} fill="url(#hatch)" />
      <Ink d={`M${hull[0][0]} ${hull[0][1]} L${hull[1][0]} ${hull[1][1]} M${hull[2][0]} ${hull[2][1]} L${hull[3][0]} ${hull[3][1]}`} w={1.1} ghost={false} />
      <path d={circlePath(back, r, -60, 120)} fill="none" stroke={INK} strokeWidth={1.1} />
      <circle cx={c[0]} cy={c[1]} r={r} fill={face} />
      <circle cx={c[0]} cy={c[1]} r={r} fill="url(#faceLight)" />
      <Ink d={circlePath(c, r)} w={1.45} />
      {/* rim shadow on the lower right, highlight on the upper left */}
      <path d={circlePath(c, r - 3.5, 10, 150)} fill="none" stroke={CREVICE} strokeOpacity={0.9} strokeWidth={3.2} strokeLinecap="round" />
      <path d={circlePath(c, r - 3, 195, 255)} fill="none" stroke={INK} strokeOpacity={0.5} strokeWidth={1} strokeLinecap="round" />
      {rings.map((k, i) => (
        <path key={i} d={circlePath(c, r * k)} fill="none" stroke={i === 0 ? INK_SOFT : INK} strokeWidth={i === 0 ? 0.9 : 1.1} />
      ))}
      {ticks > 0 &&
        Array.from({ length: ticks }).map((_, i) => {
          const a = (i / ticks) * Math.PI * 2;
          const r0 = r * (rings[0] ?? 0.8) + 2;
          const r1 = r0 + (i % 3 === 0 ? 6 : 3.5);
          return (
            <line key={i} x1={c[0] + r0 * Math.cos(a)} y1={c[1] + r0 * Math.sin(a)} x2={c[0] + r1 * Math.cos(a)} y2={c[1] + r1 * Math.sin(a)} stroke={INK_SOFT} strokeWidth={0.8} />
          );
        })}
      {bolts > 0 &&
        Array.from({ length: bolts }).map((_, i) => {
          const a = (i / bolts) * Math.PI * 2 + 0.3;
          const br = r * (rings[0] ?? 0.8) * 0.82;
          return <Bolt key={i} p={[c[0] + br * Math.cos(a), c[1] + br * Math.sin(a)]} />;
        })}
      {accent && (
        <>
          <circle cx={c[0]} cy={c[1]} r={Math.max(3.5, r * 0.11)} fill={ACCENT} />
          <circle cx={c[0]} cy={c[1]} r={Math.max(3.5, r * 0.11)} fill="none" stroke={CREVICE} strokeWidth={0.8} />
        </>
      )}
    </g>
  );
}

export function circlePath(c: P, r: number, a0 = 0, a1 = 360) {
  if (a1 - a0 >= 360) {
    return `M${c[0] - r} ${c[1]} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
  }
  return pathOf(arc(c, r, a0, a1, 24), false);
}

export function Bolt({ p, r = 2.4 }: { p: P; r?: number }) {
  return (
    <g>
      <circle cx={p[0]} cy={p[1]} r={r} fill={SIDE} stroke={INK} strokeWidth={0.8} />
      <circle cx={p[0] - 0.6} cy={p[1] - 0.6} r={r * 0.35} fill={INK_SOFT} />
    </g>
  );
}

/** A thin seam / panel line. */
export function Seam({ p, w = 0.8, color = INK_SOFT }: { p: P[]; w?: number; color?: string }) {
  return <path d={pathOf(p, false)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
}

/** A dark accent slash in a crevice — the heavy brush shadow of an inked drawing. */
export function Slash({ p }: { p: P[] }) {
  return <path d={pathOf(p)} fill={CREVICE} />;
}

/** Orange vent slots in a column. */
export function Vents({ x, y, n = 3, w = 13, h = 9, gap = 6 }: { x: number; y: number; n?: number; w?: number; h?: number; gap?: number }) {
  return (
    <g>
      <rect x={x - 3} y={y - 3} width={w + 6} height={n * h + (n - 1) * gap + 6} rx={3} fill={CREVICE} stroke={INK} strokeWidth={0.9} />
      {Array.from({ length: n }).map((_, i) => (
        <g key={i}>
          <rect x={x} y={y + i * (h + gap)} width={w} height={h} rx={1.5} fill="url(#accentGrad)" />
          <line x1={x + 2} x2={x + w - 2} y1={y + i * (h + gap) + h * 0.35} y2={y + i * (h + gap) + h * 0.35} stroke={CREVICE} strokeOpacity={0.6} strokeWidth={0.8} />
        </g>
      ))}
    </g>
  );
}

/** Shared <defs>: hatching, highlights, accent gradient and the hand-drawn roughness filter. */
export function SketchDefs() {
  return (
    <defs>
      <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="5" stroke={INK} strokeOpacity=".26" strokeWidth=".8" />
      </pattern>
      <pattern id="hatchDense" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="3.2" stroke={INK} strokeOpacity=".3" strokeWidth=".7" />
      </pattern>
      <pattern id="tactile" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r=".7" fill={CREVICE} fillOpacity=".55" />
      </pattern>
      <linearGradient id="faceLight" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".07" />
        <stop offset=".55" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity=".25" />
      </linearGradient>
      <pattern id="hatchDark" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="4" stroke={DARK_INK} strokeOpacity=".5" strokeWidth=".8" />
      </pattern>
      <pattern id="pencil" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
        <line x1="0" y1="0" x2="0" y2="7" stroke={DARK_INK} strokeOpacity=".07" strokeWidth=".7" />
      </pattern>
      <pattern id="shadeDark" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="3" stroke={DARK_INK} strokeOpacity=".32" strokeWidth=".7" />
      </pattern>
      <linearGradient id="creamLight" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".35" />
        <stop offset=".45" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#3a352b" stopOpacity=".35" />
      </linearGradient>
      <linearGradient id="legFade" gradientUnits="userSpaceOnUse" x1="0" y1="600" x2="0" y2="720">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#000" />
      </linearGradient>
      <mask id="legMask" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1200">
        <rect x="-200" y="-200" width="1400" height="1200" fill="url(#legFade)" />
      </mask>
      <linearGradient id="accentGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={ACCENT_2} />
        <stop offset="1" stopColor={ACCENT} />
      </linearGradient>
      <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#000" stopOpacity=".7" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  );
}
