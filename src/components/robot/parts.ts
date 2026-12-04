import type { ReactNode } from "react";
import type { P } from "./sketch";

/** One separable part of a robot drawing, and the data label it opens up to. */
export type PartDef = {
  key: string;
  n: string; // 01–06, bottom of the robot to the tip
  title: string;
  sub: string;
  /** Where the part moves to when the drawing is fully open (SVG units). */
  explode: { x: number; y: number; r?: number };
  /** Point on the assembled part where the label's leader line starts. */
  anchor: P;
  /** Fixed label position; the leader runs from the opened part to here. */
  label: { x: number; y: number; align: "start" | "end" };
  /** Drawing order: lower draws first (further back). */
  z: number;
  draw: () => ReactNode;
  /** Optional layer drawn on top of every part, moving with this part. */
  over?: () => ReactNode;
};

export type Robot = {
  id: "manipulator" | "humanoid";
  name: string;
  drawingNo: string;
  parts: PartDef[];
  /** Floor line y, or null for robots that aren't floor-mounted. */
  floor: number | null;
};

/** The six data layers, shared by both robots so the story stays the same when you switch. */
export const LAYER_COPY = {
  "01": { title: "Progress & telemetry", sub: "progress · synced at 100 Hz" },
  "02": { title: "Recovery", sub: "back off · re-align · retry" },
  "03": { title: "Failure & cause", sub: "what went wrong · evidence" },
  "04": { title: "Outcome", sub: "seated · blocked · partial" },
  "05": { title: "Actions", sub: "approach · align · insert" },
  "06": { title: "Contact & force", sub: "grasp · force · tactile" },
} as const;

/** Scroll timeline, as fractions of the pinned hero's scroll distance. */
export const OPEN = { start: 0.07, step: 0.115, dur: 0.11 };
/** Parts open from the tip (06) down to the base (01). */
export const openIndex = (n: string) => 6 - Number(n);
export const partStart = (n: string) => OPEN.start + openIndex(n) * OPEN.step;
