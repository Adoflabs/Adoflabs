/** The five layers of the Physical Data Engine, bottom to top. */
export interface Layer {
  n: string;
  name: string;
  line: string;
}

export const LAYERS: Layer[] = [
  {
    n: "01",
    name: "Capture",
    line: "New physical experience from real robots and people: successes, failures and recoveries, with video, force and joint data.",
  },
  {
    n: "02",
    name: "Validate & process",
    line: "Every stream synced, cleaned and quality-gated. Bad captures go to quarantine. Data you already have enters here.",
  },
  {
    n: "03",
    name: "Consequence intelligence",
    line: "Each action labelled with what it caused: the outcome, the failure and its cause, the recovery and the progress.",
  },
  {
    n: "04",
    name: "Verify",
    line: "Four levels of checks: data integrity, semantic accuracy, physical and causal validity, and learning utility.",
  },
  {
    n: "05",
    name: "Model-ready export",
    line: "Delivered in the format your model learns from: world model, VLA, VLM, reward, RL or evaluation.",
  },
];

/** Scroll timeline (fractions of the pinned hero's scroll distance). */
export const TIMELINE = {
  first: 0.06, // first plate starts dropping
  step: 0.145, // gap between plate starts
  drop: 0.11, // drop duration
  explode: [0.8, 0.93] as const, // stack spreads + output beam
};

export function plateStart(i: number): number {
  return TIMELINE.first + i * TIMELINE.step;
}
