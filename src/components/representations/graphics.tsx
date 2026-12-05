"use client";

/**
 * Twelve small animated technical drawings, one per data representation. Animation is SVG
 * SMIL (<animate>, <animateTransform>, <animateMotion>): it runs off the main thread's React
 * work, so two dozen loops in the marquee stay cheap. With motion off (PlayContext false) the
 * animation elements are left out and each drawing shows its base, finished state.
 */
import { createContext, useContext, type ReactNode, type SVGProps } from "react";

export const PlayContext = createContext(true);

const INK = "#e9e6dd";
const DIM = "rgba(233,230,221,.55)";
const FAINT = "rgba(233,230,221,.22)";
const GHOST = "rgba(233,230,221,.08)";
const SUN = "#ffd43b";
const EMBER = "#ee5524";
const BG = "#0c0d10";
const MONO = { fontFamily: "var(--font-geist-mono), ui-monospace, monospace", letterSpacing: ".06em" } as const;

const usePlay = () => useContext(PlayContext);

/** Point at parameter k (0–1) along a chain of cubic Béziers given as [p0,c1,c2,p1] segments. */
function onCurve(segs: number[][][], k: number) {
  const n = segs.length;
  const i = Math.min(n - 1, Math.floor(k * n));
  const t = k * n - i;
  const [a, b, c, d] = segs[i];
  const u = 1 - t;
  return [0, 1].map((j) => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * d[j]);
}

/* ---------- animation helpers (rendered only while playing) ---------- */
function An(p: SVGProps<SVGAnimateElement>) {
  return useContext(PlayContext) ? <animate repeatCount="indefinite" {...p} /> : null;
}
function AnT(p: SVGProps<SVGAnimateTransformElement> & { type: string }) {
  return useContext(PlayContext) ? <animateTransform attributeName="transform" repeatCount="indefinite" {...p} /> : null;
}
function AnM(p: SVGProps<SVGAnimateMotionElement>) {
  return useContext(PlayContext) ? <animateMotion repeatCount="indefinite" {...p} /> : null;
}
/** Fade in at `on`, out at `off` (fractions of the loop). */
function Show({ dur, on, off = 0.92 }: { dur: string; on: number; off?: number }) {
  return <An attributeName="opacity" dur={dur} values="0;0;1;1;0;0" keyTimes={`0;${on};${Math.min(on + 0.03, off - 0.01)};${off};${Math.min(off + 0.05, 0.99)};1`} />;
}

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 300 180" className="block h-auto w-full" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

function T({ x, y, children, fill = DIM, anchor = "start", size = 8 }: { x: number; y: number; children: ReactNode; fill?: string; anchor?: "start" | "middle" | "end"; size?: number }) {
  return (
    <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} style={MONO}>
      {children}
    </text>
  );
}

/** Small circled callout number, drawing-sheet style. */
function Callout({ x, y, n }: { x: number; y: number; n: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={6} fill={BG} stroke={INK} strokeWidth={0.8} />
      <text x={x} y={y + 2.6} fill={INK} fontSize={7} textAnchor="middle" style={MONO}>
        {n}
      </text>
    </g>
  );
}

function Hatch({ x1, x2, y, n = 14 }: { x1: number; x2: number; y: number; n?: number }) {
  const step = (x2 - x1) / n;
  return (
    <g stroke={FAINT} strokeWidth={0.7}>
      <line x1={x1} x2={x2} y1={y} y2={y} stroke={DIM} strokeWidth={1} />
      {Array.from({ length: n }).map((_, i) => (
        <line key={i} x1={x1 + i * step + step} y1={y} x2={x1 + i * step} y2={y + 6} />
      ))}
    </g>
  );
}

/* ============================ 01 · visual observations ============================ */
export function VisualGraphic() {
  const D = "6s";
  return (
    <Frame label="A head-mounted camera and an external camera both observing an object on a table, with a strip of recorded frames.">
      <Hatch x1={70} x2={250} y={132} />
      {/* object */}
      <path d="M150 110 h22 v22 h-22 Z M150 110 l8 -7 h22 l-8 7 M172 132 l8 -7 v-22" fill="none" stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
      {/* egocentric camera on a head */}
      <circle cx={84} cy={50} r={13} fill="none" stroke={INK} strokeWidth={1.1} />
      <path d="M78 63 C 76 74, 70 80, 62 84" fill="none" stroke={DIM} />
      <rect x={92} y={40} width={11} height={8} rx={1.5} fill={BG} stroke={INK} strokeWidth={1} />
      <polygon points="103,44 136,132 176,108" fill={EMBER} opacity={0.08}>
        <An attributeName="opacity" dur={D} values="0.04;0.16;0.04;0.04" keyTimes="0;0.25;0.5;1" />
      </polygon>
      <path d="M103 44 L136 132 M103 44 L176 108" stroke={EMBER} strokeWidth={0.8} strokeDasharray="3 3" />
      <T x={70} y={30}>EGO</T>
      {/* external camera on a tripod */}
      <rect x={232} y={50} width={22} height={13} rx={2} fill={BG} stroke={INK} strokeWidth={1} />
      <path d="M232 53 l-6 -2 v11 l6 -2" fill="none" stroke={INK} strokeWidth={1} />
      <path d="M243 63 L236 132 M243 63 L250 132 M243 63 V 132" stroke={DIM} strokeWidth={0.8} />
      <polygon points="226,57 150,110 180,132" fill={SUN} opacity={0.05}>
        <An attributeName="opacity" dur={D} values="0.03;0.03;0.12;0.03" keyTimes="0;0.5;0.75;1" />
      </polygon>
      <path d="M226 57 L150 110 M226 57 L180 132" stroke={SUN} strokeWidth={0.7} strokeDasharray="3 3" opacity={0.7} />
      <T x={256} y={44} anchor="end">EXT</T>
      {/* recorded frames */}
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={76 + i * 15} y={150} width={12} height={9} fill="none" stroke={FAINT} strokeWidth={0.7} />
      ))}
      <rect x={76} y={150} width={12} height={9} fill={EMBER} opacity={0.5}>
        <An attributeName="x" dur={D} calcMode="discrete" values={Array.from({ length: 10 }, (_, i) => 76 + i * 15).join(";")} />
      </rect>
      <circle cx={30} cy={28} r={2.5} fill={EMBER}>
        <An attributeName="opacity" dur="1.2s" values="1;0.15;1" />
      </circle>
      <T x={37} y={30.5} fill={EMBER}>REC</T>
      <T x={236} y={157}>30 HZ</T>
    </Frame>
  );
}

/* ============================ 02 · depth & scene geometry ============================ */
export function DepthGraphic() {
  const D = "5s";
  const scanT = (x: number) => ((x - 60) / 215) * 0.8;
  const dots: [number, number][] = [
    [92, 108], [104, 106], [116, 110], [160, 92], [170, 90], [180, 94], [224, 76], [238, 72], [252, 76], [262, 80],
  ];
  return (
    <Frame label="A depth sensor scanning boxes at three distances, with surface points and measured distances.">
      <Hatch x1={30} x2={280} y={136} n={20} />
      {/* sensor */}
      <rect x={24} y={78} width={18} height={20} rx={2} fill={BG} stroke={INK} strokeWidth={1} />
      <circle cx={33} cy={88} r={3.5} fill="none" stroke={INK} strokeWidth={0.9} />
      {/* objects at three depths */}
      <path d="M88 112 h30 v24 h-30 Z M88 112 l6 -6 h30 l-6 6 M118 136 l6 -6 v-24" fill="none" stroke={INK} strokeWidth={1} strokeLinejoin="round" />
      <path d="M156 96 v40 M186 96 v40" stroke={INK} strokeWidth={1} />
      <ellipse cx={171} cy={96} rx={15} ry={5} fill="none" stroke={INK} strokeWidth={1} />
      <path d="M156 136 a15 5 0 0 0 30 0" fill="none" stroke={INK} strokeWidth={1} />
      <path d="M220 80 h40 v56 h-40 Z M220 80 l7 -7 h40 l-7 7 M260 136 l7 -7 v-56" fill="none" stroke={INK} strokeWidth={1} strokeLinejoin="round" />
      {/* rays */}
      <path d="M42 86 L94 106 M42 86 L171 91 M42 86 L227 73" stroke={FAINT} strokeWidth={0.7} strokeDasharray="2 3" />
      {/* scan plane */}
      <line x1={60} x2={60} y1={40} y2={136} stroke={EMBER} strokeWidth={1}>
        <An attributeName="x1" dur={D} values="60;275;275" keyTimes="0;0.8;1" />
        <An attributeName="x2" dur={D} values="60;275;275" keyTimes="0;0.8;1" />
        <An attributeName="opacity" dur={D} values="1;1;0;0" keyTimes="0;0.8;0.84;1" />
      </line>
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.6} fill={EMBER}>
          <Show dur={D} on={scanT(x)} />
        </circle>
      ))}
      {/* distances */}
      <g stroke={DIM} strokeWidth={0.7}>
        <line x1={33} x2={240} y1={156} y2={156} />
        {[33, 103, 171, 240].map((x) => (
          <line key={x} x1={x} x2={x} y1={152} y2={160} />
        ))}
      </g>
      <T x={68} y={152} anchor="middle">0.6</T>
      <T x={137} y={152} anchor="middle">1.1</T>
      <T x={205} y={152} anchor="middle">1.7 M</T>
      <T x={276} y={30} anchor="end">Z-SCAN · 640×480</T>
      <Callout x={33} y={60} n="1" />
    </Frame>
  );
}

/* ============================ 03 · object tracking & pose ============================ */
const TRACK = "M40 132 C 90 132, 96 56, 146 56 C 196 56, 206 126, 264 70";
const TRACK_SEGS = [
  [[40, 132], [90, 132], [96, 56], [146, 56]],
  [[146, 56], [196, 56], [206, 126], [264, 70]],
];
export function TrackingGraphic() {
  const D = "6s";
  const play = usePlay();
  const [sx, sy] = onCurve(TRACK_SEGS, 0.7);
  const still = play ? undefined : `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`;
  return (
    <Frame label="A tracked object moving along a trajectory with its bounding box and orientation axes.">
      <path d={TRACK} fill="none" stroke={FAINT} strokeWidth={0.9} strokeDasharray="3 4" />
      {[0.12, 0.3, 0.5, 0.7, 0.88].map((k) => {
        const [x, y] = onCurve(TRACK_SEGS, k);
        return <circle key={k} cx={x} cy={y} r={1.8} fill={DIM} />;
      })}
      {/* object, rotating with its heading */}
      <g transform={still}>
        <AnM dur={D} path={TRACK} rotate="auto" keyPoints="0;1;1" keyTimes="0;0.85;1" calcMode="linear" />
        <rect x={-8} y={-8} width={16} height={16} rx={2} fill={BG} stroke={INK} strokeWidth={1.1} />
        <path d="M-14 -10 v-4 h4 M10 -14 h4 v4 M14 10 v4 h-4 M-10 14 h-4 v-4" fill="none" stroke={EMBER} strokeWidth={1.2} />
        <line x1={0} y1={0} x2={18} y2={0} stroke={EMBER} strokeWidth={1.1} />
        <line x1={0} y1={0} x2={0} y2={-18} stroke={SUN} strokeWidth={1.1} />
        <circle r={1.6} fill={INK} />
      </g>
      {/* label riding along, upright */}
      <g transform={still}>
        <AnM dur={D} path={TRACK} keyPoints="0;1;1" keyTimes="0;0.85;1" calcMode="linear" />
        <T x={14} y={-20} fill={EMBER}>
          ID 04
        </T>
      </g>
      <T x={40} y={150} anchor="middle">t0</T>
      <T x={264} y={58} anchor="middle">tn</T>
      <T x={24} y={30}>6-DOF POSE · 30 HZ</T>
      <T x={276} y={160} anchor="end">x 0.42 · y 0.18 · θ 32°</T>
    </Frame>
  );
}

/* ============================ 04 · hand & body pose ============================ */
function Finger({ bx, by, spread, l, curl, D }: { bx: number; by: number; spread: number; l: [number, number, number]; curl: number; D: string }) {
  const j1 = by - l[0];
  const j2 = j1 - l[1];
  const tip = j2 - l[2];
  const rot = (a: number, cy: number) => `0 ${bx} ${cy};${a} ${bx} ${cy};${a} ${bx} ${cy};0 ${bx} ${cy};0 ${bx} ${cy}`;
  const kt = "0;0.35;0.6;0.9;1";
  return (
    <g transform={`rotate(${spread} ${bx} ${by})`}>
      <g>
        <AnT type="rotate" dur={D} values={rot(curl * 0.6, by)} keyTimes={kt} />
        <line x1={bx} y1={by} x2={bx} y2={j1} stroke={INK} strokeWidth={1.1} />
        <g>
          <AnT type="rotate" dur={D} values={rot(curl, j1)} keyTimes={kt} />
          <line x1={bx} y1={j1} x2={bx} y2={j2} stroke={INK} strokeWidth={1.1} />
          <g>
            <AnT type="rotate" dur={D} values={rot(curl * 0.8, j2)} keyTimes={kt} />
            <line x1={bx} y1={j2} x2={bx} y2={tip} stroke={INK} strokeWidth={1.1} />
            <circle cx={bx} cy={tip} r={2} fill={EMBER} />
          </g>
          <circle cx={bx} cy={j2} r={1.9} fill={BG} stroke={INK} strokeWidth={0.8} />
        </g>
        <circle cx={bx} cy={j1} r={1.9} fill={BG} stroke={INK} strokeWidth={0.8} />
      </g>
      <circle cx={bx} cy={by} r={2} fill={BG} stroke={INK} strokeWidth={0.9} />
    </g>
  );
}

export function HandGraphic() {
  const D = "4s";
  const fingers = [
    { bx: 98, by: 116, spread: -12, l: [18, 12, 10] as [number, number, number] },
    { bx: 110, by: 112, spread: -3, l: [20, 13, 10] as [number, number, number] },
    { bx: 122, by: 113, spread: 5, l: [18, 12, 9] as [number, number, number] },
    { bx: 133, by: 118, spread: 14, l: [14, 10, 8] as [number, number, number] },
  ];
  return (
    <Frame label="A 21-keypoint hand skeleton closing into a grasp, and a body skeleton reaching.">
      {/* palm */}
      <path d="M112 156 L98 116 L110 112 L122 113 L133 118 L128 152 Z" fill="rgba(233,230,221,.03)" stroke={FAINT} strokeWidth={0.8} />
      <path d="M112 156 L98 116 M112 156 L110 112 M112 156 L122 113 M112 156 L133 118" stroke={FAINT} strokeWidth={0.7} />
      {fingers.map((f, i) => (
        <Finger key={i} {...f} curl={34 + i * 4} D={D} />
      ))}
      {/* thumb */}
      <Finger bx={100} by={140} spread={-62} l={[14, 11, 9]} curl={30} D={D} />
      <circle cx={112} cy={156} r={2.6} fill={EMBER} />
      <T x={60} y={28}>21 KEYPOINTS</T>
      <T x={60} y={168}>MCP 42° · PIP 61°</T>
      {/* body */}
      <g stroke={INK} strokeWidth={1.1} fill="none" strokeLinecap="round">
        <circle cx={226} cy={46} r={8} />
        <path d="M226 54 V 104 M226 104 L216 144 M226 104 L238 144 M226 66 L212 92 L208 116" />
        <g>
          <AnT type="rotate" dur={D} values="0 226 66;-58 226 66;-58 226 66;0 226 66;0 226 66" keyTimes="0;0.35;0.6;0.9;1" />
          <line x1={226} y1={66} x2={244} y2={88} />
          <g>
            <AnT type="rotate" dur={D} values="0 244 88;-40 244 88;-40 244 88;0 244 88;0 244 88" keyTimes="0;0.35;0.6;0.9;1" />
            <line x1={244} y1={88} x2={252} y2={112} />
            <circle cx={252} cy={112} r={2.2} fill={EMBER} stroke="none" />
          </g>
          <circle cx={244} cy={88} r={2} fill={BG} strokeWidth={0.8} />
        </g>
      </g>
      {[[226, 66], [226, 104], [212, 92], [216, 144], [238, 144]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2} fill={BG} stroke={INK} strokeWidth={0.8} />
      ))}
      <T x={274} y={168} anchor="end">BODY · 17 J</T>
    </Frame>
  );
}

/* ============================ 05 · robot states & actions ============================ */
export function RobotStateGraphic() {
  const D = "6s";
  const kt = "0;0.3;0.5;0.8;1";
  // traces scroll left; each wave is drawn two periods wide
  const wave = (y: number, a: number) => {
    let d = `M160 ${y}`;
    for (let i = 0; i <= 80; i++) {
      const x = 160 + i * 4;
      d += ` L${x} ${(y + Math.sin((i / 32) * Math.PI * 2) * a).toFixed(1)}`;
    }
    return d;
  };
  const grip = "M160 132 h24 v-10 h40 v10 h24 v-10 h40 v10 h24 v-10 h40 v10 h24";
  return (
    <Frame label="A two-link robot arm moving while its joint positions and gripper state are plotted over time.">
      <Hatch x1={30} x2={130} y={150} n={8} />
      <rect x={52} y={136} width={28} height={14} fill={BG} stroke={INK} strokeWidth={1} />
      <g>
        <AnT type="rotate" dur={D} values="-18 66 130;14 66 130;14 66 130;-18 66 130;-18 66 130" keyTimes={kt} />
        <line x1={66} y1={130} x2={66} y2={82} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
        <line x1={66} y1={130} x2={66} y2={82} stroke={BG} strokeWidth={2.6} strokeLinecap="round" />
        <g>
          <AnT type="rotate" dur={D} values="52 66 82;84 66 82;84 66 82;52 66 82;52 66 82" keyTimes={kt} />
          <line x1={66} y1={82} x2={66} y2={44} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <line x1={66} y1={82} x2={66} y2={44} stroke={BG} strokeWidth={1.8} strokeLinecap="round" />
          <path d="M58 44 h16" stroke={INK} strokeWidth={1.4} />
          <line x1={59} x2={59} y1={44} y2={34} stroke={EMBER} strokeWidth={1.6}>
            <AnT type="translate" dur={D} values="0 0;0 0;4 0;4 0;0 0" keyTimes="0;0.3;0.38;0.8;0.9" />
          </line>
          <line x1={73} x2={73} y1={44} y2={34} stroke={EMBER} strokeWidth={1.6}>
            <AnT type="translate" dur={D} values="0 0;0 0;-4 0;-4 0;0 0" keyTimes="0;0.3;0.38;0.8;0.9" />
          </line>
          <circle cx={66} cy={82} r={3.4} fill={BG} stroke={EMBER} strokeWidth={1.1} />
        </g>
        <circle cx={66} cy={130} r={3.6} fill={BG} stroke={EMBER} strokeWidth={1.1} />
      </g>
      <T x={78} y={134}>q1</T>
      <T x={24} y={28}>JOINTS · GRIPPER · u[t]</T>
      {/* traces */}
      <clipPath id="rs-clip">
        <rect x={160} y={36} width={118} height={110} />
      </clipPath>
      <rect x={160} y={36} width={118} height={110} fill="none" stroke={GHOST} />
      <g clipPath="url(#rs-clip)">
        <g>
          <AnT type="translate" dur="4s" values="0 0;-128 0" calcMode="linear" />
          <path d={wave(62, 12)} fill="none" stroke={INK} strokeWidth={1} />
          <path d={wave(96, 8)} fill="none" stroke={EMBER} strokeWidth={1} transform="translate(-32 0)" />
          <path d={grip} fill="none" stroke={SUN} strokeWidth={1} />
        </g>
      </g>
      <T x={154} y={64} anchor="end">q1</T>
      <T x={154} y={98} anchor="end">q2</T>
      <T x={154} y={130} anchor="end">grip</T>
      <T x={278} y={162} anchor="end">50 HZ · 7 DOF</T>
    </Frame>
  );
}

/* ============================ 06 · temporal action segmentation ============================ */
export function SegmentationGraphic() {
  const D = "8s";
  const X0 = 30;
  const X1 = 270;
  const segs = [
    { a: 30, b: 92, label: "REACH" },
    { a: 92, b: 140, label: "GRASP" },
    { a: 140, b: 216, label: "INSERT" },
    { a: 216, b: 270, label: "RELEASE" },
  ];
  const t = (x: number) => +(((x - X0) / (X1 - X0)) * 0.9).toFixed(3);
  return (
    <Frame label="A continuous motion signal divided into reach, grasp, insert and release segments, with a playhead sweeping across.">
      <T x={X0} y={28}>|v| HAND</T>
      <path
        d="M30 96 C 44 96, 50 52, 64 52 C 78 52, 82 92, 92 94 C 100 96, 104 86, 112 86 C 122 86, 128 96, 140 96 C 150 96, 156 70, 168 72 C 182 74, 186 88, 198 80 C 208 74, 210 96, 216 96 C 228 96, 236 62, 248 64 C 260 66, 262 96, 270 96"
        fill="none"
        stroke={INK}
        strokeWidth={1.1}
      />
      <line x1={X0} x2={X1} y1={100} y2={100} stroke={FAINT} strokeWidth={0.7} />
      {segs.map((s, i) => (
        <g key={s.label}>
          <rect x={s.a + 1} y={112} width={s.b - s.a - 2} height={16} fill={i % 2 ? SUN : EMBER} opacity={0.14}>
            <An attributeName="opacity" dur={D} calcMode="discrete" values={i === 0 ? "0.6;0.14" : "0.14;0.6;0.14"} keyTimes={i === 0 ? `0;${t(s.b)}` : `0;${t(s.a)};${t(s.b)}`} />
          </rect>
          <line x1={s.a} x2={s.a} y1={40} y2={132} stroke={FAINT} strokeWidth={0.6} strokeDasharray="2 3" />
          <T x={(s.a + s.b) / 2} y={144} anchor="middle" fill={INK}>
            {s.label}
          </T>
          <T x={(s.a + s.b) / 2} y={124} anchor="middle" fill={INK} size={6.5}>
            {`A${i + 1}`}
          </T>
        </g>
      ))}
      <line x1={X1} x2={X1} y1={40} y2={132} stroke={FAINT} strokeWidth={0.6} strokeDasharray="2 3" />
      {/* playhead */}
      <g>
        <AnT type="translate" dur={D} values={`0 0;${X1 - X0} 0;${X1 - X0} 0`} keyTimes="0;0.9;1" />
        <line x1={X0} x2={X0} y1={36} y2={132} stroke={EMBER} strokeWidth={1.2} />
        <path d={`M${X0 - 4} 36 h8 l-4 5 Z`} fill={EMBER} />
      </g>
      <T x={X1} y={164} anchor="end">t 0.00 — 6.40 s</T>
    </Frame>
  );
}

/* ============================ 07 · contact & force ============================ */
export function ForceGraphic() {
  const D = "4s";
  const kt = "0;0.28;0.72;0.92;1";
  return (
    <Frame label="Gripper fingers closing on an object, with contact patches, force arrows and a pressure distribution.">
      <line x1={150} x2={150} y1={14} y2={36} stroke={INK} strokeWidth={1.2} />
      <rect x={96} y={36} width={108} height={10} rx={1.5} fill={BG} stroke={INK} strokeWidth={1} />
      {/* object */}
      <rect x={134} y={66} width={32} height={58} rx={9} fill="rgba(233,230,221,.04)" stroke={INK} strokeWidth={1.1} />
      <line x1={150} x2={150} y1={72} y2={118} stroke={GHOST} />
      {/* fingers */}
      <g>
        <AnT type="translate" dur={D} values="0 0;16 0;16 0;0 0;0 0" keyTimes={kt} />
        <rect x={108} y={46} width={10} height={70} fill={BG} stroke={INK} strokeWidth={1} />
      </g>
      <g>
        <AnT type="translate" dur={D} values="0 0;-16 0;-16 0;0 0;0 0" keyTimes={kt} />
        <rect x={182} y={46} width={10} height={70} fill={BG} stroke={INK} strokeWidth={1} />
      </g>
      {/* contact patches + force arrows */}
      <g>
        <Show dur={D} on={0.28} off={0.72} />
        <ellipse cx={134} cy={94} rx={2.4} ry={10} fill={EMBER} opacity={0.8} />
        <ellipse cx={166} cy={94} rx={2.4} ry={10} fill={EMBER} opacity={0.8} />
        <path d="M78 94 H 100 M95 89 l6 5 l-6 5" fill="none" stroke={EMBER} strokeWidth={1.2} />
        <path d="M222 94 H 200 M205 89 l-6 5 l6 5" fill="none" stroke={EMBER} strokeWidth={1.2} />
        <T x={70} y={86} fill={EMBER}>F</T>
        <T x={226} y={86} fill={EMBER}>F</T>
      </g>
      {/* pressure distribution */}
      <line x1={84} x2={216} y1={160} y2={160} stroke={FAINT} strokeWidth={0.8} />
      <path d="M84 160 C 120 160, 136 160, 150 160 C 164 160, 180 160, 216 160" fill="none" stroke={EMBER} strokeWidth={1.2}>
        <An
          attributeName="d"
          dur={D}
          keyTimes={kt}
          values={[
            "M84 160 C 120 160, 136 160, 150 160 C 164 160, 180 160, 216 160",
            "M84 160 C 120 160, 136 134, 150 134 C 164 134, 180 160, 216 160",
            "M84 160 C 120 160, 136 134, 150 134 C 164 134, 180 160, 216 160",
            "M84 160 C 120 160, 136 160, 150 160 C 164 160, 180 160, 216 160",
            "M84 160 C 120 160, 136 160, 150 160 C 164 160, 180 160, 216 160",
          ].join(";")}
        />
      </path>
      <T x={222} y={163}>P(x)</T>
      <T x={276} y={28} anchor="end">F 2.6 N · δ 0.8 MM</T>
      <Callout x={36} y={94} n="1" />
      <line x1={42} x2={66} y1={94} y2={94} stroke={FAINT} strokeWidth={0.7} />
    </Frame>
  );
}

/* ============================ 08 · physical state transitions ============================ */
export function TransitionGraphic() {
  const D = "6s";
  const kt = "0;0.15;0.45;0.58;0.92;1";
  return (
    <Frame label="A block pushed along a table until it falls off the edge and lands tipped on the floor: the state before and after.">
      <Hatch x1={30} x2={196} y={120} n={12} />
      <line x1={196} x2={196} y1={120} y2={156} stroke={DIM} />
      <Hatch x1={196} x2={280} y={156} n={7} />
      {/* initial state ghost */}
      <rect x={110} y={100} width={20} height={20} fill="none" stroke={FAINT} strokeDasharray="2 2" />
      <T x={120} y={92} anchor="middle" fill={FAINT}>S₀</T>
      {/* trajectory */}
      <path d="M186 100 C 214 100, 224 118, 232 136" fill="none" stroke={EMBER} strokeWidth={0.8} strokeDasharray="2 3" />
      {/* pusher */}
      <g>
        <AnT type="translate" dur={D} values="0 0;0 0;66 0;20 0;0 0;0 0" keyTimes={kt} />
        <rect x={60} y={104} width={48} height={8} rx={1.5} fill={BG} stroke={INK} strokeWidth={1} />
        <rect x={52} y={100} width={8} height={16} fill={BG} stroke={INK} strokeWidth={1} />
      </g>
      {/* block */}
      <g>
        <AnT type="translate" dur={D} values="0 0;0 0;66 0;112 36;112 36;0 0" keyTimes={kt} />
        <g>
          <AnT type="rotate" dur={D} values="0 120 110;0 120 110;0 120 110;90 120 110;90 120 110;0 120 110" keyTimes={kt} />
          <rect x={110} y={100} width={20} height={20} fill="rgba(238,85,36,.12)" stroke={INK} strokeWidth={1.1} />
          <line x1={110} y1={100} x2={130} y2={120} stroke={EMBER} strokeWidth={0.8} />
        </g>
        <An attributeName="opacity" dur={D} values="1;1;1;1;0;1" keyTimes="0;0.15;0.45;0.58;0.96;1" />
      </g>
      {/* state readout */}
      <g>
        <An attributeName="opacity" dur={D} calcMode="discrete" values="1;0;1" keyTimes="0;0.58;0.98" />
        <T x={24} y={28}>STATE · ON TABLE · UPRIGHT</T>
      </g>
      <g opacity={0}>
        <An attributeName="opacity" dur={D} calcMode="discrete" values="0;1;0" keyTimes="0;0.58;0.98" />
        <T x={24} y={28} fill={EMBER}>STATE · ON FLOOR · TIPPED 90°</T>
      </g>
      <T x={232} y={172} anchor="middle">S₁</T>
      <T x={276} y={60} anchor="end">Δz −0.36 · Δθ 90°</T>
    </Frame>
  );
}

/* ============================ 09 · task progress & outcomes ============================ */
export function ProgressGraphic() {
  const D = "7s";
  const CURVE = "M40 150 C 64 148, 76 124, 96 120 S 124 116, 136 102 C 148 88, 160 84, 180 82 S 206 62, 222 52 L 262 48";
  const ms = [
    { x: 96, y: 120, label: "GRASP", at: 0.2 },
    { x: 180, y: 82, label: "ALIGN", at: 0.48 },
    { x: 222, y: 52, label: "INSERT", at: 0.64 },
  ];
  return (
    <Frame label="A task progress curve rising through milestones to a successful completion.">
      <line x1={40} x2={270} y1={150} y2={150} stroke={DIM} strokeWidth={0.8} />
      <line x1={40} x2={40} y1={150} y2={34} stroke={DIM} strokeWidth={0.8} />
      <line x1={40} x2={270} y1={48} y2={48} stroke={FAINT} strokeWidth={0.7} strokeDasharray="3 3" />
      <T x={44} y={42}>COMPLETE</T>
      <T x={34} y={152} anchor="end">0</T>
      <T x={34} y={51} anchor="end">1</T>
      <path d={CURVE} fill="none" stroke={INK} strokeWidth={1.4} pathLength={1} strokeDasharray="1 1">
        <An attributeName="stroke-dashoffset" dur={D} values="1;1;0;0;1" keyTimes="0;0.04;0.76;0.94;1" />
      </path>
      {ms.map((m) => (
        <g key={m.label}>
          <path d={`M${m.x} ${m.y - 5} l5 5 l-5 5 l-5 -5 Z`} fill={BG} stroke={DIM} strokeWidth={0.9} />
          <path d={`M${m.x} ${m.y - 5} l5 5 l-5 5 l-5 -5 Z`} fill={EMBER}>
            <Show dur={D} on={m.at} off={0.94} />
          </path>
          <T x={m.x} y={m.y + 18} anchor="middle">
            {m.label}
          </T>
        </g>
      ))}
      <g>
        <Show dur={D} on={0.76} off={0.94} />
        <circle cx={262} cy={48} r={6} fill={BG} stroke={SUN} strokeWidth={1.2} />
        <path d="M259 48 l2.2 2.4 l4 -4.6" fill="none" stroke={SUN} strokeWidth={1.2} />
        <T x={268} y={70} anchor="end" fill={SUN}>
          ✓ SUCCESS · r 1.0
        </T>
      </g>
      <T x={270} y={164} anchor="end">t →</T>
    </Frame>
  );
}

/* ============================ 10 · failure events ============================ */
export function FailureGraphic() {
  const D = "5s";
  return (
    <Frame label="A gripper carrying an object along a rail; the object slips out and falls, and the failure is flagged on the timeline.">
      <line x1={30} x2={270} y1={30} y2={30} stroke={DIM} />
      <T x={30} y={22}>CARRY · EP 0381</T>
      <g>
        <AnT type="translate" dur={D} values="0 0;140 0;140 0;0 0" keyTimes="0;0.6;0.95;1" />
        <rect x={52} y={26} width={24} height={9} fill={BG} stroke={INK} strokeWidth={1} />
        <line x1={64} x2={64} y1={35} y2={52} stroke={INK} strokeWidth={1.2} />
        <path d="M50 52 h28 M52 52 v26 M76 52 v26" fill="none" stroke={INK} strokeWidth={1.3} />
      </g>
      {/* object: carried, then slips at 0.34 and falls */}
      <g>
        <AnT type="translate" dur={D} values="0 0;80 0;96 60;96 60;0 0" keyTimes="0;0.34;0.5;0.95;1" />
        <g>
          <AnT type="rotate" dur={D} values="0 64 72;0 64 72;64 64 72;64 64 72;0 64 72" keyTimes="0;0.34;0.5;0.95;1" />
          <rect x={56} y={58} width={16} height={28} rx={2} fill="rgba(233,230,221,.05)" stroke={INK} strokeWidth={1.1} />
          <line x1={56} x2={72} y1={64} y2={64} stroke={FAINT} />
        </g>
        <An attributeName="opacity" dur={D} values="1;1;1;0;1" keyTimes="0;0.5;0.9;0.95;1" />
      </g>
      <Hatch x1={30} x2={270} y={148} n={18} />
      {/* slip flash + impact */}
      <g>
        <Show dur={D} on={0.34} off={0.9} />
        <T x={150} y={62} fill={EMBER}>✕ SLIP</T>
      </g>
      <g stroke={EMBER} strokeWidth={1}>
        <Show dur={D} on={0.5} off={0.9} />
        <path d="M150 140 l-8 -8 M160 138 v-11 M170 140 l8 -8 M140 146 h-8 M180 146 h8" />
      </g>
      {/* timeline with event flag */}
      <line x1={30} x2={270} y1={168} y2={168} stroke={FAINT} />
      <circle cx={30} cy={168} r={2} fill={INK}>
        <An attributeName="cx" dur={D} values="30;270;270" keyTimes="0;0.9;1" />
      </circle>
      <g>
        <Show dur={D} on={0.34} off={0.9} />
        <path d="M121 168 V 156 h10 l-3 3 l3 3 h-10" fill={EMBER} stroke={EMBER} strokeWidth={0.8} />
      </g>
    </Frame>
  );
}

/* ============================ 11 · corrective & recovery actions ============================ */
export function RecoveryGraphic() {
  const D = "7s";
  const kt = "0;0.22;0.32;0.44;0.56;0.7;0.92;1";
  const vals = "0 0;68 56;68 56;60 26;90 26;90 78;90 78;0 0";
  return (
    <Frame label="A peg approaches a hole misaligned, makes contact beside it, backs off, realigns and inserts.">
      {/* surface with hole */}
      <path d="M40 130 H 172 V 156 H 188 V 130 H 270" fill="none" stroke={INK} strokeWidth={1.1} />
      <g stroke={FAINT} strokeWidth={0.7}>
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={i} x1={44 + i * 12} y1={136} x2={52 + i * 12} y2={130} />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={i} x1={192 + i * 12} y1={136} x2={200 + i * 12} y2={130} />
        ))}
      </g>
      {/* traces: wrong approach, correction */}
      <path d="M90 74 L158 130" stroke={EMBER} strokeWidth={0.8} strokeDasharray="3 3" />
      <path d="M158 130 L150 100 L180 100 L180 152" fill="none" stroke={SUN} strokeWidth={0.8} strokeDasharray="2 3" />
      {/* peg (local: centred on x=90, bottom at y=74) */}
      <g>
        <AnT type="translate" dur={D} values={vals} keyTimes={kt} />
        <rect x={84} y={40} width={12} height={34} fill={BG} stroke={INK} strokeWidth={1.1} />
        <line x1={90} x2={90} y1={22} y2={40} stroke={DIM} />
      </g>
      <g>
        <Show dur={D} on={0.22} off={0.44} />
        <T x={96} y={150} fill={EMBER}>✕ CONTACT</T>
      </g>
      <g>
        <Show dur={D} on={0.44} off={0.7} />
        <T x={210} y={96} fill={SUN}>REALIGN Δx 22 MM</T>
      </g>
      <g>
        <Show dur={D} on={0.7} off={0.92} />
        <T x={210} y={96} fill={SUN}>✓ INSERTED</T>
      </g>
      <T x={24} y={28}>PEG-IN-HOLE · RETRY 1</T>
      <T x={276} y={170} anchor="end">TOL ±1.5 MM</T>
    </Frame>
  );
}

/* ============================ 12 · alternative action outcomes ============================ */
const ALTS = [
  { d: "M78 100 C 120 98, 170 74, 214 60", label: "μ 0.3 · p .62", lx: 190, ly: 56, anchor: "end" as const, color: SUN, end: [214, 60] },
  { d: "M78 100 C 130 104, 200 120, 286 132", label: "μ 0.5 · p .27", lx: 264, ly: 112, anchor: "end" as const, color: EMBER, end: [286, 132] },
  { d: "M78 100 C 108 110, 136 140, 154 156 L 206 132", label: "μ 0.8 · p .11", lx: 214, ly: 142, anchor: "start" as const, color: INK, end: [206, 132] },
];
export function AlternativesGraphic() {
  const D = "5s";
  const play = usePlay();
  return (
    <Frame label="The same push repeated under three surface conditions sends the ball to three different outcomes.">
      {/* table, top view */}
      <rect x={34} y={40} width={236} height={116} fill="none" stroke={DIM} strokeWidth={0.9} />
      <rect x={198} y={44} width={32} height={30} fill="none" stroke={SUN} strokeWidth={0.8} strokeDasharray="3 2" />
      <T x={200} y={84} fill={SUN} size={6.5}>TARGET</T>
      {/* pusher */}
      <g>
        <AnT type="translate" dur={D} values="0 0;14 0;14 0;0 0;0 0" keyTimes="0;0.1;0.2;0.3;1" />
        <rect x={44} y={92} width={22} height={16} rx={2} fill={BG} stroke={INK} strokeWidth={1} />
      </g>
      {ALTS.map((a, i) => (
        <g key={i}>
          <path d={a.d} fill="none" stroke={a.color} strokeWidth={0.8} strokeDasharray="3 3" opacity={0.7} />
          <circle r={4.5} fill={BG} stroke={a.color} strokeWidth={1.1} transform={play ? undefined : `translate(${a.end[0]} ${a.end[1]})`}>
            <AnM dur={D} path={a.d} keyPoints="0;0;1;1" keyTimes="0;0.1;0.6;1" calcMode="linear" />
            <An attributeName="opacity" dur={D} values="1;1;0;0" keyTimes="0;0.9;0.98;1" />
          </circle>
          <T x={a.lx} y={a.ly} anchor={a.anchor} fill={a.color}>
            {a.label}
          </T>
        </g>
      ))}
      <T x={24} y={28}>SAME ACTION · VARIED CONDITIONS</T>
      <T x={34} y={170}>N 3 · CONSEQUENCE-AWARE</T>
    </Frame>
  );
}
