"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;
const EMAIL = "hello@adoflabs.com";

type Opt = { id: string; title: string; text?: string; icon?: string };

/* Line icons, 16 × 16. */
const I = {
  capture: "M2.5 5h2l1.2-1.8h4.6L11.5 5h2v7.5h-11Z M8 10.6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  engineer: "M3 4.5h10M3 8h10M3 11.5h10 M5.5 3v3M10.5 6.5v3M7 10v3",
  both: "M2.5 8h11 M8 2.5v11",
  unsure: "M6 6a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2v.5 M8 11.8v.2",
  robot: "M5 5.5h6v5H5Z M8 3v2.5 M6.5 13l.5-2.5M9.5 13 9 10.5 M3 8h2M11 8h2",
  world: "M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11Z M2.5 8h11 M8 2.5c-2 2.8-2 8.2 0 11M8 2.5c2 2.8 2 8.2 0 11",
  foundation: "M2.5 13h11 M4 13V8M8 13V5M12 13V3",
  improve: "M3 12.5 6.5 9l2.5 2.5 4-5 M10 6.5h3v3",
  pre: "M8 2.5 13.5 5.5 8 8.5 2.5 5.5Z M2.5 8.5 8 11.5l5.5-3 M2.5 11 8 14l5.5-3",
  post: "M8 2.5v3M8 10.5v3M2.5 8h3M10.5 8h3 M8 9.6a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2Z",
};

const NEED: Opt[] = [
  { id: "Data production", title: "Data production", text: "Capture new physical-world data for my tasks.", icon: I.capture },
  { id: "Data engineering", title: "Data engineering", text: "Make data I already have training-ready.", icon: I.engineer },
  { id: "Production + engineering", title: "Both", text: "New capture and work on existing data.", icon: I.both },
  { id: "Not sure yet", title: "Not sure yet", text: "Help me figure out what I need.", icon: I.unsure },
];
const MODEL: Opt[] = [
  { id: "Robotics & humanoids", title: "Robotics & humanoids", text: "Manipulation, locomotion, whole-body control.", icon: I.robot },
  { id: "World models", title: "World models", text: "Physical dynamics and consequences.", icon: I.world },
  { id: "Foundation models", title: "Foundation models", text: "Broad, diverse physical experience.", icon: I.foundation },
  { id: "Model improvement", title: "Model improvement", text: "Failures, recovery and edge cases.", icon: I.improve },
];
const STAGE: Opt[] = [
  { id: "Pre-training", title: "Pre-training", text: "Build general physical understanding.", icon: I.pre },
  { id: "Post-training", title: "Post-training", text: "Teach specific skills and behaviours.", icon: I.post },
  { id: "Pre- and post-training", title: "Both", text: "A pipeline that feeds both stages.", icon: I.both },
  { id: "Exploring", title: "Still exploring", text: "We're scoping the problem.", icon: I.unsure },
];
const SIGNALS = [
  ["VO", "Visual observations"],
  ["DG", "Depth & geometry"],
  ["OT", "Object tracking & pose"],
  ["HB", "Hand & body pose"],
  ["RS", "Robot states & actions"],
  ["TS", "Action segmentation"],
  ["CF", "Contact & force"],
  ["ST", "State transitions"],
  ["TP", "Task progress"],
  ["FE", "Failure events"],
  ["CR", "Recovery actions"],
  ["AO", "Alternative outcomes"],
] as const;
const SCALE = ["Pilot · under 100 h", "100 – 1,000 h", "1,000 – 10,000 h", "10,000 h +", "Not sure yet"];
const TIMELINE = ["As soon as possible", "Within 3 months", "3 – 6 months", "Just exploring"];
const FORMATS = ["LeRobot", "RLDS", "HDF5", "Parquet", "MP4 + JSON", "Custom schema"];

const STEPS = [
  { n: "01", label: "Need", q: "What do you need?", hint: "Pick the one closest to where you are." },
  { n: "02", label: "Model", q: "What are you training?", hint: "The kind of model this data is for." },
  { n: "03", label: "Stage", q: "Which training stage?", hint: "Where the data enters your pipeline." },
  { n: "04", label: "Signals", q: "Which signals matter?", hint: "Select all that apply. Skip if you're not sure." },
  { n: "05", label: "Scale", q: "How much, and by when?", hint: "Rough answers are fine." },
  { n: "06", label: "You", q: "Who should we talk to?", hint: "We'll reply to this email." },
] as const;

type Brief = {
  need: string | null;
  model: string | null;
  stage: string | null;
  signals: string[];
  scale: string | null;
  timeline: string | null;
  formats: string[];
  name: string;
  email: string;
  company: string;
  role: string;
  note: string;
};
const EMPTY: Brief = { need: null, model: null, stage: null, signals: [], scale: null, timeline: null, formats: [], name: "", email: "", company: "", role: "", note: "" };

const validEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

function briefText(b: Brief, id: string) {
  const sig = b.signals.length ? SIGNALS.filter(([c]) => b.signals.includes(c)).map(([, t]) => t).join(", ") : "Not sure yet";
  return [
    `Dataset brief ${id}`,
    "",
    `Need: ${b.need ?? "—"}`,
    `Model: ${b.model ?? "—"}`,
    `Training stage: ${b.stage ?? "—"}`,
    `Signals: ${sig}`,
    `Scale: ${b.scale ?? "—"}`,
    `Timeline: ${b.timeline ?? "—"}`,
    `Formats: ${b.formats.length ? b.formats.join(", ") : "—"}`,
    "",
    `Name: ${b.name}`,
    `Email: ${b.email}`,
    `Company: ${b.company || "—"}`,
    `Role: ${b.role || "—"}`,
    "",
    b.note ? `Notes:\n${b.note}` : "",
  ].join("\n");
}

/* ------------------------------------------------------------------ */

export function ContactBuilder() {
  const [b, setB] = useState<Brief>(EMPTY);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [sent, setSent] = useState(false);
  const [tried, setTried] = useState(false);
  const [id, setId] = useState("ADF-····");
  const [copied, setCopied] = useState<string | null>(null);
  const advance = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(advance.current), []);

  // A short reference for the brief, made on the first answer (never during render).
  const stamp = () => setId((v) => (v.includes("·") ? `ADF-${Math.random().toString(36).slice(2, 6).toUpperCase()}` : v));
  const set = <K extends keyof Brief>(k: K, v: Brief[K]) => {
    stamp();
    setB((x) => ({ ...x, [k]: v }));
  };
  const toggle = (k: "signals" | "formats", v: string) => {
    stamp();
    setB((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((s) => s !== v) : [...x[k], v] }));
  };

  const go = (n: number) => {
    window.clearTimeout(advance.current);
    setDir(n > step ? 1 : -1);
    setStep(Math.max(0, Math.min(STEPS.length - 1, n)));
  };
  /** Single-choice steps move on by themselves after a beat. */
  const pick = (k: "need" | "model" | "stage", v: string) => {
    set(k, v);
    window.clearTimeout(advance.current);
    advance.current = window.setTimeout(() => {
      setDir(1);
      setStep((s) => Math.min(STEPS.length - 1, s + 1));
    }, 380);
  };

  const done = [b.need, b.model, b.stage, b.signals.length > 0, b.scale && b.timeline, b.name.trim() && validEmail(b.email)].map(Boolean);
  const progress = done.filter(Boolean).length / done.length;
  const canSend = b.name.trim().length > 0 && validEmail(b.email);

  const mailto = useMemo(
    () => `mailto:${EMAIL}?subject=${encodeURIComponent(`Dataset brief ${id}${b.company ? ` · ${b.company}` : ""}`)}&body=${encodeURIComponent(briefText(b, id))}`,
    [b, id],
  );

  const send = () => {
    setTried(true);
    if (!canSend) return;
    setSent(true);
    window.location.href = mailto;
  };

  const copy = (what: "brief" | "email") => {
    navigator.clipboard?.writeText(what === "brief" ? briefText(b, id) : EMAIL);
    setCopied(what);
    window.setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-14 pb-20 sm:px-8 lg:px-12 lg:pt-20 lg:pb-28">
      {/* ---------- intro ---------- */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-20">
        <div>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="font-mono text-[11px] tracking-[0.14em] text-amber uppercase">
            Talk to us
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.05, ease: EASE }}
            className="mt-4 text-[clamp(32px,4vw,60px)] leading-[1.02] font-normal tracking-[-0.035em] text-balance"
          >
            Tell us what your robot <span className="text-grad">needs to learn.</span>
          </motion.h1>
        </div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.12, ease: EASE }}>
          <p className="max-w-[34rem] text-[16px] leading-relaxed text-dim">
            Build a short dataset brief in about two minutes. The founders read every brief and reply personally to scope
            the data with you.
          </p>
          <button
            type="button"
            onClick={() => copy("email")}
            className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[.03] px-4 py-2 font-mono text-[12px] text-dim transition-colors hover:border-white/30 hover:text-fg"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-ember" aria-hidden />
            {copied === "email" ? "Copied ✓" : `Prefer email? ${EMAIL}`}
          </button>
        </motion.div>
      </div>

      {/* ---------- builder ---------- */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.18, ease: EASE }}
        className="mt-12 grid overflow-hidden rounded-[22px] border border-white/[.08] bg-panel lg:mt-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]"
      >
        {/* left: the steps */}
        <div className="flex min-w-0 flex-col border-white/[.08] max-lg:border-b lg:border-r">
          <StepRail step={step} done={done} sent={sent} onGo={go} />

          <div className="relative min-h-[440px] flex-1 overflow-hidden">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              {sent ? (
                <Sent key="sent" id={id} mailto={mailto} copied={copied === "brief"} onCopy={() => copy("brief")} onEdit={() => { setSent(false); go(0); }} />
              ) : (
                <motion.div
                  key={step}
                  custom={dir}
                  initial={{ opacity: 0, x: dir * 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: dir * -20 }}
                  transition={{ duration: 0.38, ease: EASE }}
                  className="p-5 sm:p-8 lg:p-10"
                >
                  <p className="font-mono text-[11px] tracking-[0.14em] uppercase">
                    <span className="text-ember">{STEPS[step].n} /</span> <span className="text-faint">{STEPS.length.toString().padStart(2, "0")}</span>
                  </p>
                  <h2 className="mt-3 text-[clamp(24px,2.3vw,34px)] leading-[1.1] tracking-[-0.025em]">{STEPS[step].q}</h2>
                  <p className="mt-2 text-[14.5px] text-dim">{STEPS[step].hint}</p>

                  <div className="mt-7">
                    {step === 0 && <Choices opts={NEED} value={b.need} onPick={(v) => pick("need", v)} />}
                    {step === 1 && <Choices opts={MODEL} value={b.model} onPick={(v) => pick("model", v)} />}
                    {step === 2 && <Choices opts={STAGE} value={b.stage} onPick={(v) => pick("stage", v)} />}
                    {step === 3 && <SignalPicker value={b.signals} onToggle={(v) => toggle("signals", v)} onAll={(all) => set("signals", all ? SIGNALS.map(([c]) => c) : [])} />}
                    {step === 4 && (
                      <div className="space-y-6">
                        <Pills label="Approximate volume" opts={SCALE} value={b.scale ? [b.scale] : []} onToggle={(v) => set("scale", v)} />
                        <Pills label="Timeline" opts={TIMELINE} value={b.timeline ? [b.timeline] : []} onToggle={(v) => set("timeline", v)} />
                        <Pills label="Delivery format · optional, select any" opts={FORMATS} value={b.formats} onToggle={(v) => toggle("formats", v)} multi />
                      </div>
                    )}
                    {step === 5 && <About b={b} set={set} tried={tried} />}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {!sent && (
            <div className="flex items-center justify-between gap-3 border-t border-white/[.08] px-5 py-4 sm:px-8 lg:px-10">
              <button
                type="button"
                onClick={() => go(step - 1)}
                disabled={step === 0}
                className="rounded-full px-4 py-2.5 text-[13.5px] text-dim transition-colors enabled:hover:bg-white/[.05] enabled:hover:text-fg disabled:opacity-30"
              >
                ← Back
              </button>
              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => go(step + 1)}
                  className="group inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-[13.5px] font-medium text-ink transition-transform hover:-translate-y-px"
                >
                  {(step === 3 && b.signals.length === 0) || (step < 3 && !done[step]) ? "Skip" : "Continue"}
                  <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>→</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={send}
                  className={`group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-medium transition-all hover:-translate-y-px ${canSend ? "bg-grad text-black" : "bg-white/10 text-dim"}`}
                >
                  Send brief
                  <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>→</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* right: the brief, filling in live */}
        <BriefCard b={b} id={id} progress={progress} onGo={(n) => { setSent(false); go(n); }} />
      </motion.div>

      {/* ---------- what happens next ---------- */}
      <ol className="mt-12 grid gap-px overflow-hidden rounded-[18px] border border-white/[.08] bg-white/[.08] sm:grid-cols-3 lg:mt-16">
        {[
          ["01", "We read your brief", "A founder reviews what you need: tasks, signals, scale and format."],
          ["02", "Scoping call", "A short call to agree acceptance criteria, environments and delivery."],
          ["03", "Pilot proposal", "A scoped pilot with a clear quality report, before anything larger."],
        ].map(([n, t, d], i) => (
          <motion.li
            key={n}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}
            className="bg-panel p-6 lg:p-8"
          >
            <p className="font-mono text-[11px] tracking-[0.14em] text-ember">{n}</p>
            <p className="mt-3 text-[18px] tracking-[-0.015em]">{t}</p>
            <p className="mt-2 text-[14px] leading-relaxed text-dim">{d}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function StepRail({ step, done, sent, onGo }: { step: number; done: boolean[]; sent: boolean; onGo: (n: number) => void }) {
  return (
    <div className="flex overflow-x-auto border-b border-white/[.08]" role="tablist" aria-label="Brief steps">
      {STEPS.map((s, i) => {
        const on = !sent && i === step;
        return (
          <button
            key={s.n}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onGo(i)}
            className={`relative flex min-w-[96px] flex-1 items-center gap-2 px-4 py-4 text-left font-mono text-[11px] tracking-[0.1em] uppercase transition-colors ${i > 0 ? "border-l border-white/[.08]" : ""} ${
              on ? "bg-white/[.03] text-fg" : "text-faint hover:text-dim"
            }`}
          >
            <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border text-[8px] transition-colors ${done[i] ? "border-amber bg-amber text-black" : on ? "border-ember" : "border-white/20"}`}>
              {done[i] ? "✓" : ""}
            </span>
            {s.label}
            {on && <motion.span layoutId="brief-step" className="bg-grad absolute inset-x-0 bottom-0 h-[2px]" transition={{ duration: 0.4, ease: EASE }} />}
          </button>
        );
      })}
    </div>
  );
}

function Glyph({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function Choices({ opts, value, onPick }: { opts: Opt[]; value: string | null; onPick: (v: string) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
      {opts.map((o, i) => {
        const on = value === o.id;
        return (
          <motion.button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onPick(o.id)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 + i * 0.05, ease: EASE }}
            className={`group relative flex items-start gap-4 rounded-2xl border p-4 text-left transition-colors duration-200 sm:p-5 ${
              on ? "border-amber/70 bg-amber/[.07]" : "border-white/10 bg-ink hover:border-white/25"
            }`}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-colors ${on ? "border-amber/60 text-amber" : "border-white/10 text-dim group-hover:text-fg"}`}>
              <Glyph d={o.icon!} className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 pr-5">
              <span className="block text-[15.5px] font-medium tracking-[-0.01em] text-fg">{o.title}</span>
              <span className="mt-1 block text-[13.5px] leading-snug text-dim">{o.text}</span>
            </span>
            <span className={`absolute top-4 right-4 grid h-5 w-5 place-items-center rounded-full border transition-all ${on ? "scale-100 border-amber bg-amber text-black" : "scale-90 border-white/15 text-transparent"}`}>
              <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path d="M2.5 6.2 5 8.5l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

function SignalPicker({ value, onToggle, onAll }: { value: string[]; onToggle: (v: string) => void; onAll: (all: boolean) => void }) {
  const all = value.length === SIGNALS.length;
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {SIGNALS.map(([code, title], i) => {
          const on = value.includes(code);
          return (
            <motion.button
              key={code}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(code)}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: i * 0.025, ease: EASE }}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left transition-colors duration-200 ${
                on ? "border-amber/70 bg-amber/[.07] text-fg" : "border-white/10 bg-ink text-dim hover:border-white/25 hover:text-fg"
              }`}
            >
              <span className={`w-7 shrink-0 font-mono text-[10.5px] tracking-[0.06em] ${on ? "text-amber" : "text-faint"}`}>{code}</span>
              <span className="text-[13px] leading-tight">{title}</span>
            </motion.button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between font-mono text-[11px] tracking-[0.08em] uppercase">
        <span className="text-faint">{value.length} / 12 selected</span>
        <button type="button" onClick={() => onAll(!all)} className="text-dim transition-colors hover:text-fg">
          {all ? "Clear all" : "Select all"}
        </button>
      </div>
    </div>
  );
}

function Pills({ label, opts, value, onToggle, multi = false }: { label: string; opts: string[]; value: string[]; onToggle: (v: string) => void; multi?: boolean }) {
  return (
    <fieldset>
      <legend className="font-mono text-[11px] tracking-[0.1em] text-faint uppercase">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {opts.map((o) => {
          const on = value.includes(o);
          return (
            <button
              key={o}
              type="button"
              role={multi ? undefined : "radio"}
              aria-checked={multi ? undefined : on}
              aria-pressed={multi ? on : undefined}
              onClick={() => onToggle(o)}
              className={`rounded-full border px-4 py-2 text-[13.5px] transition-colors duration-200 ${
                on ? "border-amber/70 bg-amber/[.08] text-fg" : "border-white/10 bg-ink text-dim hover:border-white/25 hover:text-fg"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function Field({ label, value, onChange, type = "text", error, autoComplete, required = false }: { label: string; value: string; onChange: (v: string) => void; type?: string; error?: string; autoComplete?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="font-mono text-[11px] tracking-[0.1em] text-faint uppercase">
        {label}
        {required && <span className="text-ember"> *</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        className={`mt-2 block w-full rounded-xl border bg-ink px-4 py-3 text-[15px] text-fg outline-none transition-colors placeholder:text-faint focus:border-amber/70 ${error ? "border-ember/70" : "border-white/10"}`}
      />
      <AnimatePresence>
        {error && (
          <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 block text-[12.5px] text-ember">
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

function About({ b, set, tried }: { b: Brief; set: <K extends keyof Brief>(k: K, v: Brief[K]) => void; tried: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Name" value={b.name} onChange={(v) => set("name", v)} autoComplete="name" required error={tried && !b.name.trim() ? "Tell us your name." : undefined} />
      <Field label="Work email" type="email" value={b.email} onChange={(v) => set("email", v)} autoComplete="email" required error={tried && !validEmail(b.email) ? "Enter a valid email so we can reply." : undefined} />
      <Field label="Company" value={b.company} onChange={(v) => set("company", v)} autoComplete="organization" />
      <Field label="Role" value={b.role} onChange={(v) => set("role", v)} autoComplete="organization-title" />
      <label className="block sm:col-span-2">
        <span className="font-mono text-[11px] tracking-[0.1em] text-faint uppercase">Anything else · tasks, robots, environments</span>
        <textarea
          value={b.note}
          onChange={(e) => set("note", e.target.value)}
          rows={3}
          className="mt-2 block w-full resize-none rounded-xl border border-white/10 bg-ink px-4 py-3 text-[15px] leading-relaxed text-fg outline-none transition-colors focus:border-amber/70"
        />
      </label>
    </div>
  );
}

/* A repeating signal for each lane; the period is 24 so the scroll loops seamlessly. */
function lane(i: number, y: number) {
  const pts: string[] = [];
  for (let x = 0; x <= 288; x += 2) {
    const t = (x / 24) * Math.PI * 2;
    const k = i % 4;
    const v = k === 0 ? Math.sin(t) : k === 1 ? (Math.sin(t) > 0 ? 1 : -1) * 0.7 : k === 2 ? Math.pow(Math.max(0, Math.sin(t)), 6) * 2 - 0.6 : ((x % 24) / 24) * 2 - 1;
    pts.push(`${x === 0 ? "M" : "L"}${x} ${(y + v * 3).toFixed(2)}`);
  }
  return pts.join(" ");
}

function BriefCard({ b, id, progress, onGo }: { b: Brief; id: string; progress: number; onGo: (n: number) => void }) {
  const rows: [string, string | null, number][] = [
    ["Need", b.need, 0],
    ["Model", b.model, 1],
    ["Stage", b.stage, 2],
    ["Signals", b.signals.length ? `${b.signals.length} of 12 · ${b.signals.join(" ")}` : null, 3],
    ["Volume", b.scale, 4],
    ["Timeline", b.timeline, 4],
    ["Format", b.formats.length ? b.formats.join(", ") : null, 4],
    ["Contact", b.name ? `${b.name}${b.company ? ` · ${b.company}` : ""}` : null, 5],
  ];
  const pct = Math.round(progress * 100);

  return (
    <aside className="relative min-w-0 bg-ink/60 p-5 sm:p-8" aria-label="Your dataset brief">
      <div className="grid-paper pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative">
        <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.12em] uppercase">
          <span className="text-dim">Dataset brief</span>
          <span className="text-faint tabular-nums">{id}</span>
        </div>

        {/* completeness */}
        <div className="mt-4 flex items-center gap-3">
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/[.08]">
            <motion.div className="bg-grad h-full rounded-full" animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: EASE }} />
          </div>
          <span className="w-10 text-right font-mono text-[11px] text-dim tabular-nums">{pct}%</span>
        </div>

        {/* the selected signals, live */}
        <div className="mt-6 overflow-hidden rounded-xl border border-white/[.08] bg-ink">
          <svg viewBox="0 0 264 132" className="block h-auto w-full" aria-hidden>
            {SIGNALS.map(([code], i) => {
              const on = b.signals.includes(code);
              const y = 6 + i * 10.5;
              return (
                <g key={code}>
                  <text x={6} y={y + 3} className="font-mono" fontSize={6.5} fill={on ? "#f9a11b" : "#3a3b39"} style={{ transition: "fill .3s" }}>
                    {code}
                  </text>
                  <line x1={24} x2={258} y1={y} y2={y} stroke="rgba(255,255,255,.05)" />
                  <svg x={24} y={0} width={234} height={132} overflow="hidden">
                    <path
                      d={lane(i, y)}
                      fill="none"
                      stroke={on ? (i % 3 === 0 ? "#ffd43b" : i % 3 === 1 ? "#f9a11b" : "#ee5524") : "transparent"}
                      strokeWidth={1}
                      className="brief-wave motion-reduce:animate-none"
                      style={{ animationDuration: `${1.4 + (i % 4) * 0.35}s`, transition: "stroke .35s" }}
                    />
                  </svg>
                </g>
              );
            })}
          </svg>
        </div>

        <dl className="mt-6 divide-y divide-white/[.06] border-y border-white/[.06]">
          {rows.map(([k, v, n]) => (
            <div key={k} className="flex items-baseline gap-4 py-2.5">
              <dt className="w-[72px] shrink-0 font-mono text-[10.5px] tracking-[0.1em] text-faint uppercase">{k}</dt>
              <dd className="min-w-0 flex-1">
                <AnimatePresence mode="wait" initial={false}>
                  {v ? (
                    <motion.button
                      key={v}
                      type="button"
                      onClick={() => onGo(n)}
                      initial={{ opacity: 0, x: 6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="block max-w-full truncate text-left text-[13.5px] text-fg hover:text-amber"
                      title="Edit"
                    >
                      {v}
                    </motion.button>
                  ) : (
                    <motion.span key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="block h-[1px] w-full translate-y-[-3px] border-b border-dashed border-white/15" />
                  )}
                </AnimatePresence>
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-5 text-[12.5px] leading-relaxed text-faint">
          Your brief stays in your browser until you send it. Nothing is stored on this page.
        </p>
      </div>
    </aside>
  );
}

function Sent({ id, mailto, copied, onCopy, onEdit }: { id: string; mailto: string; copied: boolean; onCopy: () => void; onEdit: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="flex h-full flex-col justify-center p-5 sm:p-8 lg:p-10"
    >
      <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden>
        <circle cx={24} cy={24} r={22} fill="none" stroke="rgba(249,161,27,.35)" strokeWidth={1.5} />
        <motion.path d="M14 24.5 21 31l13-14" fill="none" stroke="#f9a11b" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.15, ease: EASE }} />
      </svg>
      <p className="mt-6 font-mono text-[11px] tracking-[0.14em] text-amber uppercase">Brief {id} ready</p>
      <h2 className="mt-3 max-w-[26rem] text-[clamp(24px,2.3vw,34px)] leading-[1.1] tracking-[-0.025em]">Your email app should open with the brief filled in.</h2>
      <p className="mt-3 max-w-[30rem] text-[14.5px] leading-relaxed text-dim">
        Send it and we&apos;ll reply personally. If nothing opened, copy the brief and email it to {EMAIL}.
      </p>
      <div className="mt-7 flex flex-wrap gap-2.5">
        <a href={mailto} className="bg-grad inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-medium text-black transition-transform hover:-translate-y-px">
          Open email again →
        </a>
        <button type="button" onClick={onCopy} className="rounded-full border border-white/15 px-5 py-2.5 text-[13.5px] text-fg transition-colors hover:border-white/30">
          {copied ? "Copied ✓" : "Copy brief"}
        </button>
        <button type="button" onClick={onEdit} className="rounded-full px-4 py-2.5 text-[13.5px] text-dim transition-colors hover:text-fg">
          Edit brief
        </button>
      </div>
    </motion.div>
  );
}
