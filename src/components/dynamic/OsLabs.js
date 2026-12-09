"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Plus, RotateCcw, Trash2, XCircle } from "lucide-react";
import { Badge, inputCls } from "@/components/ui";
import { QUIZ } from "./os-data";
import { needOf, pageSim, resourceRequest, safety, schedule } from "./os-engines";
import { useLocal } from "@/lib/useLocal";

const PALETTE = ["#bfdbfe", "#fde68a", "#bbf7d0", "#fecaca", "#ddd6fe", "#fbcfe8", "#a5f3fc", "#fed7aa"];
const colorOf = (label) => (label === "idle" ? "#e2e8f0" : PALETTE[(parseInt(String(label).replace(/\D/g, ""), 10) || 0) % PALETTE.length]);
const INK = "#0b1b33";
const btn = "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ring-1 ring-slate-200 transition hover:bg-slate-100 hover:text-orange-600";
const btnOn = "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-white shadow accent-gradient";
const num = (v, d = 0) => (Number.isFinite(parseInt(v, 10)) ? parseInt(v, 10) : d);

// ---- Gantt chart ----------------------------------------------------------
export function Gantt({ bars, title }) {
  const start = bars[0][1];
  const end = bars[bars.length - 1][2];
  const span = Math.max(1, end - start);
  const marks = [...new Set([bars[0][1], ...bars.map((b) => b[2])])];
  const pct = (x) => ((x - start) / span) * 100;
  return (
    <figure className="my-3 overflow-x-auto rounded-2xl bg-slate-50/60 p-3 ring-1 ring-slate-200">
      {title && <figcaption className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">{title}</figcaption>}
      <div className="min-w-[420px] pb-6">
        <div className="relative h-11 rounded-lg ring-1 ring-slate-300">
          {bars.map(([label, s, e], k) => (
            <div key={k} title={`${label}: ${s} → ${e}`} className="absolute top-0 grid h-full place-items-center border-r border-slate-400/60 text-sm font-bold" style={{ left: `${pct(s)}%`, width: `${pct(e) - pct(s)}%`, background: colorOf(label), color: INK }}>{label}</div>
          ))}
          {marks.map((m) => (
            <span key={m} className="absolute top-full mt-1 -translate-x-1/2 text-xs font-semibold tabular-nums text-slate-700" style={{ left: `${pct(m)}%` }}>{m}</span>
          ))}
        </div>
      </div>
    </figure>
  );
}

// ---- Static diagrams ------------------------------------------------------
const box = "rounded-lg border-2 border-slate-400 bg-surface px-3 py-1.5 text-center text-sm font-bold text-slate-900";

export function OsLayers() {
  return (
    <div className="mx-auto my-3 max-w-xl space-y-1 rounded-2xl bg-slate-50/60 p-4 ring-1 ring-slate-200">
      <div className="flex justify-around gap-2">{["User 1", "User 2", "User n"].map((u) => <div key={u} className={box}>{u}</div>)}</div>
      <div className="text-center text-slate-500" aria-hidden>↓ ↓ ↓</div>
      <div className="rounded-xl border-2 border-slate-500 p-3">
        <div className="grid grid-cols-[auto_1fr] items-center gap-3">
          <span className="text-sm font-extrabold text-slate-900">Software</span>
          <div className="flex justify-end gap-2"><div className={box}>System S/W</div><div className={box}>Application S/W</div></div>
        </div>
        <div className="my-1 text-right text-slate-500 pr-16" aria-hidden>↓ ↓</div>
        <div className={`${box} mx-auto w-3/4 border-orange-500`}>Operating System</div>
      </div>
      <div className="text-center text-slate-500" aria-hidden>↓</div>
      <div className="grid grid-cols-[auto_1fr] items-center gap-3 rounded-xl border-2 border-slate-500 p-3">
        <span className="text-sm font-extrabold text-slate-900">Hardware</span>
        <div className="flex justify-end gap-2">{["CPU", "RAM", "I/O"].map((h) => <div key={h} className={box}>{h}</div>)}</div>
      </div>
    </div>
  );
}

const FUNCS = [
  ["Memory Management", "Tracks every memory location, allocates memory to processes and takes it back when they finish."],
  ["Processor Management", "Decides which process gets the CPU and for how long (process scheduling)."],
  ["Device Management", "Controls I/O devices through drivers and buffers, and decides who may use a device."],
  ["File Management", "Creates, stores, protects and organises files and directories."],
  ["Control over system performance", "Watches response time and resource use so the system stays efficient."],
  ["Job accounting", "Keeps track of the time and resources used by jobs and users."],
  ["Coordination between other software and users", "Hands out compilers, interpreters, assemblers and other tools to users."],
];

export function OsFunctions() {
  const [open, setOpen] = useState(0);
  return (
    <div className="my-3 rounded-2xl bg-slate-50/60 p-4 ring-1 ring-slate-200">
      <div className="mx-auto mb-3 w-fit rounded-xl border-2 border-slate-500 px-5 py-1.5 text-center font-extrabold text-slate-900">Functions of OS</div>
      <div className="grid gap-2 sm:grid-cols-3">
        {FUNCS.map(([name], k) => (
          <button key={name} onClick={() => setOpen(k)} aria-pressed={open === k}
            className={`cursor-pointer rounded-lg border-2 px-3 py-2 text-sm font-bold transition ${k === 6 ? "sm:col-span-3" : ""} ${open === k ? "border-orange-500 bg-orange-50 text-orange-800" : "border-slate-400 bg-surface text-slate-900 hover:border-orange-300"}`}>{name}</button>
        ))}
      </div>
      <p className="mt-3 rounded-lg bg-surface/70 p-3 text-sm leading-relaxed text-slate-700"><Badge tone="amber">Added</Badge> <b>{FUNCS[open][0]}:</b> {FUNCS[open][1]}</p>
    </div>
  );
}

// ---- Process state diagram ------------------------------------------------
const STATES = {
  new: ["New", "The process is in the stage of being created."],
  ready: ["Ready", "The process has all the resources available that it needs to run, but the CPU is not currently working on this process's instructions."],
  running: ["Running", "The CPU is working on this process's instructions."],
  waiting: ["Waiting", "The process cannot run at the moment, because it is waiting for some resource to become available or for some event to occur."],
  terminated: ["Terminated", "The process has completed."],
};
const ORDER = ["new", "ready", "running", "waiting", "terminated"];
const TRANS = [
  ["new", "ready", "admitted", "M85 64 V152 H200", [92, 112, "start"]],
  ["ready", "running", "scheduler dispatch", "M310 140 H458", [384, 130, "middle"]],
  ["running", "ready", "interrupt", "M460 166 H312", [386, 186, "middle"]],
  ["running", "terminated", "exit", "M515 130 V42 H558", [524, 90, "start"]],
  ["running", "waiting", "I/O or event wait", "M515 174 V272 H442", [524, 232, "start"]],
  ["waiting", "ready", "I/O or event completion", "M330 272 H255 V176", [246, 236, "end"]],
];
const NODE = { new: [30, 20, 110], ready: [200, 130, 110], running: [460, 130, 110], waiting: [330, 250, 110], terminated: [560, 20, 120] };

export function StateDiagram() {
  const [cur, setCur] = useState("new");
  const [log, setLog] = useState(["new"]);
  const moves = TRANS.filter((t) => t[0] === cur);
  const go = (to) => { setCur(to); setLog((l) => [...l, to].slice(-8)); };
  return (
    <div className="my-3 space-y-3">
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ORDER.map((s, k) => (
          <li key={s}>
            <button onClick={() => { setCur(s); setLog([s]); }} aria-pressed={cur === s}
              className={`h-full w-full cursor-pointer rounded-xl p-3 text-left ring-1 transition ${cur === s ? "bg-orange-50 ring-orange-400" : "bg-surface/70 ring-slate-200 hover:ring-orange-300"}`}>
              <span className="font-bold text-slate-900">{k + 1}. {STATES[s][0]}</span> <span className="text-sm text-slate-700">- {STATES[s][1]}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="overflow-x-auto rounded-2xl bg-slate-50/60 p-3 ring-1 ring-slate-200">
        <svg viewBox="0 0 700 310" className="mx-auto w-full min-w-[560px] max-w-3xl" role="img" aria-label="Process state diagram">
          <defs>
            <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#475569" /></marker>
            <marker id="ah-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ea580c" /></marker>
          </defs>
          {TRANS.map(([from, to, label, d, [lx, ly, anchor]]) => {
            const on = from === cur;
            return (
              <g key={from + to}>
                <path d={d} fill="none" stroke={on ? "#ea580c" : "#475569"} strokeWidth={on ? 3 : 1.6} markerEnd={`url(#${on ? "ah-on" : "ah"})`} />
                <text x={lx} y={ly} textAnchor={anchor} fontSize="13" fontWeight="700" fill={on ? "#c2410c" : "#334155"}>{label}</text>
              </g>
            );
          })}
          {ORDER.map((s) => {
            const [x, y, w] = NODE[s];
            const on = s === cur;
            return (
              <g key={s} onClick={() => go(s)} style={{ cursor: "pointer" }}>
                <rect x={x} y={y} width={w} height="44" rx="6" fill={on ? "#fed7aa" : "#ffffff"} stroke={on ? "#ea580c" : "#334155"} strokeWidth={on ? 3 : 1.8} />
                <text x={x + w / 2} y={y + 28} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{STATES[s][0].toLowerCase()}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="rounded-xl bg-surface/70 p-3 ring-1 ring-slate-200">
        <p className="text-sm text-slate-700"><Badge tone="amber">Try it</Badge> Current state: <b className="text-orange-700">{STATES[cur][0]}</b>. {moves.length ? "Move the process with:" : "This is the end of the life cycle."}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {moves.map(([, to, label]) => <button key={to} onClick={() => go(to)} className={btn}>{label} → {STATES[to][0]}</button>)}
          {cur === "terminated" && <button onClick={() => { setCur("new"); setLog(["new"]); }} className={btn}><RotateCcw size={14} aria-hidden /> Start again</button>}
        </div>
        <p className="mt-2 text-xs text-slate-600">Path so far: {log.map((s) => STATES[s][0]).join(" → ")}</p>
      </div>
    </div>
  );
}

// ---- Deadlock graph -------------------------------------------------------
export function DeadlockGraph() {
  const [broken, setBroken] = useState(false);
  const line = (d, label, lx, ly, off, anchor = "middle") => (
    <g>
      <path d={d} fill="none" stroke={off ? "#94a3b8" : "#dc2626"} strokeWidth="2" strokeDasharray={off ? "5 5" : undefined} markerEnd="url(#dl)" />
      <text x={lx} y={ly} textAnchor={anchor} fontSize="14" fontWeight="700" fill="#334155">{label}</text>
    </g>
  );
  return (
    <div className="my-3 rounded-2xl bg-slate-50/60 p-3 ring-1 ring-slate-200">
      <svg viewBox="0 0 640 330" className="mx-auto w-full max-w-xl" role="img" aria-label="Deadlock resource graph">
        <defs><marker id="dl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#475569" /></marker></defs>
        <rect x="230" y="14" width="130" height="42" fill="#fff" stroke="#334155" strokeWidth="2" /><text x="295" y="41" textAnchor="middle" fontWeight="700" fontSize="15" fill={INK}>Resource 1</text>
        <rect x="230" y="274" width="130" height="42" fill="#fff" stroke="#334155" strokeWidth="2" /><text x="295" y="301" textAnchor="middle" fontWeight="700" fontSize="15" fill={INK}>Resource 2</text>
        <ellipse cx="90" cy="165" rx="70" ry="38" fill="#fff" stroke="#334155" strokeWidth="2" /><text x="90" y="171" textAnchor="middle" fontWeight="700" fontSize="15" fill={INK}>Process 1</text>
        <ellipse cx="500" cy="165" rx="70" ry="38" fill="#fff" stroke="#334155" strokeWidth="2" /><text x="500" y="171" textAnchor="middle" fontWeight="700" fontSize="15" fill={INK}>Process 2</text>
        {line("M230 46 L125 132", "Assign to", 100, 80, false)}
        {line("M125 198 L230 290", "Waiting for", 78, 262, false)}
        {line("M360 290 L470 198", "Assign to", 520, 262, broken, "middle")}
        {line("M470 132 L360 46", "Waiting for", 515, 80, false)}
        {broken && <text x="320" y="170" textAnchor="middle" fontSize="13" fontWeight="700" fill="#15803d">Resource 2 is released: no cycle</text>}
      </svg>
      <div className="flex flex-wrap items-center gap-2 px-1">
        <button onClick={() => setBroken((b) => !b)} className={btn}>{broken ? "Show the deadlock again" : "Break the cycle (preempt Resource 2)"}</button>
        <span className="text-sm text-slate-700">{broken ? <Badge tone="emerald">No deadlock</Badge> : <Badge tone="rose">Deadlock: Process 1 waits for Resource 2, Process 2 waits for Resource 1</Badge>}</span>
      </div>
    </div>
  );
}

// ---- Page replacement -----------------------------------------------------
const cellCls = "grid h-9 w-9 shrink-0 place-items-center border border-slate-400 text-sm font-bold tabular-nums";

export function PageGrid({ algo, frames, refs, upTo, compact }) {
  const sim = useMemo(() => pageSim(algo, frames, refs), [algo, frames, refs]);
  const shown = upTo ?? refs.length;
  const sub = sim.cols.slice(0, shown);
  const faults = sub.filter((c) => !c.hit).length;
  return (
    <div className="my-3 rounded-2xl bg-slate-50/60 p-3 ring-1 ring-slate-200">
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full gap-0">
          <div className="mr-1 flex flex-col">
            <div className="grid h-9 w-14 place-items-center text-xs font-bold text-slate-500">Page</div>
            {Array.from({ length: frames }, (_, s) => <div key={s} className="grid h-9 w-14 place-items-center text-xs font-bold text-slate-500">Frame {s + 1}</div>)}
            <div className="grid h-9 w-14 place-items-center text-xs font-bold text-slate-500">Result</div>
          </div>
          {sub.map((c, k) => (
            <div key={k} className="flex flex-col">
              <div className="grid h-9 w-9 place-items-center text-sm font-extrabold text-orange-700">{c.p}</div>
              {c.frames.map((f, s) => {
                const isNew = !c.hit && s === c.slot;
                return <div key={s} className={cellCls} style={{ background: isNew ? "#fed7aa" : "#fff", color: INK }} title={isNew && c.replaced != null ? `${c.p} replaces ${c.replaced}` : undefined}>{f ?? ""}</div>;
              })}
              <div className={`${cellCls} text-xs`} style={{ background: c.hit ? "#bbf7d0" : "#fecaca", color: INK }}>{c.hit ? "Hit" : "Miss"}</div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-800">
        <Badge tone="rose">Page faults: {faults}</Badge>
        <Badge tone="emerald">Hits: {shown - faults}</Badge>
        {!compact && <Badge tone="slate">Fault rate: {shown ? Math.round((faults / shown) * 100) : 0}%</Badge>}
        {!compact && shown === refs.length && <Badge tone="amber">Replacements: {sim.replacements}</Badge>}
      </p>
    </div>
  );
}

const PAGE_PRESETS = {
  "Book: FIFO (3 frames)": ["FIFO", 3, "1 3 2 1 4 5 2 3 4 5"],
  "Book: Optimal (4 frames)": ["OPT", 4, "1 2 3 4 5 1 3 1 6 3 2 3"],
  "Book: LRU (3 frames)": ["LRU", 3, "4 7 6 1 7 6 1 2 7 2"],
  "Belady's anomaly (FIFO)": ["FIFO", 3, "1 2 3 4 1 2 5 1 2 3 4 5"],
};

export function PageSim() {
  const [algo, setAlgo] = useState("FIFO");
  const [frames, setFrames] = useState(3);
  const [text, setText] = useState("1 3 2 1 4 5 2 3 4 5");
  const [step, setStep] = useState(null);
  const refs = text.split(/[\s,]+/).map((x) => parseInt(x, 10)).filter((x) => Number.isFinite(x)).slice(0, 40);
  const f = Math.min(8, Math.max(1, frames));
  const k = step == null ? refs.length : Math.min(step, refs.length);
  const cmp = ["FIFO", "LRU", "OPT"].map((a) => [a, pageSim(a, f, refs).faults]);
  const best = Math.min(...cmp.map((c) => c[1]));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {Object.entries(PAGE_PRESETS).map(([name, [a, fr, r]]) => <button key={name} className={btn} onClick={() => { setAlgo(a); setFrames(fr); setText(r); setStep(null); }}>{name}</button>)}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold text-slate-700">Algorithm<br />
          <select className={`${inputCls} mt-1 cursor-pointer`} value={algo} onChange={(e) => setAlgo(e.target.value)}>
            <option value="FIFO">FIFO</option><option value="LRU">LRU</option><option value="OPT">Optimal</option>
          </select></label>
        <label className="text-sm font-semibold text-slate-700">Frames (1–8)<br />
          <input type="number" min={1} max={8} className={`${inputCls} mt-1 w-24`} value={frames} onChange={(e) => setFrames(num(e.target.value, 1))} /></label>
        <label className="min-w-[220px] flex-1 text-sm font-semibold text-slate-700">Reference string (numbers, max 40)<br />
          <input className={`${inputCls} mt-1 w-full`} value={text} onChange={(e) => { setText(e.target.value); setStep(null); }} /></label>
      </div>
      {refs.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button className={btn} onClick={() => setStep(Math.max(0, k - 1))} aria-label="Previous step"><ChevronLeft size={16} aria-hidden /></button>
            <span className="text-sm font-semibold tabular-nums text-slate-700">Step {k} / {refs.length}</span>
            <button className={btn} onClick={() => setStep(Math.min(refs.length, k + 1))} aria-label="Next step"><ChevronRight size={16} aria-hidden /></button>
            <button className={btn} onClick={() => setStep(null)}>Show all</button>
          </div>
          <PageGrid algo={algo} frames={f} refs={refs} upTo={k} />
          <div className="rounded-xl bg-surface/70 p-3 text-sm ring-1 ring-slate-200">
            <b className="text-slate-900">Same input, all three algorithms:</b>{" "}
            {cmp.map(([a, n]) => <span key={a} className="mr-2 inline-block"><Badge tone={n === best ? "emerald" : "slate"}>{a === "OPT" ? "Optimal" : a}: {n} faults</Badge></span>)}
          </div>
        </>
      )}
    </div>
  );
}

// ---- CPU scheduling simulator ---------------------------------------------
const SCHED_PRESETS = {
  "Book: FCFS Example 1": { algo: "FCFS", book: false, procs: [["P1", 0, 20, 1], ["P2", 0, 5, 1], ["P3", 0, 3, 1]] },
  "Book: FCFS Example 2": { algo: "FCFS", book: false, procs: [["P0", 0, 5, 1], ["P1", 1, 3, 2], ["P2", 2, 8, 1], ["P3", 3, 6, 3]] },
  "Book: SJN": { algo: "SJF", book: true, procs: [["P0", 0, 5, 1], ["P1", 1, 3, 2], ["P2", 2, 8, 1], ["P3", 3, 6, 3]] },
  "Book: Priority": { algo: "PRIORITY", book: true, procs: [["P0", 0, 5, 1], ["P1", 1, 3, 2], ["P2", 2, 8, 1], ["P3", 3, 6, 3]] },
  "Book: Round Robin q=3": { algo: "RR", book: true, q: 3, procs: [["P0", 0, 5, 1], ["P1", 1, 3, 2], ["P2", 2, 8, 1], ["P3", 3, 6, 3]] },
};
const ALGOS = [["FCFS", "FCFS"], ["SJF", "SJN / SJF (non-preemptive)"], ["SRT", "Shortest Remaining Time (preemptive)"], ["PRIORITY", "Priority (non-preemptive)"], ["RR", "Round Robin"]];
const mkProcs = (rows) => rows.map(([name, at, bt, pr]) => ({ name, at, bt, pr }));
const f2 = (x) => (Math.round(x * 100) / 100).toString();

export function SchedSim() {
  const [algo, setAlgo] = useState("FCFS");
  const [q, setQ] = useState(3);
  const [book, setBook] = useState(false);
  const [hi, setHi] = useState(true);
  const [procs, setProcs] = useState(mkProcs(SCHED_PRESETS["Book: FCFS Example 2"].procs));
  const res = useMemo(() => schedule(procs.filter((p) => p.bt > 0), algo, { quantum: q, book, higherIsBetter: hi }), [procs, algo, q, book, hi]);
  const live = procs.filter((p) => p.bt > 0);
  const set = (i, k, v) => setProcs((ps) => ps.map((p, j) => (j === i ? { ...p, [k]: k === "name" ? v : Math.max(0, num(v)) } : p)));
  const bars = res.slices.map((s) => [s.i < 0 ? "idle" : live[s.i].name, s.start, s.end]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {Object.entries(SCHED_PRESETS).map(([name, p]) => <button key={name} className={btn} onClick={() => { setAlgo(p.algo); setBook(p.book); setQ(p.q || 3); setProcs(mkProcs(p.procs)); }}>{name}</button>)}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold text-slate-700">Algorithm<br />
          <select className={`${inputCls} mt-1 cursor-pointer`} value={algo} onChange={(e) => setAlgo(e.target.value)}>{ALGOS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        {algo === "RR" && <label className="text-sm font-semibold text-slate-700">Quantum<br /><input type="number" min={1} className={`${inputCls} mt-1 w-24`} value={q} onChange={(e) => setQ(Math.max(1, num(e.target.value, 1)))} /></label>}
        {algo === "PRIORITY" && <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={hi} onChange={(e) => setHi(e.target.checked)} /> Bigger number = higher priority</label>}
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={book} onChange={(e) => setBook(e.target.checked)} /> Book style (order as if all arrive at 0)</label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-sm">
          <thead><tr className="bg-slate-100 text-left text-slate-700"><th className="p-2">Process</th><th className="p-2">Arrival</th><th className="p-2">Burst</th><th className="p-2">Priority</th><th className="p-2" /></tr></thead>
          <tbody>
            {procs.map((p, i) => (
              <tr key={i} className="border-t border-slate-200">
                <td className="p-1"><input className={`${inputCls} w-20`} value={p.name} onChange={(e) => set(i, "name", e.target.value)} aria-label="Process name" /></td>
                {["at", "bt", "pr"].map((k) => <td key={k} className="p-1"><input type="number" min={0} className={`${inputCls} w-20`} value={p[k]} onChange={(e) => set(i, k, e.target.value)} aria-label={k} /></td>)}
                <td className="p-1"><button className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" onClick={() => setProcs((ps) => ps.filter((_, j) => j !== i))} aria-label="Remove process"><Trash2 size={16} aria-hidden /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className={`${btn} mt-2`} disabled={procs.length >= 8} onClick={() => setProcs((ps) => [...ps, { name: `P${ps.length}`, at: 0, bt: 4, pr: 1 }])}><Plus size={14} aria-hidden /> Add process</button>
      </div>
      {bars.length > 0 && <Gantt bars={bars} title="Gantt chart" />}
      {live.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-sm tabular-nums">
            <thead><tr className="bg-slate-100 text-left text-slate-700"><th className="p-2">Process</th><th className="p-2">Completion</th><th className="p-2">Turnaround</th><th className="p-2">Waiting</th><th className="p-2">Response</th></tr></thead>
            <tbody>
              {res.rows.map((r, i) => <tr key={i} className="border-t border-slate-200"><td className="p-2 font-bold">{r.name}</td><td className="p-2">{r.ct}</td><td className="p-2">{r.tat}</td><td className="p-2">{r.wt}</td><td className="p-2">{r.rt}</td></tr>)}
              <tr className="border-t-2 border-slate-300 bg-orange-50/60 font-bold"><td className="p-2">Average</td><td className="p-2" /><td className="p-2">{f2(res.avgTat)}</td><td className="p-2">{f2(res.avgWt)}</td><td className="p-2">{f2(res.avgRt)}</td></tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---- Banker's algorithm solver --------------------------------------------
const BOOK_BANKER = { avail: [3, 3, 2], alloc: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]], max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]] };
const RES = ["A", "B", "C", "D", "E"];
const vec = (v) => v.join(" ");

function Matrix({ title, m, onChange, rowLabel = true }) {
  return (
    <div>
      <div className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">{title}</div>
      <table className="border-collapse text-sm"><tbody>
        {m.map((row, i) => (
          <tr key={i}>
            {rowLabel && <td className="pr-2 font-bold text-slate-700">P{i}</td>}
            {row.map((v, j) => <td key={j} className="p-0.5"><input type="number" min={0} className={`${inputCls} w-14 px-1 text-center`} value={v} onChange={(e) => onChange(i, j, Math.max(0, num(e.target.value)))} aria-label={`${title} P${i} ${RES[j]}`} /></td>)}
          </tr>
        ))}
      </tbody></table>
    </div>
  );
}

export function BankerSolver() {
  const [d, setD] = useState(BOOK_BANKER);
  const [pid, setPid] = useState(1);
  const [req, setReq] = useState([1, 0, 2]);
  const m = d.avail.length;
  const out = useMemo(() => safety(d.avail, d.alloc, d.max), [d]);
  const rq = useMemo(() => {
    if (pid < 0 || pid >= d.alloc.length) return null;
    return resourceRequest(d.avail, d.alloc, d.max, pid, Array.from({ length: m }, (_, j) => req[j] ?? 0));
  }, [d, pid, req, m]);
  const setCell = (key) => (i, j, v) => setD((x) => ({ ...x, [key]: x[key].map((r, a) => (a === i ? r.map((c, b) => (b === j ? v : c)) : r)) }));
  const addProc = () => setD((x) => x.alloc.length >= 8 ? x : ({ ...x, alloc: [...x.alloc, Array(m).fill(0)], max: [...x.max, Array(m).fill(0)] }));
  const delProc = () => setD((x) => x.alloc.length <= 1 ? x : ({ ...x, alloc: x.alloc.slice(0, -1), max: x.max.slice(0, -1) }));
  const addRes = () => setD((x) => m >= 5 ? x : ({ avail: [...x.avail, 0], alloc: x.alloc.map((r) => [...r, 0]), max: x.max.map((r) => [...r, 0]) }));
  const delRes = () => setD((x) => m <= 1 ? x : ({ avail: x.avail.slice(0, -1), alloc: x.alloc.map((r) => r.slice(0, -1)), max: x.max.map((r) => r.slice(0, -1)) }));
  const need = needOf(d.alloc, d.max);
  const bad = need.some((r) => r.some((x) => x < 0));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button className={btn} onClick={() => { setD(BOOK_BANKER); setPid(1); setReq([1, 0, 2]); }}><RotateCcw size={14} aria-hidden /> Book example</button>
        <button className={btn} onClick={addProc}><Plus size={14} aria-hidden /> Process</button>
        <button className={btn} onClick={delProc}>− Process</button>
        <button className={btn} onClick={addRes}><Plus size={14} aria-hidden /> Resource type</button>
        <button className={btn} onClick={delRes}>− Resource type</button>
      </div>
      <div className="flex flex-wrap gap-6">
        <Matrix title={`Allocation (${RES.slice(0, m).join(" ")})`} m={d.alloc} onChange={setCell("alloc")} />
        <Matrix title={`Max (${RES.slice(0, m).join(" ")})`} m={d.max} onChange={setCell("max")} />
        <div>
          <Matrix title="Available" m={[d.avail]} rowLabel={false} onChange={(_, j, v) => setD((x) => ({ ...x, avail: x.avail.map((c, b) => (b === j ? v : c)) }))} />
          <div className="mt-4"><div className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">Need = Max − Allocation</div>
            <table className="border-collapse text-sm tabular-nums"><tbody>{need.map((r, i) => <tr key={i}><td className="pr-2 font-bold text-slate-700">P{i}</td>{r.map((v, j) => <td key={j} className={`w-10 text-center ${v < 0 ? "font-bold text-rose-600" : ""}`}>{v}</td>)}</tr>)}</tbody></table></div>
        </div>
      </div>
      {bad && <p className="rounded-lg bg-rose-50 p-2 text-sm font-semibold text-rose-700">Some Max values are smaller than Allocation (negative Need). Fix the matrices.</p>}
      <div className="rounded-xl bg-surface/70 p-3 ring-1 ring-slate-200">
        <div className="mb-2 text-sm font-bold text-slate-900">Safety algorithm trace (Work starts at Available = {vec(d.avail)})</div>
        <ol className="space-y-1 text-sm tabular-nums">
          {out.trace.map((t, k) => (
            <li key={k} className="flex flex-wrap items-center gap-2">
              <Badge tone="slate">Step {k + 1}</Badge>
              <span>P{t.i}: Need {vec(t.need)} {t.ok ? "≤" : "≰"} Work {vec(t.before)}</span>
              {t.ok ? <span className="font-semibold text-emerald-700">true → Work = {vec(t.before)} + Allocation = {vec(t.after)}</span> : <span className="font-semibold text-rose-600">false (skip for now)</span>}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm font-bold">{out.safe
          ? <span className="text-emerald-700">Safe state. Safe sequence: &lt; {out.seq.map((s) => "P" + s).join(", ")} &gt;</span>
          : <span className="text-rose-600">UNSAFE state. These processes cannot finish: {d.alloc.map((_, i) => i).filter((i) => !out.seq.includes(i)).map((i) => "P" + i).join(", ")}</span>}</p>
      </div>
      <div className="rounded-xl bg-surface/70 p-3 ring-1 ring-slate-200">
        <div className="mb-2 text-sm font-bold text-slate-900">Resource-request check</div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold text-slate-700">Process<br />
            <select className={`${inputCls} mt-1 cursor-pointer`} value={pid} onChange={(e) => setPid(num(e.target.value))}>{d.alloc.map((_, i) => <option key={i} value={i}>P{i}</option>)}</select></label>
          {Array.from({ length: m }, (_, j) => (
            <label key={j} className="text-sm font-semibold text-slate-700">Request {RES[j]}<br />
              <input type="number" min={0} className={`${inputCls} mt-1 w-20`} value={req[j] ?? 0} onChange={(e) => setReq((r) => Object.assign([...r], { [j]: Math.max(0, num(e.target.value)) }))} /></label>
          ))}
        </div>
        {rq && <p className={`mt-3 flex items-start gap-2 text-sm font-semibold ${rq.ok ? "text-emerald-700" : "text-rose-600"}`}>{rq.ok ? <CheckCircle2 size={18} aria-hidden /> : <XCircle size={18} aria-hidden />}<span>{rq.ok ? "Can be granted. " : "Cannot be granted now. "}{rq.why}</span></p>}
      </div>
    </div>
  );
}

// ---- MCQ + quiz -----------------------------------------------------------
const L = "abcde";

export function McqCard({ n, q, options, ans, why, note, picked, onPick, src }) {
  const done = picked != null;
  return (
    <div className="rounded-xl bg-surface/70 p-3 ring-1 ring-slate-200">
      <p className="font-semibold text-slate-900">{n != null && <span className="mr-1 text-orange-600">{n}.</span>}{q} {src && <Badge tone="sky">{src}</Badge>}</p>
      <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
        {options.map((o, i) => {
          const right = done && i === ans, wrong = done && i === picked && i !== ans;
          return (
            <button key={i} onClick={() => !done && onPick(i)} disabled={done}
              className={`flex cursor-pointer items-start gap-2 rounded-lg px-3 py-2 text-left text-sm ring-1 transition disabled:cursor-default ${right ? "bg-emerald-50 text-emerald-900 ring-emerald-400" : wrong ? "bg-rose-50 text-rose-900 ring-rose-400" : "ring-slate-200 hover:bg-slate-50 hover:ring-orange-300"}`}>
              <b className="uppercase">{L[i]})</b><span>{o}</span>
            </button>
          );
        })}
      </div>
      {done && <p className={`mt-2 text-sm ${picked === ans ? "text-emerald-700" : "text-rose-600"}`}><b>{picked === ans ? "Correct." : `Answer: ${L[ans].toUpperCase()}) ${options[ans]}.`}</b> {why && <span className="text-slate-700">{why}</span>} {note && <span className="text-amber-700">{note}</span>}</p>}
    </div>
  );
}

export function SingleMcq({ id, q, options, ans, why, src }) {
  const [picked, setPicked] = useState(null);
  return <div id={id}><McqCard q={q} options={options} ans={ans} why={why} src={src} picked={picked} onPick={setPicked} /></div>;
}

export function Quiz() {
  const [answers, setAnswers] = useLocal("os-model-test", {});
  const [key, setKey] = useState(false);
  const total = QUIZ.length;
  const done = Object.keys(answers).length;
  const score = QUIZ.filter((x, i) => answers[i] === x.a).length;
  return (
    <div className="space-y-3">
      <div className="sticky top-14 z-10 flex flex-wrap items-center gap-2 rounded-xl bg-surface/90 p-2 ring-1 ring-slate-200 backdrop-blur">
        <Badge tone="sky">Answered {done}/{total}</Badge>
        <Badge tone={done && score === done ? "emerald" : "amber"}>Score {score}/{done || 0}</Badge>
        <button className={btn} onClick={() => setKey((k) => !k)}>{key ? "Hide" : "Show"} answer key</button>
        <button className={btn} onClick={() => setAnswers({})}><RotateCcw size={14} aria-hidden /> Reset</button>
      </div>
      {key && (
        <div className="overflow-x-auto rounded-xl ring-1 ring-slate-200">
          <table className="w-full min-w-[640px] border-collapse text-center text-sm">
            {[0, 10].map((o) => (
              <tbody key={o}>
                <tr className="bg-slate-200 font-bold text-slate-800">{QUIZ.slice(o, o + 10).map((_, i) => <td key={i} className="p-1.5">{o + i + 1}</td>)}</tr>
                <tr className="font-extrabold">{QUIZ.slice(o, o + 10).map((x, i) => <td key={i} className="p-1.5">{L[x.a].toUpperCase()}</td>)}</tr>
              </tbody>
            ))}
          </table>
        </div>
      )}
      {QUIZ.map((x, i) => <McqCard key={i} n={i + 1} q={x.q} options={x.o} ans={x.a} note={x.note} picked={answers[i] ?? null} onPick={(p) => setAnswers((a) => ({ ...a, [i]: p }))} />)}
    </div>
  );
}
