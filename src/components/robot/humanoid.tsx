/* Humanoid robot, front view: helmet with visor, chest armour over a dark mechanical core,
   shoulder actuators, arms, five-finger hands, pelvis and thighs. Cream armour plates are
   inked dark; the mechanics underneath are dark and inked light, so opening the armour
   reveals the machine inside. Limbs are drawn once (viewer's left) and mirrored. */
import type { ReactNode } from "react";
import { LAYER_COPY, type PartDef, type Robot } from "./parts";
import {
  ACCENT,
  CREAM,
  CREAM_LIGHT,
  CREAM_SIDE,
  CREVICE,
  DARK_INK,
  Drum,
  FACE,
  FACE_LIGHT,
  INK,
  INK_FAINT,
  INK_SOFT,
  type P,
  SIDE,
  Seam,
  Solid,
  add,
  circlePath,
  link,
  mul,
  norm,
  pathOf,
  rot,
} from "./sketch";

const AXIS = 500;
/** Thickness shows on the lower edges, as if lit from above. Symmetric, so mirroring stays correct. */
const D: P = [0, 7];
const DS = "rgba(23,24,27,.55)"; // seam on cream
const DS_FAINT = "rgba(23,24,27,.3)";

/** Polygon from its left half (top centre → down the left → bottom centre), mirrored about the axis. */
function sym(half: P[]): P[] {
  const right = half
    .slice(1, -1)
    .reverse()
    .map(([x, y]) => [2 * AXIS - x, y] as P);
  return [...half, ...right];
}
const mx = (p: P[]): P[] => p.map(([x, y]) => [2 * AXIS - x, y]);

function Plate({ p, children, d = D, w = 1.3, face = CREAM }: { p: P[]; children?: ReactNode; d?: P; w?: number; face?: string }) {
  return (
    <Solid p={p} d={d} face={face} side={CREAM_SIDE} hatch="hatchDark" ink={DARK_INK} light="creamLight" texture="pencil" w={w}>
      {children}
    </Solid>
  );
}

function Mech({ p, children, d = [0, 5], face = FACE }: { p: P[]; children?: ReactNode; d?: P; face?: string }) {
  return (
    <Solid p={p} d={d} face={face} side={SIDE} w={1.1}>
      {children}
    </Solid>
  );
}

function Rivet({ p, r = 2.1 }: { p: P; r?: number }) {
  return (
    <g>
      <circle cx={p[0]} cy={p[1]} r={r} fill={CREAM_LIGHT} stroke={DARK_INK} strokeWidth={0.8} />
      <circle cx={p[0] + 0.4} cy={p[1] + 0.4} r={r * 0.38} fill={DARK_INK} fillOpacity={0.7} />
    </g>
  );
}

/** Pencil shading on a cream plate. */
function Shade({ p }: { p: P[] }) {
  return <path d={pathOf(p)} fill="url(#shadeDark)" />;
}

/** Orange light slit. */
function Slit({ a, b, w = 4 }: { a: P; b: P; w?: number }) {
  return (
    <g>
      <path d={pathOf(link(a, b, w + 3, w + 3))} fill={CREVICE} />
      <path d={pathOf(link(a, b, w, w))} fill="url(#accentGrad)" />
    </g>
  );
}

/* ---------- static core: neck, torso frame, spine, hips ---------- */
function Frame() {
  const torso = sym([[500, 222], [446, 228], [410, 256], [410, 336], [438, 378], [452, 452], [500, 460]]);
  return (
    <g>
      {/* neck: column, pistons and cables */}
      <Mech p={[[480, 176], [520, 176], [526, 240], [474, 240]]}>
        <Seam p={[[484, 196], [516, 196]]} color={INK_FAINT} />
        <Seam p={[[482, 214], [518, 214]]} color={INK_FAINT} />
      </Mech>
      {[[-1, 0], [1, 0]].map(([s]) => (
        <g key={s}>
          <path d={`M${500 + s * 26} 184 L${500 + s * 42} 236`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <path d={`M${500 + s * 26} 184 L${500 + s * 42} 236`} stroke={SIDE} strokeWidth={2.6} strokeLinecap="round" />
          <path d={`M${500 + s * 33} 205 L${500 + s * 38} 222`} stroke={ACCENT} strokeWidth={2.6} strokeLinecap="round" />
        </g>
      ))}

      {/* torso frame */}
      <Mech p={torso} d={[0, 6]}>
        {/* ribs */}
        {[384, 404, 424].map((y, i) => (
          <g key={y}>
            <path d={`M${446 + i * 2} ${y} C 462 ${y - 8}, 470 ${y - 6}, 474 ${y - 2}`} fill="none" stroke={INK_SOFT} strokeWidth={1.4} />
            <path d={`M${554 - i * 2} ${y} C 538 ${y - 8}, 530 ${y - 6}, 526 ${y - 2}`} fill="none" stroke={INK_SOFT} strokeWidth={1.4} />
          </g>
        ))}
        <Slit a={[458, 392]} b={[452, 412]} w={3} />
        <Slit a={[542, 392]} b={[548, 412]} w={3} />
      </Mech>
      {/* spine column */}
      {[0, 1, 2, 3, 4].map((i) => {
        const y = 300 + i * 32;
        const w = 34 - i * 2;
        return (
          <Mech key={i} p={[[500 - w, y], [500 + w, y], [500 + w - 3, y + 26], [500 - w + 3, y + 26]]} face={i % 2 ? FACE : FACE_LIGHT} d={[0, 4]}>
            <Seam p={[[500, y + 4], [500, y + 22]]} color={INK_FAINT} />
            <rect x={496} y={y + 10} width={8} height={5} rx={1} fill={i === 2 ? ACCENT : SIDE} stroke={INK} strokeWidth={0.6} />
          </Mech>
        );
      })}

      {/* hip mechanism: actuators either side, crotch joint */}
      {[418, 582].map((x) => (
        <Drum key={x} c={[x, 520]} r={28} rings={[0.72, 0.36]} bolts={6} d={[0, 6]} />
      ))}
      <Mech p={[[478, 520], [522, 520], [516, 580], [484, 580]]} />
    </g>
  );
}

/* ---------- 01 · pelvis and thighs ---------- */
function Thigh() {
  const outer: P[] = [[388, 532], [446, 536], [470, 566], [468, 650], [458, 740], [396, 740], [380, 650], [378, 570]];
  return (
    <g mask="url(#legMask)">
      {/* inner muscle actuator, visible beside the plate */}
      <Mech p={[[452, 548], [476, 560], [478, 700], [460, 700]]}>
        <Seam p={[[466, 570], [468, 690]]} color={INK_FAINT} />
      </Mech>
      <Plate p={outer}>
        <Seam p={[[412, 560], [404, 720]]} color={DS} />
        <path d={pathOf([[420, 590], [452, 592], [452, 650], [424, 652]])} fill="none" stroke={DS} strokeWidth={0.9} />
        <Shade p={[[380, 650], [404, 650], [404, 740], [396, 740]]} />
        <Shade p={[[446, 536], [470, 566], [462, 568], [440, 542]]} />
        <Slit a={[440, 604]} b={[440, 628]} w={3} />
        <Rivet p={[396, 552]} />
        <Rivet p={[454, 556]} />
      </Plate>
    </g>
  );
}

function Pelvis() {
  const plate = sym([[500, 454], [466, 454], [442, 466], [428, 490], [446, 512], [470, 524], [484, 566], [500, 572]]);
  const hip: P[] = [[414, 468], [392, 486], [390, 520], [412, 516], [426, 492]];
  return (
    <g>
      <Thigh />
      <g transform={`matrix(-1 0 0 1 ${2 * AXIS} 0)`}>
        <Thigh />
      </g>
      {[hip, mx(hip)].map((h, i) => (
        <Plate key={i} p={h}>
          <Rivet p={[i ? 600 : 400, 494]} r={1.8} />
        </Plate>
      ))}
      <Plate p={plate}>
        <Seam p={[[466, 468], [534, 468]]} color={DS} />
        <path d={pathOf([[478, 482], [522, 482], [516, 530], [484, 530]])} fill="none" stroke={DS} strokeWidth={0.9} />
        <Seam p={[[500, 530], [500, 566]]} color={DS_FAINT} />
        <Shade p={[[470, 524], [484, 566], [500, 572], [500, 552], [486, 520]]} />
        <Shade p={[[530, 524], [516, 566], [500, 572], [500, 552], [514, 520]]} />
        {[[452, 476], [548, 476], [486, 556], [514, 556]].map((p, i) => (
          <Rivet key={i} p={p as P} r={1.8} />
        ))}
      </Plate>
    </g>
  );
}

/* ---------- 02 · chest armour ---------- */
function Chest() {
  const plate = sym([
    [500, 242],
    [480, 242],
    [470, 229],
    [432, 234],
    [406, 250],
    [398, 300],
    [406, 338],
    [430, 372],
    [452, 380],
    [472, 352],
    [500, 352],
  ]);
  return (
    <Plate p={plate} w={1.45}>
      {/* collar plates */}
      <path d="M470 229 L480 242 L520 242 L530 229" fill="none" stroke={DS} strokeWidth={1} />
      {/* pectoral seams */}
      <path d="M404 296 C 440 306, 470 312, 500 312 C 530 312, 560 306, 596 296" fill="none" stroke={DS} strokeWidth={1} />
      <path d="M432 236 L446 286 M568 236 L554 286" fill="none" stroke={DS} strokeWidth={0.9} />
      <Seam p={[[500, 312], [500, 352]]} color={DS} />
      {/* lower plate break */}
      <path d="M420 340 L452 332 L472 352 M580 340 L548 332 L528 352" fill="none" stroke={DS} strokeWidth={0.9} />
      {/* status light */}
      <rect x={478} y={264} width={44} height={9} rx={3} fill={CREVICE} />
      <rect x={481} y={266.5} width={38} height={4} rx={2} fill="url(#accentGrad)" />
      {/* shading under the pectorals and on the outer flanks */}
      <Shade p={[[406, 338], [430, 372], [452, 380], [448, 362], [420, 340]]} />
      <Shade p={[[594, 338], [570, 372], [548, 380], [552, 362], [580, 340]]} />
      <Shade p={[[398, 300], [406, 338], [414, 336], [408, 300]]} />
      <path d="M440 300 C 466 306, 488 308, 500 308" fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.2} />
      {[[424, 254], [576, 254], [418, 326], [582, 326], [470, 326], [530, 326], [456, 276], [544, 276]].map((p, i) => (
        <Rivet key={i} p={p as P} />
      ))}
    </Plate>
  );
}

/* ---------- 03 · head ---------- */
function EarPod({ c }: { c: P }) {
  return (
    <g>
      <circle cx={c[0]} cy={c[1] + 4} r={16} fill={SIDE} />
      <circle cx={c[0]} cy={c[1]} r={16} fill={FACE} stroke={INK} strokeWidth={1.2} />
      <path d={circlePath(c, 11)} fill="none" stroke="url(#accentGrad)" strokeWidth={3.4} />
      <circle cx={c[0]} cy={c[1]} r={5.5} fill={SIDE} stroke={INK_SOFT} strokeWidth={0.8} />
    </g>
  );
}

function Head() {
  const helmet = sym([[500, 50], [470, 54], [448, 70], [436, 98], [433, 134], [440, 164], [456, 188], [480, 200], [500, 203]]);
  const visor = sym([[500, 96], [466, 98], [450, 114], [450, 146], [464, 170], [484, 184], [500, 188]]);
  return (
    <g>
      <Plate p={helmet} w={1.45}>
        {/* crown panel */}
        <path d={pathOf([[478, 58], [522, 58], [532, 84], [468, 84]])} fill="none" stroke={DS} strokeWidth={1} />
        <path d="M448 92 C 470 86, 530 86, 552 92" fill="none" stroke={DS} strokeWidth={0.9} />
        <Shade p={[[440, 164], [456, 188], [480, 200], [480, 192], [460, 182], [446, 162]]} />
        <Shade p={[[560, 164], [544, 188], [520, 200], [520, 192], [540, 182], [554, 162]]} />
        <path d="M452 82 C 462 66, 480 58, 496 56" fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={1.4} />
      </Plate>
      {/* visor */}
      <path d={pathOf(visor)} fill="#06070a" stroke={DARK_INK} strokeWidth={1.4} />
      <path d={pathOf(visor)} fill="url(#hatch)" opacity={0.25} />
      <path d="M460 116 C 470 104, 488 100, 504 100" fill="none" stroke={INK} strokeOpacity={0.5} strokeWidth={1.4} strokeLinecap="round" />
      <path d="M458 132 C 462 124, 468 118, 476 114" fill="none" stroke={INK} strokeOpacity={0.25} strokeWidth={1} strokeLinecap="round" />
      <EarPod c={[436, 132]} />
      <EarPod c={[564, 132]} />
    </g>
  );
}

/* ---------- 04 · shoulder and upper arm (viewer's left; mirrored) ---------- */
const SH: P = [394, 266];
const EL: P = [354, 436];
const WR: P = [336, 566];

function UpperArm() {
  const pauldron: P[] = [[396, 238], [366, 240], [342, 256], [328, 290], [330, 330], [350, 336], [358, 304], [374, 280], [394, 272]];
  return (
    <g>
      {/* core strut, upper arm plate */}
      <Mech p={link([382, 280], [356, 430], 30, 26)} />
      <Plate p={link([370, 318], [358, 412], 46, 38)}>
        <Seam p={[[352, 340], [388, 344]]} color={DS} />
        <Seam p={[[370, 352], [362, 404]]} color={DS_FAINT} />
        <Shade p={[[346, 330], [352, 330], [342, 408], [338, 404]]} />
        <Rivet p={[366, 328]} r={1.8} />
        <Rivet p={[360, 400]} r={1.8} />
      </Plate>
      {/* shoulder actuator with an orange ring */}
      <Drum c={SH} r={27} rings={[0.74, 0.36]} bolts={6} d={[0, 6]} accent={false} />
      <path d={circlePath(SH, 14)} fill="none" stroke="url(#accentGrad)" strokeWidth={3.2} />
      <circle cx={SH[0]} cy={SH[1]} r={5} fill={SIDE} stroke={INK_SOFT} strokeWidth={0.8} />
      <Plate p={pauldron} w={1.4}>
        <path d="M340 262 C 348 254, 360 248, 376 246" fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={1.3} />
        <Seam p={[[334, 300], [356, 300]]} color={DS} />
        <Shade p={[[330, 330], [350, 336], [352, 324], [334, 318]]} />
        <Rivet p={[346, 276]} />
        <Rivet p={[340, 318]} r={1.8} />
      </Plate>
    </g>
  );
}

/* ---------- 05 · elbow and forearm ---------- */
function Forearm() {
  return (
    <g>
      <Mech p={link(EL, WR, 26, 22)} />
      <Drum c={EL} r={17} rings={[0.6]} bolts={0} d={[0, 5]} />
      <Plate p={[[330, 452], [372, 456], [370, 500], [356, 550], [326, 550], [320, 500]]}>
        <Seam p={[[326, 470], [370, 474]]} color={DS} />
        <Seam p={[[350, 482], [344, 540]]} color={DS_FAINT} />
        <Shade p={[[320, 500], [326, 550], [334, 550], [328, 500]]} />
        <Slit a={[364, 490]} b={[360, 520]} w={3} />
        <Rivet p={[334, 462]} r={1.8} />
        <Rivet p={[362, 464]} r={1.8} />
      </Plate>
      {/* wrist collar */}
      <Mech p={[[322, 552], [354, 552], [352, 570], [324, 570]]} face={FACE_LIGHT}>
        <Seam p={[[324, 561], [352, 561]]} color={INK_FAINT} />
      </Mech>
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
    const s = { a: p, b: q, w: widths[i], d };
    p = q;
    return s;
  });
  const tip = segs[segs.length - 1];
  return (
    <g key={key}>
      {segs.map((s, i) => (
        <g key={i}>
          <Plate p={link(s.a, s.b, s.w, s.w * 0.92)} d={[0, 3]} w={1} face={i === 1 ? CREAM_LIGHT : CREAM} />
          {/* knuckle */}
          <circle cx={s.a[0]} cy={s.a[1]} r={s.w * 0.32} fill={FACE} stroke={INK_SOFT} strokeWidth={0.7} />
        </g>
      ))}
      <circle cx={tip.b[0]} cy={tip.b[1]} r={tip.w * 0.36} fill="url(#accentGrad)" stroke={DARK_INK} strokeWidth={0.7} />
      <circle cx={tip.b[0]} cy={tip.b[1]} r={tip.w * 0.36} fill="url(#tactile)" />
    </g>
  );
}

function Hand() {
  const down: P = [0, 1];
  const fingers: { x: number; l: number[]; c: number[] }[] = [
    { x: 322, l: [15, 12, 10], c: [6, -10, -14] },
    { x: 331, l: [17, 13, 11], c: [2, -10, -14] },
    { x: 340, l: [17, 13, 11], c: [-2, -12, -14] },
    { x: 348, l: [14, 11, 9], c: [-6, -14, -16] },
  ];
  return (
    <g transform="translate(336 572) scale(1.3) translate(-336 -572)">
      {fingers.map((f, i) => finger([f.x, 610], down, f.l, [8.5, 7.5, 6.5], f.c, `f${i}`))}
      <Plate p={[[322, 572], [352, 572], [358, 592], [354, 614], [318, 614], [316, 592]]}>
        <Seam p={[[320, 600], [354, 600]]} color={DS} />
        <Rivet p={[337, 584]} r={1.7} />
        <Shade p={[[316, 592], [318, 614], [324, 614], [322, 592]]} />
      </Plate>
      {/* thumb, on the body side */}
      {finger([354, 590], rot(down, -38), [15, 12], [9, 7.5], [0, -16], "thumb")}
    </g>
  );
}

const C = LAYER_COPY;
const parts: PartDef[] = [
  {
    key: "pelvis", n: "01", ...C["01"], z: 0, draw: Pelvis,
    explode: { x: 0, y: 52 }, anchor: [396, 498],
    label: { x: 210, y: 470, align: "end" }, phoneLabel: { x: 500, y: 1000, align: "middle" }, phoneAnchor: [500, 540],
  },
  {
    key: "chest", n: "02", ...C["02"], z: 3, draw: Chest,
    explode: { x: 0, y: -26, s: 1.06 }, anchor: [592, 300],
    label: { x: 790, y: 300, align: "start" }, phoneLabel: { x: 850, y: -100, align: "end" },
  },
  {
    key: "head", n: "03", ...C["03"], z: 4, draw: Head,
    explode: { x: 0, y: -62 }, anchor: [580, 132],
    label: { x: 790, y: 96, align: "start" }, phoneLabel: { x: 500, y: -235, align: "middle" }, phoneAnchor: [500, 54],
  },
  {
    key: "upper", n: "04", ...C["04"], z: 2, draw: UpperArm, mirror: true,
    explode: { x: -52, y: -14, r: 5 }, anchor: [330, 292],
    label: { x: 210, y: 236, align: "end" }, phoneLabel: { x: 150, y: -100, align: "start" },
  },
  {
    key: "fore", n: "05", ...C["05"], z: 1, draw: Forearm, mirror: true, anchorMirrored: true,
    explode: { x: -76, y: 26, r: 6 }, anchor: [674, 500],
    label: { x: 790, y: 520, align: "start" }, phoneLabel: { x: 850, y: 880, align: "end" },
  },
  {
    key: "hand", n: "06", ...C["06"], z: 5, draw: Hand, mirror: true,
    explode: { x: -92, y: 70, r: 10 }, anchor: [314, 606],
    label: { x: 190, y: 730, align: "end" }, phoneLabel: { x: 150, y: 880, align: "start" },
  },
];

export const HUMANOID: Robot = {
  id: "humanoid",
  name: "Humanoid",
  drawingNo: "ADF-001",
  parts,
  floor: null,
  axis: AXIS,
  frame: Frame,
  viewBox: "-30 -40 1060 820",
  phoneViewBox: "130 -320 740 1370",
  phoneK: 0.6,
};
