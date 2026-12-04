/* Humanoid arm, side 3/4 view: torso mount, shoulder actuator, upper arm, elbow,
   forearm, force/torque wrist and a five-finger hand with tactile fingertips. */
import { LAYER_COPY, type PartDef, type Robot } from "./parts";
import {
  ACCENT,
  Bolt,
  CREVICE,
  Drum,
  FACE,
  FACE_LIGHT,
  INK,
  INK_FAINT,
  INK_SOFT,
  type P,
  Seam,
  Slash,
  Solid,
  Vents,
  along,
  link,
  norm,
  pathOf,
  rot,
  roundRect,
  sub,
  add,
  mul,
} from "./sketch";

const SH: P = [612, 236];
const EL: P = [500, 400];
const WR: P = [340, 344];
const UP_U = norm(sub(EL, SH));
const FO_U = norm(sub(WR, EL));

/* ---------- 01 · torso mount ---------- */
function Torso() {
  const plate: P[] = [[628, 160], [724, 178], [738, 300], [726, 452], [656, 484], [616, 420], [600, 300]];
  return (
    <g>
      <Solid p={roundRect(640, 108, 48, 56, 12)}>
        <Seam p={[[646, 126], [682, 126]]} color={INK_FAINT} />
      </Solid>
      <Solid p={plate}>
        {/* chest panel and seams */}
        <path d="M632 186 C 690 196, 716 214, 722 262" fill="none" stroke={INK_SOFT} strokeWidth={0.9} />
        <path d="M610 330 C 660 342, 700 344, 732 330" fill="none" stroke={INK_SOFT} strokeWidth={0.9} />
        <path d="M622 404 C 664 410, 700 404, 728 392" fill="none" stroke={INK_FAINT} strokeWidth={0.8} />
        <Vents x={690} y={350} n={3} w={12} h={8} gap={5} />
        {/* IMU module */}
        <path d={pathOf(roundRect(660, 266, 30, 22, 3))} fill="#17181c" stroke={INK} strokeWidth={1} />
        <circle cx={668} cy={277} r={3.2} fill={ACCENT} />
        <path d="M676 272 h10 M676 277 h8 M676 282 h10" stroke={INK_SOFT} strokeWidth={0.7} />
        {[[640, 186], [714, 196], [728, 290], [716, 440], [664, 470]].map((p, i) => (
          <Bolt key={i} p={p as P} r={2} />
        ))}
        <Slash p={[[620, 422], [656, 482], [652, 484], [614, 424]]} />
      </Solid>
    </g>
  );
}

function ShoulderActuator() {
  return <Drum c={SH} r={56} rings={[0.8, 0.38]} bolts={8} ticks={0} />;
}

/* ---------- 02 · upper arm ---------- */
function UpperArm() {
  const L = Math.hypot(EL[0] - SH[0], EL[1] - SH[1]);
  const u = UP_U;
  return (
    <g>
      <Solid p={link(SH, EL, 86, 68)}>
        {/* bicep actuator cover */}
        <path d={pathOf(link(along(SH, u, L * 0.2), along(SH, u, L * 0.76), 52, 44))} fill={FACE_LIGHT} stroke={INK} strokeWidth={1.1} />
        <path d={pathOf(link(along(SH, u, L * 0.2), along(SH, u, L * 0.76), 52, 44))} fill="url(#faceLight)" />
        <Seam p={[along(SH, u, L * 0.48, -24), along(SH, u, L * 0.48, 22)]} />
        <Seam p={[along(SH, u, L * 0.3, 0), along(SH, u, L * 0.68, 0)]} color={INK_FAINT} />
        {/* cable bundle on the back edge */}
        <path d={pathOf([along(SH, u, 40, -36), along(SH, u, L * 0.5, -40), along(SH, u, L - 40, -30)], false)} fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
        <path d={pathOf([along(SH, u, 40, -36), along(SH, u, L * 0.5, -40), along(SH, u, L - 40, -30)], false)} fill="none" stroke={CREVICE} strokeWidth={1.4} strokeLinecap="round" />
        <Bolt p={along(SH, u, L * 0.22, 30)} />
        <Bolt p={along(SH, u, L * 0.78, 26)} />
        <Slash p={[along(SH, u, L * 0.3, 34), along(SH, u, L * 0.74, 30), along(SH, u, L * 0.74, 27), along(SH, u, L * 0.3, 31)]} />
      </Solid>
    </g>
  );
}

/* ---------- 03 · elbow ---------- */
function Elbow() {
  return <Drum c={EL} r={38} rings={[0.74, 0.34]} bolts={6} />;
}

/* ---------- 04 · forearm ---------- */
function Forearm() {
  const L = Math.hypot(WR[0] - EL[0], WR[1] - EL[1]);
  const u = FO_U;
  return (
    <g>
      <Solid p={link(EL, WR, 72, 50, true, false)}>
        {/* tendon lines */}
        {[-12, 0, 12].map((t) => (
          <Seam key={t} p={[along(EL, u, L * 0.18, t * 0.9), along(EL, u, L * 0.95, t * 0.6)]} color={t === 0 ? INK_SOFT : INK_FAINT} />
        ))}
        <Seam p={[along(EL, u, L * 0.36, -32), along(EL, u, L * 0.36, 31)]} />
        <Seam p={[along(EL, u, L * 0.86, -25), along(EL, u, L * 0.86, 25)]} />
        {/* access panel */}
        {(() => {
          const c = along(EL, u, L * 0.58, -8);
          const ang = (Math.atan2(u[1], u[0]) * 180) / Math.PI + 180;
          return (
            <g transform={`rotate(${ang} ${c[0]} ${c[1]})`}>
              <rect x={c[0] - 16} y={c[1] - 9} width={32} height={18} rx={3} fill="#17181c" stroke={INK} strokeWidth={1} />
              <circle cx={c[0] - 8} cy={c[1]} r={3.4} fill={ACCENT} />
              <path d={`M${c[0] - 1} ${c[1] - 4} h12 M${c[0] - 1} ${c[1]} h9 M${c[0] - 1} ${c[1] + 4} h12`} stroke={INK_SOFT} strokeWidth={0.7} />
            </g>
          );
        })()}
        <Slash p={[along(EL, u, L * 0.4, 30), along(EL, u, L * 0.84, 23), along(EL, u, L * 0.84, 20), along(EL, u, L * 0.4, 27)]} />
      </Solid>
    </g>
  );
}

/* ---------- 05 · wrist ---------- */
function Wrist() {
  const u = FO_U;
  return (
    <g>
      <Solid p={link(WR, along(WR, u, 30), 50, 48, false, false)} face={FACE_LIGHT}>
        {[5, 25].map((s) => (
          <Seam key={s} p={[along(WR, u, s, -23), along(WR, u, s, 23)]} />
        ))}
      </Solid>
      <Solid p={link(along(WR, u, 10), along(WR, u, 19), 56, 56, false, false)} face={ACCENT} side="#7a2a10" hatch="hatchDense" w={1.2}>
        <Seam p={[along(WR, u, 14.5, -26), along(WR, u, 14.5, 26)]} color={CREVICE} w={0.8} />
      </Solid>
    </g>
  );
}

/* ---------- 06 · hand ---------- */
function finger(base: P, dir: P, lens: number[], widths: number[], curls: number[], key: string) {
  let p = base;
  let d = dir;
  const segs = lens.map((l, i) => {
    d = norm(rot(d, curls[i]));
    const q = add(p, mul(d, l));
    const seg = { a: p, b: q, w: widths[i], d };
    p = q;
    return seg;
  });
  const tip = segs[segs.length - 1];
  const pad = add(tip.b, mul(norm([tip.d[1] * -1, tip.d[0]]), -tip.w * 0.15));
  return (
    <g key={key}>
      {segs.map((s, i) => (
        <Solid key={i} p={link(s.a, s.b, s.w, s.w * 0.94)} d={[5, -3.5]} face={i % 2 ? FACE : FACE_LIGHT} w={1.15}>
          <Seam p={[add(s.a, mul(norm([-s.d[1], s.d[0]]), s.w * 0.36)), add(s.a, mul(norm([-s.d[1], s.d[0]]), -s.w * 0.36))]} color={INK_SOFT} />
        </Solid>
      ))}
      <circle cx={pad[0]} cy={pad[1]} r={tip.w * 0.36} fill="url(#accentGrad)" stroke={INK} strokeWidth={0.8} />
      <circle cx={pad[0]} cy={pad[1]} r={tip.w * 0.36} fill="url(#tactile)" />
    </g>
  );
}

function Hand() {
  const u = FO_U;
  const palm: P[] = [along(WR, u, 30, -29), along(WR, u, 80, -32), along(WR, u, 84, -10), along(WR, u, 82, 26), along(WR, u, 30, 29)];
  // fingers further from the viewer (top edge) are drawn first
  const offsets = [-23, -8, 7, 21];
  const lens = [
    [22, 17, 13],
    [25, 19, 15],
    [24, 18, 14],
    [20, 15, 12],
  ];
  return (
    <g>
      {offsets.map((t, i) =>
        finger(along(WR, u, 80, t), u, lens[i], [12.5, 11, 9.5], [-10 - i * 2, -22, -20], `f${i}`),
      )}
      <Solid p={palm}>
        <Seam p={[along(WR, u, 72, -28), along(WR, u, 72, 22)]} color={INK_SOFT} />
        <path d={pathOf([along(WR, u, 42, -14), along(WR, u, 62, -14), along(WR, u, 62, 10), along(WR, u, 42, 10)])} fill="none" stroke={INK_FAINT} strokeWidth={0.9} />
        {offsets.map((t) => (
          <Bolt key={t} p={along(WR, u, 76, t)} r={1.7} />
        ))}
        <Slash p={[along(WR, u, 34, 25), along(WR, u, 78, 22), along(WR, u, 78, 25), along(WR, u, 34, 28)]} />
      </Solid>
      {finger(along(WR, u, 46, 26), rot(u, -58), [22, 18], [15, 12], [0, -18], "thumb")}
    </g>
  );
}

const C = LAYER_COPY;
const parts: PartDef[] = [
  { key: "torso", n: "01", ...C["01"], explode: { x: 22, y: -22 }, anchor: [736, 290], label: { x: 796, y: 236, align: "start" }, z: 0, draw: Torso, over: ShoulderActuator },
  { key: "upper", n: "02", ...C["02"], explode: { x: 34, y: 44, r: 5 }, anchor: [586, 326], label: { x: 796, y: 392, align: "start" }, z: 1, draw: UpperArm },
  { key: "elbow", n: "03", ...C["03"], explode: { x: 100, y: 84 }, anchor: [538, 400], label: { x: 796, y: 540, align: "start" }, z: 4, draw: Elbow },
  { key: "fore", n: "04", ...C["04"], explode: { x: -14, y: 78, r: -3 }, anchor: [420, 392], label: { x: 330, y: 560, align: "end" }, z: 2, draw: Forearm },
  { key: "wrist", n: "05", ...C["05"], explode: { x: -64, y: 40 }, anchor: [318, 362], label: { x: 196, y: 452, align: "end" }, z: 3, draw: Wrist },
  { key: "hand", n: "06", ...C["06"], explode: { x: -118, y: -48, r: -8 }, anchor: [262, 300], label: { x: 156, y: 166, align: "end" }, z: 5, draw: Hand },
];

export const HUMANOID: Robot = { id: "humanoid", name: "Humanoid arm", drawingNo: "ADF-002", parts, floor: null };
