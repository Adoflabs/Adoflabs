"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { EP3, MEDIA, tracePath } from "./aloha";
import { Clip } from "./Clip";

type Kind = "recorded" | "derived" | "estimated" | "dataset";
type N = { id: string; kind: Kind; title: string; meta: string; x: number; y: number; w: number; h: number; media?: "top" | "wrist" | "trace" | "events" | "sync" | "pose" | "contact" | "dataset"; step: string };

/* Lineage of one episode, laid out in a 100 × 64 space. */
const NODES: N[] = [
  { id: "cam", kind: "recorded", title: "cam_high", meta: "RGB · 640×480 · 50 Hz", x: 0, y: 0, w: 21, h: 19, media: "top", step: "Recorded by the overhead camera during teleoperation." },
  { id: "wrist", kind: "recorded", title: "cam_left_wrist", meta: "RGB · 640×480 · 50 Hz", x: 0, y: 22.5, w: 21, h: 19, media: "wrist", step: "Recorded by the camera on the left wrist." },
  { id: "enc", kind: "recorded", title: "Joint encoders", meta: "14-DoF state · 50 Hz", x: 0, y: 45, w: 21, h: 19, media: "trace", step: "Measured joint positions of both arms, straight from the encoders." },
  { id: "sync", kind: "derived", title: "Synced episode", meta: "400 frames · aligned", x: 27, y: 6, w: 20, h: 18, media: "sync", step: "Derived: every stream aligned to one 50 Hz clock. Offsets are logged." },
  { id: "grasp", kind: "derived", title: "Grasp events", meta: "from gripper signal", x: 27, y: 38, w: 20, h: 18, media: "events", step: "Derived: open and close events computed from the measured gripper signal." },
  { id: "pose", kind: "estimated", title: "Cup pose", meta: "estimate · ±4 mm", x: 53, y: 6, w: 20, h: 18, media: "pose", step: "Estimated from the images. Stored with its uncertainty, never as a measurement." },
  { id: "contact", kind: "estimated", title: "Contact onset", meta: "estimate · ±40 ms", x: 53, y: 38, w: 20, h: 18, media: "contact", step: "Estimated from grasp events and video. Marked as an estimate in the schema." },
  { id: "ds", kind: "dataset", title: "Dataset v1.3", meta: "episode_003", x: 80, y: 20, w: 20, h: 22, media: "dataset", step: "Every field in the delivered dataset keeps its origin: recorded, derived or estimated." },
];
const EDGES: [string, string][] = [
  ["cam", "sync"], ["wrist", "sync"], ["enc", "sync"], ["enc", "grasp"],
  ["sync", "pose"], ["grasp", "contact"], ["sync", "contact"],
  ["sync", "ds"], ["grasp", "ds"], ["pose", "ds"], ["contact", "ds"],
];
const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
const STYLE: Record<Kind, { stroke: string; dash?: string; label: string; cls: string }> = {
  recorded: { stroke: "rgba(236,235,230,.75)", label: "Recorded measurement", cls: "border-white/40" },
  derived: { stroke: "#ffd43b", dash: "5 4", label: "Derived information", cls: "border-dashed border-sun/70" },
  estimated: { stroke: "#ee5524", dash: "1.5 4", label: "Estimate", cls: "border-dotted border-ember" },
  dataset: { stroke: "#ecebe6", label: "Delivered", cls: "border-white/60" },
};

export function ProvenanceVisual() {
  const [sel, setSel] = useState("pose");
  const s = byId[sel];
  const related = new Set([sel, ...EDGES.filter(([a, b]) => a === sel || b === sel).flat()]);

  return (
    <div>
      <div className="overflow-x-auto pb-1">
        <div className="relative aspect-[100/64] min-w-[560px]">
          <svg viewBox="0 0 100 64" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
            {EDGES.map(([a, b]) => {
              const A = byId[a];
              const B = byId[b];
              const x1 = A.x + A.w;
              const y1 = A.y + A.h / 2;
              const x2 = B.x;
              const y2 = B.y + B.h / 2;
              const st = STYLE[A.kind];
              const on = related.has(a) && related.has(b) && (a === sel || b === sel);
              return (
                <path
                  key={a + b}
                  d={`M${x1} ${y1} C ${x1 + 3.5} ${y1}, ${x2 - 3.5} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  stroke={st.stroke}
                  strokeWidth={on ? 1.8 : 1}
                  strokeDasharray={st.dash ?? "6 0"}
                  vectorEffect="non-scaling-stroke"
                  opacity={on ? 1 : 0.35}
                  className={st.dash ? "trust-flow motion-reduce:animate-none" : undefined}
                  style={{ transition: "opacity .3s, stroke-width .3s" }}
                />
              );
            })}
          </svg>
          {NODES.map((n) => (
            <button
              key={n.id}
              type="button"
              onMouseEnter={() => setSel(n.id)}
              onFocus={() => setSel(n.id)}
              onClick={() => setSel(n.id)}
              aria-pressed={sel === n.id}
              className={`absolute flex flex-col overflow-hidden rounded-md border bg-ink text-left transition-[box-shadow,opacity] duration-300 ${STYLE[n.kind].cls} ${
                sel === n.id ? "shadow-[0_0_0_3px_rgba(249,161,27,.18)]" : related.has(n.id) ? "" : "opacity-60"
              }`}
              style={{ left: `${n.x}%`, top: `${(n.y / 64) * 100}%`, width: `${n.w}%`, height: `${(n.h / 64) * 100}%` }}
            >
              {n.media === "top" || n.media === "wrist" ? (
                <Clip base={n.media === "top" ? MEDIA.top : MEDIA.wrist} autoPlay className="min-h-0 w-full flex-1 object-cover opacity-80" />
              ) : n.media === "trace" ? (
                <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="min-h-0 w-full flex-1 px-1.5 pt-1.5">
                  <path d={tracePath(EP3.series.left_shoulder, 100, 30, 3)} fill="none" stroke="#ecebe6" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
                  <path d={tracePath(EP3.series.right_elbow, 100, 30, 3)} fill="none" stroke="#9a9a95" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                </svg>
              ) : n.media === "events" ? (
                <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="min-h-0 w-full flex-1 px-1.5 pt-1.5">
                  <path d={tracePath(EP3.series.left_gripper, 100, 30, 3)} fill="none" stroke="#ffd43b" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
                  {[21, 55].map((x) => (
                    <line key={x} x1={x} x2={x} y1={0} y2={30} stroke="#ffd43b" strokeWidth={1} strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
                  ))}
                </svg>
              ) : n.media === "sync" ? (
                <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="min-h-0 w-full flex-1 px-2 pt-2" aria-hidden>
                  {[5, 13, 21].map((y, k) => (
                    <g key={y}>
                      <line x1={0} x2={100} y1={y} y2={y} stroke="rgba(255,255,255,.15)" vectorEffect="non-scaling-stroke" />
                      {Array.from({ length: 10 }).map((_, j) => (
                        <rect key={j} x={j * 10 + 1} y={y - 2.5} width={7} height={5} fill={k === 2 ? "#9a9a95" : "#ecebe6"} opacity={0.75} />
                      ))}
                    </g>
                  ))}
                  <line x1={50} x2={50} y1={0} y2={30} stroke="#ffd43b" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                </svg>
              ) : n.media === "pose" ? (
                <svg viewBox="0 0 100 30" className="min-h-0 w-full flex-1 pt-1.5" aria-hidden>
                  <ellipse cx={50} cy={15} rx={16} ry={9} fill="rgba(238,85,36,.12)" stroke="#ee5524" strokeDasharray="1.5 2" />
                  <path d="M50 5v20M36 15h28" stroke="#ecebe6" strokeWidth={0.8} />
                  <path d="M50 15l9-5" stroke="#ffd43b" strokeWidth={1.2} />
                </svg>
              ) : n.media === "contact" ? (
                <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="min-h-0 w-full flex-1 px-2 pt-2" aria-hidden>
                  <rect x={46} y={0} width={14} height={30} fill="rgba(238,85,36,.15)" />
                  <line x1={0} x2={100} y1={22} y2={22} stroke="rgba(255,255,255,.25)" vectorEffect="non-scaling-stroke" />
                  <line x1={53} x2={53} y1={2} y2={28} stroke="#ee5524" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
                </svg>
              ) : n.media === "dataset" ? (
                <svg viewBox="0 0 100 40" className="min-h-0 w-full flex-1 pt-2" aria-hidden>
                  {[2, 1, 0].map((k) => (
                    <path key={k} d={`M50 ${8 + k * 8} l22 6 -22 6 -22 -6 Z`} fill={k === 0 ? "rgba(249,161,27,.25)" : "#0c0d10"} stroke={k === 0 ? "#f9a11b" : "#ecebe6"} strokeWidth={0.8} />
                  ))}
                </svg>
              ) : null}
              <span className="block px-2 pt-1 font-mono text-[10.5px] leading-tight text-fg">{n.title}</span>
              <span className="block truncate px-2 pb-1 font-mono text-[9px] leading-tight text-faint">{n.meta}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-2 font-mono text-[10px] tracking-[0.08em] text-faint uppercase sm:hidden">Swipe to see the full lineage →</p>
      {/* legend + what the selected node is */}
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10.5px] tracking-[0.06em] text-dim uppercase">
        {(["recorded", "derived", "estimated"] as const).map((k) => (
          <span key={k} className="flex items-center gap-2">
            <svg width="22" height="6" aria-hidden>
              <line x1="0" x2="22" y1="3" y2="3" stroke={STYLE[k].stroke} strokeWidth="1.6" strokeDasharray={STYLE[k].dash} />
            </svg>
            {STYLE[k].label}
          </span>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={sel}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.25 }}
          className="mt-3 rounded-md border border-white/10 bg-ink px-4 py-3"
        >
          <p className="font-mono text-[11px] tracking-[0.08em] uppercase">
            <span className="text-fg">{s.title}</span>
            <span className={s.kind === "estimated" ? "text-ember" : s.kind === "derived" ? "text-sun" : "text-dim"}> · {STYLE[s.kind].label}</span>
          </p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-dim">{s.step}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
