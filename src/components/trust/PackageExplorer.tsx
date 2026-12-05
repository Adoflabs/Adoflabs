"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { MEDIA } from "./aloha";
import { Clip } from "./Clip";
import { useAutoCycle } from "./Verification";

const EASE = [0.22, 1, 0.36, 1] as const;

type Item = { file: string; title: string; text: string; icon: string };
const ITEMS: Item[] = [
  { file: "data/", title: "Data & representations", text: "Raw recordings or engineered datasets", icon: "M2 4.5h4.5l1.5 1.5H14v7H2Z" },
  { file: "schema.json", title: "Schema & metadata", text: "Structure, units and conventions", icon: "M5.5 2.5C4 2.5 4 4 4 5s-1.5 3-1.5 3S4 9 4 11s0 2.5 1.5 2.5 M10.5 2.5C12 2.5 12 4 12 5s1.5 3 1.5 3S12 9 12 11s0 2.5-1.5 2.5" },
  { file: "quality_report.html", title: "Quality report", text: "Validation results and acceptance criteria", icon: "M3 13V8 M6.5 13V4 M10 13V6.5 M13.5 13V2.5" },
  { file: "processing_log.jsonl", title: "Processing history", text: "Sources, transformations and exclusions", icon: "M3 3h10 M3 6.5h7 M3 10h10 M3 13.5h5" },
  { file: "DATASHEET.md", title: "Dataset documentation", text: "Intended use and known limitations", icon: "M4 2h6l3 3v9H4Z M10 2v3h3" },
  { file: "rights.yaml", title: "Data rights & permissions", text: "Agreed ownership and usage terms", icon: "M8 2 3 4v4c0 3 2.2 5.2 5 6 2.8-.8 5-3 5-6V4Z" },
];

export function PackageExplorer() {
  const [cur, pick] = useAutoCycle(ITEMS, 4200);
  const i = ITEMS.indexOf(cur);

  return (
    <div className="grid overflow-hidden rounded-[18px] border border-white/[.08] bg-panel lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      {/* file tree */}
      <div className="border-b border-white/[.07] p-5 sm:p-7 lg:border-r lg:border-b-0">
        <p className="flex items-center gap-2 font-mono text-[12px] tracking-[0.04em] text-fg">
          <svg viewBox="0 0 16 16" className="h-4 w-4 text-amber" fill="none" stroke="currentColor" strokeWidth={1.4} aria-hidden>
            <path d="M2 4.5h4.5l1.5 1.5H14v7H2Z" />
          </svg>
          adoflabs_dataset_v1.3/
        </p>
        <ul className="mt-3 border-l border-white/10 pl-3">
          {ITEMS.map((it, n) => (
            <li key={it.file}>
              <button
                type="button"
                onMouseEnter={() => pick(it)}
                onFocus={() => pick(it)}
                onClick={() => pick(it)}
                aria-pressed={n === i}
                className={`group relative flex w-full items-start gap-3 rounded-md px-3 py-3 text-left transition-colors ${n === i ? "bg-white/[.05]" : "hover:bg-white/[.03]"}`}
              >
                {n === i && <motion.span layoutId="pkg-bar" className="bg-grad absolute top-2 bottom-2 -left-[13px] w-[2px] rounded-full" transition={{ duration: 0.35, ease: EASE }} />}
                <svg viewBox="0 0 16 16" className={`mt-0.5 h-4 w-4 shrink-0 ${n === i ? "text-amber" : "text-faint"}`} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={it.icon} />
                </svg>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className={`text-[15px] ${n === i ? "text-fg" : "text-fg/80"}`}>{it.title}</span>
                    <span className="font-mono text-[10.5px] text-faint">{it.file}</span>
                  </span>
                  <span className="mt-0.5 block text-[13px] text-dim">{it.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* preview */}
      <div className="relative min-h-[360px] bg-ink/60 p-5 sm:p-7">
        <div className="mb-4 flex items-center justify-between font-mono text-[10.5px] tracking-[0.1em] text-faint uppercase">
          <span>Preview · {cur.file}</span>
          <span>example</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={cur.file} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: EASE }}>
            {PREVIEWS[i]}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- previews ---------- */

function Code({ children }: { children: ReactNode }) {
  return <pre className="overflow-x-auto rounded-md border border-white/[.08] bg-black/40 p-4 font-mono text-[11.5px] leading-[1.7] text-dim">{children}</pre>;
}
const K = ({ c }: { c: string }) => <span className="text-sun">{c}</span>;
const V = ({ c }: { c: string }) => <span className="text-fg">{c}</span>;

const QUALITY: [string, number, string][] = [
  ["Frame completeness", 100, "400 / 400 frames"],
  ["Stream sync ≤ 2 ms", 99.6, "all cameras"],
  ["Joint values within limits", 100, "14 / 14 joints"],
  ["Gripper visible during grasp", 96, "2 flagged"],
  ["Episodes accepted", 94, "47 / 50"],
];

const LOG: [string, string, string][] = [
  ["ingest", "4 cameras + joint state", "text-fg"],
  ["sync", "streams aligned to 50 Hz · max offset 1.8 ms", "text-fg"],
  ["derive", "grasp events from gripper signal", "text-sun"],
  ["estimate", "cup pose · ±4 mm", "text-ember"],
  ["correct", "ep 012 re-synced · Δt 18 ms", "text-sun"],
  ["exclude", "ep 040 · incomplete grasp", "text-ember"],
  ["package", "v1.3 · 47 episodes", "text-fg"],
];

const PREVIEWS: ReactNode[] = [
  // data
  <div key="data">
    <div className="grid grid-cols-2 gap-2">
      {[MEDIA.top, MEDIA.wrist].map((src, n) => (
        <div key={src} className="relative overflow-hidden rounded-md border border-white/10 bg-black">
          <Clip base={src} autoPlay className="block aspect-[4/3] w-full object-cover" />
          <span className="absolute top-2 left-2 rounded bg-black/65 px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.08em] text-fg uppercase">{n ? "cam_left_wrist" : "cam_high"}</span>
        </div>
      ))}
    </div>
    <div className="mt-4 grid grid-cols-3 gap-2 font-mono">
      {[["50", "episodes"], ["4", "cameras"], ["14", "DoF state"]].map(([n, l]) => (
        <div key={l} className="rounded-md border border-white/[.08] px-3 py-2.5">
          <p className="text-[20px] text-fg tabular-nums">{n}</p>
          <p className="text-[10px] tracking-[0.08em] text-faint uppercase">{l}</p>
        </div>
      ))}
    </div>
  </div>,
  // schema
  <Code key="schema">
    {"{\n  "}<K c={'"fps"'} />: <V c="50" />,{"\n  "}<K c={'"observation.images.cam_high"'} />: {"{ "}<K c={'"shape"'} />: <V c="[480, 640, 3]" />, <K c={'"dtype"'} />: <V c={'"video"'} />{" },\n  "}
    <K c={'"observation.state"'} />: {"{ "}<K c={'"shape"'} />: <V c="[14]" />, <K c={'"unit"'} />: <V c={'"rad"'} />, <K c={'"origin"'} />: <V c={'"recorded"'} />{" },\n  "}
    <K c={'"grasp_events"'} />: {"{ "}<K c={'"origin"'} />: <V c={'"derived"'} />, <K c={'"from"'} />: <V c={'"*_gripper"'} />{" },\n  "}
    <K c={'"cup_pose"'} />: {"{ "}<K c={'"origin"'} />: <V c={'"estimated"'} />, <K c={'"sigma_mm"'} />: <V c="4" />{" },\n  "}
    <K c={'"frame"'} />: <V c={'"right-handed · z up · metres"'} />
    {"\n}"}
  </Code>,
  // quality
  <div key="quality" className="flex flex-col gap-3.5">
    {QUALITY.map(([k, v, note], n) => (
      <div key={k}>
        <div className="flex justify-between font-mono text-[11.5px]">
          <span className="text-fg">{k}</span>
          <span className="text-dim tabular-nums">
            {v}% <span className="text-faint">· {note}</span>
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[.06]">
          <motion.div initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.9, delay: n * 0.08, ease: EASE }} className={`h-full rounded-full ${v === 100 ? "bg-[#8fdc9a]" : "bg-grad"}`} />
        </div>
      </div>
    ))}
    <p className="mt-1 font-mono text-[10.5px] text-faint">Acceptance criteria agreed before production · illustrative values</p>
  </div>,
  // processing log
  <ol key="log" className="relative ml-1 border-l border-white/10">
    {LOG.map(([step, text, tone], n) => (
      <motion.li key={step + n} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: n * 0.07, duration: 0.35 }} className="relative py-2 pl-5 font-mono text-[11.5px]">
        <span className="absolute top-[13px] -left-[4.5px] h-2 w-2 rounded-full border border-white/30 bg-ink" />
        <span className={`inline-block w-[74px] uppercase ${tone}`}>{step}</span>
        <span className="text-dim">{text}</span>
      </motion.li>
    ))}
  </ol>,
  // datasheet
  <div key="sheet" className="grid gap-3 sm:grid-cols-2">
    <div className="rounded-md border border-white/[.08] p-4">
      <p className="font-mono text-[10.5px] tracking-[0.1em] text-[#8fdc9a] uppercase">Intended use</p>
      <ul className="mt-3 space-y-2 text-[13px] text-dim">
        <li>• Imitation learning for bimanual grasping</li>
        <li>• Post-training a manipulation policy</li>
        <li>• Evaluating grasp detection</li>
      </ul>
    </div>
    <div className="rounded-md border border-ember/30 p-4">
      <p className="font-mono text-[10.5px] tracking-[0.1em] text-ember uppercase">Known limitations</p>
      <ul className="mt-3 space-y-2 text-[13px] text-dim">
        <li>• One table, fixed lighting</li>
        <li>• Cups only: no other object classes</li>
        <li>• ALOHA embodiment: transfer not verified</li>
      </ul>
    </div>
  </div>,
  // rights
  <Code key="rights">
    <K c="owner" />: <V c="customer" />
    {"\n"}
    <K c="usage" />: <V c="[training, evaluation]" />
    {"\n"}
    <K c="redistribution" />: <V c="not permitted" />
    {"\n"}
    <K c="access" />: <V c="[customer_team, adoflabs_project]" />
    {"\n"}
    <K c="retention" />: <V c="agreed term, then deleted" />
    {"\n"}
    <K c="reuse" />: <span className="text-ember">requires written customer authorization</span>
  </Code>,
];
