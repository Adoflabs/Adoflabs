/* Industrial manipulator, side 3/4 view. Original Adoflabs drawing: a data-capture arm
   with a wrist camera, a force/torque ring at the wrist and tactile finger pads. */
import { LAYER_COPY, type PartDef, type Robot } from "./parts";
import {
  ACCENT,
  Bolt,
  CREVICE,
  Drum,
  FACE_LIGHT,
  INK,
  INK_FAINT,
  INK_SOFT,
  Ink,
  type P,
  Seam,
  Slash,
  Solid,
  Vents,
  add,
  along,
  link,
  mul,
  norm,
  pathOf,
  perp,
  roundRect,
  sub,
} from "./sketch";

/* ---------- key joints (assembled pose) ---------- */
export const SHOULDER: P = [516, 402];
export const ELBOW: P = [574, 212];
export const WRIST: P = [338, 262];
export const FORE_U = norm(sub(WRIST, [566, 206])); // forearm axis, elbow → wrist
const UPPER_U = norm(sub(ELBOW, SHOULDER));

/* ---------- 01 · base ---------- */
export function Base() {
  return (
    <g>
      <Solid p={roundRect(380, 566, 300, 18, 3)} />
      <Solid p={roundRect(398, 552, 264, 14, 3)} />
      <Solid p={roundRect(410, 420, 236, 132, 20)}>
        <Seam p={[[482, 432], [482, 546]]} />
        <Seam p={[[566, 432], [566, 546]]} />
        <Seam p={[[416, 516], [640, 516]]} color={INK_FAINT} />
        <Seam p={[[420, 528], [470, 528]]} color={INK_FAINT} />
        <Vents x={424} y={446} />
        <Vents x={498} y={446} />
        <path d={pathOf(roundRect(532, 438, 26, 16, 3))} fill="none" stroke={INK_SOFT} strokeWidth={0.9} />
        <circle cx={545} cy={446} r={2.2} fill={ACCENT} />
        {[[422, 432], [634, 432], [422, 540], [634, 540], [474, 540], [574, 540]].map((p, i) => (
          <Bolt key={i} p={p as P} r={2} />
        ))}
        <Slash p={[[410, 512], [418, 510], [418, 548], [410, 546]]} />
      </Solid>
      <Drum c={[612, 486]} r={46} rings={[0.8, 0.36]} bolts={8} />
      {/* turret and shoulder yoke */}
      <Solid p={roundRect(452, 386, 128, 42, 14)}>
        <Seam p={[[462, 418], [570, 418]]} color={INK_FAINT} />
      </Solid>
      <Slash p={[[456, 428], [578, 428], [570, 435], [462, 435]]} />
      <Drum c={SHOULDER} r={34} rings={[0.62, 0.3]} accent={false} face="#141519" />
      {/* cable entering the turret */}
      <Ink d={`M640 450 C 664 430, 660 404, 600 398`} w={2.4} />
      <Ink d={`M640 450 C 664 430, 660 404, 600 398`} w={1} color={CREVICE} ghost={false} />
    </g>
  );
}

/* ---------- 02 · upper arm ---------- */
export function UpperArm() {
  const a = SHOULDER;
  const b = ELBOW;
  const u = UPPER_U;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return (
    <g>
      <Solid p={link(a, b, 68, 58)}>
        {/* recessed inner panel */}
        <path d={pathOf(link(along(a, u, 52), along(b, u, -56), 30, 26))} fill="#17181c" stroke={INK_SOFT} strokeWidth={0.9} />
        <path d={pathOf(link(along(a, u, 52), along(b, u, -56), 30, 26))} fill="url(#hatchDense)" opacity={0.5} />
        {/* cable channel with clips on the leading edge */}
        <Seam p={[along(a, u, 30, -24), along(b, u, -40, -20)]} />
        {[0.28, 0.5, 0.72].map((k) => {
          const c = along(a, u, L * k, -22);
          return <rect key={k} x={c[0] - 3} y={c[1] - 5} width={6} height={10} rx={1.2} fill={FACE_LIGHT} stroke={INK} strokeWidth={0.8} transform={`rotate(${(Math.atan2(u[1], u[0]) * 180) / Math.PI + 90} ${c[0]} ${c[1]})`} />;
        })}
        <Seam p={[along(a, u, 40, 28), along(b, u, -44, 25)]} color={INK_FAINT} />
        <Bolt p={along(a, u, 44, 14)} />
        <Bolt p={along(a, u, 44, -14)} />
        <Bolt p={along(b, u, -46, 12)} />
        <Bolt p={along(b, u, -46, -12)} />
        <Slash p={[along(a, u, 64, 30), along(a, u, 120, 28), along(a, u, 120, 25), along(a, u, 64, 27)]} />
      </Solid>
      {/* shoulder boss */}
      <Drum c={a} r={31} rings={[0.66]} accent={false} />
      <Bolt p={a} r={4} />
    </g>
  );
}

/* ---------- 03 · elbow drive ---------- */
export function Elbow() {
  return <Drum c={ELBOW} r={52} rings={[0.8, 0.44]} ticks={24} bolts={6} />;
}

/* ---------- 04 · forearm ---------- */
export function Forearm() {
  const a: P = [566, 206];
  const b = WRIST;
  const u = FORE_U;
  const top = (s: number, t: number) => along(a, u, s, -t); // perp(u) points down here, so -t is up
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const cam = top(L * 0.72, 34);
  return (
    <g>
      <Solid p={link(a, b, 76, 52, true, false)}>
        {/* panel seams across the forearm */}
        <Seam p={[top(L * 0.42, 30), top(L * 0.42, -30)]} />
        <Seam p={[top(L * 0.44, 30), top(L * 0.44, -29)]} color={INK_FAINT} />
        <Seam p={[top(L * 0.8, 24), top(L * 0.8, -24)]} />
        {/* long body line and underside shadow */}
        <Seam p={[top(70, 8), top(L - 14, 6)]} color={INK_FAINT} />
        <Slash p={[top(80, -30), top(L * 0.78, -22), top(L * 0.78, -18), top(80, -26)]} />
        {/* access panel with status light */}
        {(() => {
          const c = top(L * 0.22, 2);
          const ang = (Math.atan2(u[1], u[0]) * 180) / Math.PI;
          return (
            <g transform={`rotate(${ang + 180} ${c[0]} ${c[1]})`}>
              <rect x={c[0] - 15} y={c[1] - 12} width={30} height={24} rx={3} fill="#17181c" stroke={INK} strokeWidth={1} />
              <rect x={c[0] - 15} y={c[1] - 12} width={30} height={24} rx={3} fill="url(#hatchDense)" opacity={0.4} />
              <circle cx={c[0]} cy={c[1]} r={4.2} fill={ACCENT} stroke={CREVICE} strokeWidth={0.8} />
              <Bolt p={[c[0] - 11, c[1] - 8]} r={1.4} />
              <Bolt p={[c[0] + 11, c[1] + 8]} r={1.4} />
            </g>
          );
        })()}
      </Solid>
      <Solid p={link(along(a, u, L - 10), b, 58, 58, false, false)} face={FACE_LIGHT}>
        <Seam p={[along(a, u, L - 5, -27), along(a, u, L - 5, 27)]} />
        <Bolt p={along(a, u, L - 5, -18)} r={1.6} />
        <Bolt p={along(a, u, L - 5, 18)} r={1.6} />
      </Solid>
      {/* cable conduit along the top, clipped to the forearm */}
      <path
        d={`M${top(36, 40).join(" ")} C ${top(L * 0.35, 52).join(" ")}, ${top(L * 0.6, 46).join(" ")}, ${top(L * 0.9, 30).join(" ")}`}
        fill="none"
        stroke={INK}
        strokeWidth={4.2}
        strokeLinecap="round"
      />
      <path
        d={`M${top(36, 40).join(" ")} C ${top(L * 0.35, 52).join(" ")}, ${top(L * 0.6, 46).join(" ")}, ${top(L * 0.9, 30).join(" ")}`}
        fill="none"
        stroke={CREVICE}
        strokeWidth={2}
        strokeLinecap="round"
      />
      {[0.3, 0.55].map((k) => {
        const c = top(L * k, 44 + (k === 0.3 ? 4 : 2));
        return <rect key={k} x={c[0] - 4} y={c[1] - 6} width={8} height={12} rx={1.5} fill={FACE_LIGHT} stroke={INK} strokeWidth={0.9} />;
      })}
      {/* wrist camera pod */}
      <Solid p={roundRect(cam[0] - 20, cam[1] - 13, 40, 24, 5)} d={[8, -5]}>
        <circle cx={cam[0] - 6} cy={cam[1] - 1} r={7.5} fill={CREVICE} stroke={INK} strokeWidth={1.1} />
        <circle cx={cam[0] - 6} cy={cam[1] - 1} r={3.6} fill={ACCENT} />
        <circle cx={cam[0] - 7.4} cy={cam[1] - 2.6} r={1.1} fill="#fff" fillOpacity={0.8} />
        <rect x={cam[0] + 6} y={cam[1] - 6} width={8} height={4} rx={1} fill="none" stroke={INK_SOFT} strokeWidth={0.8} />
      </Solid>
      <Seam p={[add(cam, [0, 11]), top(L * 0.72, 26)]} w={1.4} color={INK} />
    </g>
  );
}

/* ---------- 05 · wrist with force/torque ring ---------- */
export function Wrist() {
  const b = WRIST;
  const u = FORE_U;
  return (
    <g>
      <Solid p={link(b, along(b, u, 34), 50, 48, false, false)} face={FACE_LIGHT}>
        {[6, 28].map((s) => (
          <Seam key={s} p={[along(b, u, s, -23), along(b, u, s, 23)]} />
        ))}
      </Solid>
      <Solid p={link(along(b, u, 12), along(b, u, 22), 58, 58, false, false)} face={ACCENT} side="#7a2a10" hatch="hatchDense" w={1.2}>
        <Seam p={[along(b, u, 17, -27), along(b, u, 17, 27)]} color={CREVICE} w={0.8} />
      </Solid>
    </g>
  );
}

/* ---------- 06 · gripper with tactile pads ---------- */
/** One finger of the gripper (side −1 is behind the palm, +1 in front). */
export function GripperFinger({ side }: { side: 1 | -1 }) {
  const b = WRIST;
  const u = FORE_U;
  const o = 19 * side;
  const pts: P[] = [
    along(b, u, 70, o - 6),
    along(b, u, 118, o - 6),
    along(b, u, 130, o - 2 * side - 3 * side),
    along(b, u, 130, o + 2 * side - 3 * side),
    along(b, u, 118, o + 6),
    along(b, u, 70, o + 6),
  ];
  const pad: P[] = [along(b, u, 104, o - 5.5 * side), along(b, u, 126, o - 4 * side), along(b, u, 126, o - 1.5 * side), along(b, u, 104, o - 2 * side)];
  return (
    <g>
      <Solid p={pts} d={[7, -4.5]} />
      <path d={pathOf(pad)} fill="url(#accentGrad)" stroke={INK} strokeWidth={0.8} />
      <path d={pathOf(pad)} fill="url(#tactile)" />
    </g>
  );
}

/** Gripper palm and guide rail, without the fingers. */
export function GripperPalm() {
  const b = WRIST;
  const u = FORE_U;
  const n = perp(u);
  return (
    <g>
      <Solid p={link(along(b, u, 34), along(b, u, 72), 62, 56, false, false)}>
        <Seam p={[along(b, u, 46, -28), along(b, u, 46, 28)]} color={INK_FAINT} />
        <path d={pathOf([along(b, u, 52, -14), along(b, u, 66, -14), along(b, u, 66, 14), along(b, u, 52, 14)])} fill="none" stroke={INK_SOFT} strokeWidth={0.9} />
        <Bolt p={along(b, u, 59, -8)} r={1.8} />
        <Bolt p={along(b, u, 59, 8)} r={1.8} />
        <Slash p={[along(b, u, 36, 24), along(b, u, 70, 22), along(b, u, 70, 26), along(b, u, 36, 28)]} />
      </Solid>
      <Seam p={[add(along(b, u, 74, -12), mul(n, 0)), along(b, u, 74, 12)]} w={1.2} color={INK} />
    </g>
  );
}

function Gripper() {
  return (
    <g>
      <GripperFinger side={-1} />
      <GripperPalm />
      <GripperFinger side={1} />
    </g>
  );
}

const C = LAYER_COPY;
const parts: PartDef[] = [
  { key: "base", n: "01", ...C["01"], explode: { x: 0, y: 28 }, anchor: [658, 486], label: { x: 760, y: 512, align: "start" }, phoneLabel: { x: 500, y: 810, align: "middle" }, phoneAnchor: [540, 500], z: 0, draw: Base },
  { key: "upper", n: "02", ...C["02"], explode: { x: 56, y: 16, r: 5 }, anchor: [560, 300], label: { x: 760, y: 352, align: "start" }, phoneLabel: { x: 850, y: 690, align: "end" }, z: 1, draw: UpperArm },
  { key: "elbow", n: "03", ...C["03"], explode: { x: 112, y: -26 }, anchor: [626, 206], label: { x: 760, y: 168, align: "start" }, phoneLabel: { x: 850, y: -40, align: "end" }, z: 5, draw: Elbow },
  { key: "fore", n: "04", ...C["04"], explode: { x: -26, y: -52, r: -4 }, anchor: [450, 196], label: { x: 330, y: 104, align: "end" }, phoneLabel: { x: 450, y: -160, align: "middle" }, z: 2, draw: Forearm },
  { key: "wrist", n: "05", ...C["05"], explode: { x: -70, y: 26 }, anchor: [322, 290], label: { x: 210, y: 400, align: "end" }, phoneLabel: { x: 130, y: 690, align: "start" }, z: 3, draw: Wrist },
  { key: "grip", n: "06", ...C["06"], explode: { x: -128, y: -8, r: -6 }, anchor: [250, 250], label: { x: 150, y: 196, align: "end" }, phoneLabel: { x: 130, y: -40, align: "start" }, z: 4, draw: Gripper },
];

export const MANIPULATOR: Robot = { id: "manipulator", name: "Manipulator", drawingNo: "ADF-002", parts, floor: 584, viewBox: "-10 60 1010 580", phoneViewBox: "110 -230 760 1120", phoneK: 0.6 };
