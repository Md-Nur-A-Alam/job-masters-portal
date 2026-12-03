"use client";

import { useMemo, useState } from "react";
import {
  BookOpen, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronsDownUp, ChevronsUpDown, CircleDot, Compass, Flame,
  GraduationCap, Layers, ListChecks, MessageSquareText, Presentation, RotateCcw, Route, Search, Target,
} from "lucide-react";
import lecturer from "@/data/prep-lecturer.json";
import mastersPrep from "@/data/prep-masters.json";
import { useLang } from "./LangProvider";
import { Badge, Card, PageHeader, ProgressRing, Segmented, inputCls } from "./ui";
import { daysBetween, fmt, toDate, useToday } from "@/lib/dates";
import { useLocal } from "@/lib/useLocal";
import { PRIORITY, STAGES, buildPath, prio } from "@/lib/prep-path";

const Q_TYPES = {
  written: { en: "Written", bn: "লিখিত", tone: "indigo" },
  viva: { en: "Viva", bn: "ভাইভা", tone: "emerald" },
  demo: { en: "Demo class", bn: "ডেমো ক্লাস", tone: "amber" },
  mcq: { en: "MCQ", bn: "এমসিকিউ", tone: "sky" },
};
const SEG_COLORS = ["#0f3a73", "#ff6a00", "#1f5aa3", "#ff9a52", "#4a7cbd", "#c64600", "#7fa6d6"];
const topicKey = (sub, tp) => `${sub.segment.id}/${sub.id}/${tp.name}`; // unchanged, so saved ticks survive
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

// ---------------------------------------------------------------- small pieces

function PriorityPill({ p, lang }) {
  const x = prio(p);
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ring-inset ${x.soft} ${x.ring} ${x.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${x.dot}`} aria-hidden />
      {lang === "bn" ? x.bn : x.en}
    </span>
  );
}

function MiniBar({ value, className = "bg-emerald-500" }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
      <div className={`h-full rounded-full transition-[width] duration-700 ${className}`} style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

function StatTile({ icon: Icon, label, value, sub, tone = "navy", children }) {
  const tones = { navy: "bg-navy-50 text-navy-700", rose: "bg-rose-50 text-rose-700", orange: "bg-orange-50 text-orange-700", emerald: "bg-emerald-50 text-emerald-700" };
  return (
    <div className="glass glossy flex items-center gap-4 rounded-2xl p-4">
      {children || <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tones[tone]}`}><Icon size={22} aria-hidden /></span>}
      <div className="min-w-0">
        <div className="text-2xl font-extrabold tabular-nums tracking-tight text-slate-900">{value}</div>
        <div className="text-sm font-semibold text-slate-700">{label}</div>
        {sub && <div className="text-xs text-slate-500">{sub}</div>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- learning-path map (SVG)

const NW = 196, NH = 64, CW = 244, RH = 84, TOP = 34;

function wrap(text, max = 22) {
  const words = text.replace(/\s*\(.*\)$/, "").split(" ");
  const lines = [""];
  for (const w of words) {
    if ((lines.at(-1) + " " + w).trim().length > max && lines.at(-1)) lines.push(w);
    else lines[lines.length - 1] = (lines.at(-1) + " " + w).trim();
  }
  return lines.length > 2 ? [lines[0], lines[1].slice(0, max - 1) + "…"] : lines;
}

function Roadmap({ path, progress, onPick, lang }) {
  const [hover, setHover] = useState(null);
  const main = path.subjects.filter((s) => !s.parallel);
  const cols = Array.from({ length: path.levels }, (_, l) => main.filter((s) => s.level === l));
  const rows = Math.max(...cols.map((c) => c.length));
  const pos = {};
  cols.forEach((c, l) => c.forEach((s, r) => (pos[s.id] = { x: 8 + l * CW, y: TOP + r * RH + ((rows - c.length) * RH) / 2 })));
  const W = 8 + (path.levels - 1) * CW + NW + 8, H = TOP + rows * RH;
  const related = (s) => hover && (s.id === hover || s.deps.includes(hover) || path.subjects.find((x) => x.id === hover)?.deps.includes(s.id));

  return (
    <div className="-mx-1 overflow-x-auto px-1 pb-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto min-w-[860px]" style={{ width: "100%" }} role="group" aria-label="Learning path: which subject to study after which">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-slate-400" />
          </marker>
          <marker id="arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-orange-500" />
          </marker>
        </defs>
        {cols.map((_, l) => (
          <g key={l}>
            <rect x={l * CW + 2} y={0} width={NW + 12} height={H} rx={18} className="fill-slate-100/60" />
            <text x={8 + l * CW + NW / 2} y={21} textAnchor="middle" className="fill-slate-500 text-[11px] font-bold uppercase tracking-wider">
              {`${lang === "bn" ? "ধাপ" : "Stage"} ${l + 1} · ${(STAGES[l] || STAGES.at(-1))[lang === "bn" ? 1 : 0]}`}
            </text>
          </g>
        ))}
        {main.flatMap((s) =>
          s.deps.map((d) => {
            const a = pos[d], b = pos[s.id];
            const x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x - 4, y2 = b.y + NH / 2, c = Math.max(30, (x2 - x1) / 2);
            const hot = hover && (hover === s.id || hover === d);
            return (
              <path key={`${d}-${s.id}`} d={`M${x1} ${y1} C${x1 + c} ${y1}, ${x2 - c} ${y2}, ${x2} ${y2}`} fill="none" strokeWidth={hot ? 2.5 : 1.6}
                className={`transition-all ${hot ? "stroke-orange-500" : "stroke-slate-300"} ${hover && !hot ? "opacity-30" : ""}`} markerEnd={`url(#${hot ? "arrow-hot" : "arrow"})`} />
            );
          }),
        )}
        {main.map((s) => {
          const { x, y } = pos[s.id];
          const p = prio(s.priority);
          const pr = progress[s.id] || { done: 0, total: 1 };
          const ratio = pr.done / pr.total;
          const dim = hover && !related(s);
          const lines = wrap(s.name);
          return (
            <g key={s.id} transform={`translate(${x} ${y})`} role="button" tabIndex={0} aria-label={`Step ${s.step}: ${s.name}, ${p.en}, ${pct(pr.done, pr.total)}% done`}
              onClick={() => onPick(s.id)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(s.id))}
              onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s.id)} onBlur={() => setHover(null)}
              className={`cursor-pointer outline-none transition-opacity ${dim ? "opacity-35" : ""}`}>
              <rect width={NW} height={NH} rx={16} className={`fill-surface ${p.stroke} ${hover === s.id ? "[stroke-width:2.5]" : "[stroke-width:1.5]"}`} />
              <rect width={6} height={NH - 20} x={0} y={10} rx={3} className={p.fill} />
              <circle cx={26} cy={NH / 2 - 4} r={13} className={ratio >= 1 ? "fill-emerald-500" : p.fill} />
              <text x={26} y={NH / 2} textAnchor="middle" className="fill-white text-[12px] font-extrabold">{ratio >= 1 ? "✓" : s.step}</text>
              {lines.map((ln, i) => (
                <text key={i} x={46} y={(lines.length === 1 ? 27 : 20) + i * 15} className="fill-slate-900 text-[12.5px] font-bold">{ln}</text>
              ))}
              <rect x={46} y={NH - 15} width={NW - 60} height={5} rx={2.5} className="fill-slate-200" />
              <rect x={46} y={NH - 15} width={(NW - 60) * Math.min(1, ratio)} height={5} rx={2.5} className="fill-emerald-500" />
              <text x={NW - 10} y={NH - 10} textAnchor="end" className="fill-slate-500 text-[9.5px] font-semibold">{pr.done}/{pr.total}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------- infographics

function Workload({ path, progress, lang, onPick }) {
  const list = path.subjects;
  const max = Math.max(...list.map((s) => s.topics.reduce((a, t) => a + t.atoms.length, 0)));
  return (
    <ul className="space-y-2">
      {list.map((s) => {
        const atoms = s.topics.reduce((a, t) => a + t.atoms.length, 0);
        const p = prio(s.priority);
        const pr = progress[s.id];
        return (
          <li key={s.id}>
            <button onClick={() => onPick(s.id)} className="group grid w-full cursor-pointer grid-cols-[1.75rem_minmax(0,9.5rem)_1fr_auto] items-center gap-2 rounded-xl px-1 py-1 text-left transition hover:bg-slate-100/70 sm:grid-cols-[1.75rem_minmax(0,13rem)_1fr_auto]">
              <span className={`grid h-6 w-6 place-items-center rounded-lg text-[11px] font-extrabold text-white ${s.parallel ? "bg-navy-600" : p.dot}`}>{s.step ?? "∥"}</span>
              <span className="truncate text-xs font-semibold text-slate-800 group-hover:text-orange-700">{s.name}</span>
              <span className={`relative h-4 overflow-hidden rounded-md ${p.soft}`} style={{ width: `${Math.max(8, (atoms / max) * 100)}%` }}>
                <span className={`absolute inset-y-0 left-0 ${p.bar}`} style={{ width: `${pct(pr.done, pr.total)}%` }} />
              </span>
              <span className="whitespace-nowrap text-[11px] tabular-nums text-slate-500">{s.topics.length} {lang === "bn" ? "টপিক" : "topics"} · {atoms}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function StackBar({ parts, label }) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <div>
      <div className="flex h-7 overflow-hidden rounded-xl ring-1 ring-slate-200" role="img" aria-label={label}>
        {parts.map((p) => (
          <div key={p.key} className={`grid place-items-center text-[11px] font-bold text-white ${p.cls || ""}`} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} title={`${p.label}: ${p.value}`}>
            {(p.value / total) * 100 >= 8 && `${Math.round((p.value / total) * 100)}%`}
          </div>
        ))}
      </div>
      <ul className="mt-3 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
        {parts.map((p) => (
          <li key={p.key} className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${p.cls || ""}`} style={{ background: p.color }} aria-hidden />
            <span className="min-w-0 flex-1 truncate text-slate-700">{p.label}</span>
            <span className="tabular-nums font-semibold text-slate-900">{p.right}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------- topic browser

function SubjectCard({ s, open, onToggle, done, setDone, filters, lang }) {
  const p = prio(s.priority);
  const { needle, qType, showQ, hideDone } = filters;
  const [openQ, setOpenQ] = useState({});
  const totalDone = s.topics.filter((tp) => done[topicKey(s, tp)]).length;
  const topics = s.topics.filter((tp) => {
    if (hideDone && done[topicKey(s, tp)]) return false;
    if (needle && !`${s.name} ${tp.name} ${tp.atoms.join(" ")} ${tp.questions.map((q) => q.q).join(" ")}`.toLowerCase().includes(needle)) return false;
    if (qType !== "all" && !tp.questions.some((q) => q.type === qType)) return false;
    return true;
  });
  if (!topics.length) return null;
  const atoms = s.topics.reduce((a, t) => a + t.atoms.length, 0);
  const qs = s.topics.reduce((a, t) => a + t.questions.length, 0);
  const isOpen = open || !!needle;

  return (
    <section id={`subj-${s.id}`} className={`glass scroll-mt-24 overflow-hidden rounded-2xl ring-1 transition ${isOpen ? p.ring : "ring-transparent"}`}>
      <button onClick={onToggle} aria-expanded={isOpen} className="flex w-full cursor-pointer items-center gap-3 p-4 text-left transition hover:bg-slate-100/50">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-extrabold text-white shadow-sm ${totalDone === s.topics.length ? "bg-emerald-500" : s.parallel ? "bg-navy-600" : p.dot}`}>
          {totalDone === s.topics.length ? <Check size={18} aria-hidden /> : s.step ?? "∥"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-900">{s.name}</span>
            <PriorityPill p={s.priority} lang={lang} />
            {s.parallel && <Badge tone="indigo">{lang === "bn" ? "পাশাপাশি" : "Alongside"}</Badge>}
          </span>
          <span className="mt-0.5 block text-xs text-slate-500">
            {lang === "bn" && s.segment.nameBn ? s.segment.nameBn : s.segment.name} · {s.topics.length} {lang === "bn" ? "টপিক" : "topics"} · {atoms} {lang === "bn" ? "সাবটপিক" : "subtopics"} · {qs} {lang === "bn" ? "প্রশ্ন" : "questions"}
          </span>
          <span className="mt-2 flex items-center gap-2"><MiniBar value={pct(totalDone, s.topics.length)} /><span className="whitespace-nowrap text-[11px] font-semibold tabular-nums text-slate-600">{totalDone}/{s.topics.length}</span></span>
        </span>
        <ChevronDown size={18} className={`shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
      </button>

      {isOpen && (
        <div className="grid gap-3 border-t border-slate-200/70 p-4 lg:grid-cols-2">
          {topics.map((tp, i) => {
            const k = topicKey(s, tp);
            const qList = tp.questions.filter((q) => qType === "all" || q.type === qType);
            const showThese = showQ || openQ[k];
            return (
              <article key={k} className={`rounded-xl p-3.5 ring-1 transition ${done[k] ? "bg-emerald-50/70 ring-emerald-200" : "bg-surface/60 ring-slate-200"}`}>
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-emerald-600" checked={!!done[k]} onChange={(e) => setDone((d) => ({ ...d, [k]: e.target.checked }))} />
                  <span className="min-w-0 flex-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{lang === "bn" ? "টপিক" : "Topic"} {i + 1}</span>
                    <span className={`block font-semibold leading-snug ${done[k] ? "text-emerald-900" : "text-slate-900"}`}>{tp.name}</span>
                  </span>
                </label>
                <ul className="mt-2.5 flex flex-wrap gap-1.5 pl-7">
                  {tp.atoms.map((a) => <li key={a} className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{a}</li>)}
                </ul>
                {qList.length > 0 && (
                  <div className="mt-2.5 pl-7">
                    {!showQ && (
                      <button onClick={() => setOpenQ((o) => ({ ...o, [k]: !o[k] }))} aria-expanded={!!openQ[k]} className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-navy-700 hover:text-orange-600">
                        <MessageSquareText size={13} aria-hidden /> {qList.length} {lang === "bn" ? "টি প্রশ্ন" : qList.length === 1 ? "question" : "questions"}
                        <ChevronDown size={13} className={`transition-transform ${openQ[k] ? "rotate-180" : ""}`} aria-hidden />
                      </button>
                    )}
                    {showThese && (
                      <ul className="mt-1.5 space-y-1.5">
                        {qList.map((x) => (
                          <li key={x.q} className="flex items-start gap-2 rounded-lg bg-slate-50 p-2 text-xs leading-relaxed text-slate-700 ring-1 ring-slate-200/70">
                            <Badge tone={Q_TYPES[x.type]?.tone || "slate"}>{Q_TYPES[x.type]?.[lang] || x.type}</Badge>
                            <span>{x.q}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- a whole map (lecturer or masters)

function MapView({ data, storeKey, track }) {
  const { t, lang } = useLang();
  const bn = lang === "bn";
  const [done, setDone] = useLocal(storeKey, {});
  const [open, setOpen] = useState({});
  const [q, setQ] = useState("");
  const [seg, setSeg] = useState("all");
  const [prios, setPrios] = useState([]);
  const [qType, setQType] = useState("all");
  const [showQ, setShowQ] = useState(false);
  const [hideDone, setHideDone] = useState(false);

  const path = useMemo(() => buildPath(data, track), [data, track]);
  const subjects = path.subjects;
  const progress = Object.fromEntries(subjects.map((s) => [s.id, { done: s.topics.filter((tp) => done[topicKey(s, tp)]).length, total: s.topics.length }]));
  const allTopics = subjects.flatMap((s) => s.topics.map((tp) => ({ s, tp })));
  const doneCount = allTopics.filter(({ s, tp }) => done[topicKey(s, tp)]).length;
  const must = allTopics.filter(({ s }) => s.priority === "very-high");
  const mustDone = must.filter(({ s, tp }) => done[topicKey(s, tp)]).length;
  const questions = allTopics.flatMap(({ tp }) => tp.questions);
  const atoms = allTopics.reduce((a, { tp }) => a + tp.atoms.length, 0);
  const qTypes = [...new Set(questions.map((x) => x.type))];
  const nextUp = subjects.find((s) => progress[s.id].done < progress[s.id].total && !s.parallel);
  const weighted = data.segments.some((s) => s.weight);

  const pick = (id) => {
    setOpen((o) => ({ ...o, [id]: true }));
    requestAnimationFrame(() => document.getElementById(`subj-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const needle = q.trim().toLowerCase();
  const visible = subjects.filter((s) => (seg === "all" || s.segment.id === seg) && (!prios.length || prios.includes(s.priority)));
  const filters = { needle, qType, showQ, hideDone };
  const chip = (on) => `min-h-9 cursor-pointer rounded-xl px-3 text-xs font-semibold ring-1 transition ${on ? "bg-navy-700 text-white ring-navy-700" : "bg-surface/60 text-slate-600 ring-slate-200 hover:ring-orange-300"}`;

  // Topic counts per priority (for the "how much is a must" bar).
  const byPrio = Object.keys(PRIORITY).map((k) => ({ k, n: allTopics.filter(({ s }) => s.priority === k).length })).filter((x) => x.n);

  return (
    <div className="space-y-6">
      {/* 1. At a glance */}
      <div className="stagger grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label={bn ? "মোট অগ্রগতি" : "Overall progress"} value={`${doneCount}/${allTopics.length}`} sub={bn ? "টপিক শেষ" : "topics mastered"}>
          <ProgressRing value={doneCount / (allTopics.length || 1)} size={52} />
        </StatTile>
        <StatTile icon={Flame} tone="rose" label={bn ? "অবশ্যই-করণীয়" : "Must-do topics"} value={`${mustDone}/${must.length}`} sub={`${pct(must.length, allTopics.length)}% ${bn ? "টপিকই অবশ্যই-করণীয়" : "of all topics are must-do"}`} />
        <StatTile icon={MessageSquareText} tone="orange" label={bn ? "প্রশ্ন ব্যাংক" : "Question bank"} value={questions.length} sub={qTypes.map((x) => `${questions.filter((y) => y.type === x).length} ${Q_TYPES[x]?.[lang] || x}`).join(" · ")} />
        <StatTile icon={Layers} tone="emerald" label={bn ? "সাবটপিক" : "Subtopics"} value={atoms} sub={bn ? "প্রতিটা ২–৩ মিনিটে বোর্ডে বোঝাতে পারা চাই" : "each explainable on a board in 2–3 min"} />
      </div>

      {/* 2. What to do next + colour key */}
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1.4fr]">
        <div className="brand-gradient glossy relative overflow-hidden rounded-3xl p-5 text-white shadow-xl shadow-navy-900/20">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-orange-500/30 blur-2xl" aria-hidden />
          <div className="relative">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-orange-200"><Target size={14} aria-hidden /> {bn ? "এরপর পড়ুন" : "Study next"}</div>
            {nextUp ? (
              <>
                <div className="mt-2 text-2xl font-extrabold leading-tight">{bn ? "ধাপ" : "Step"} {nextUp.step}: {nextUp.name}</div>
                <p className="mt-1 text-sm text-white/80">
                  {progress[nextUp.id].done}/{progress[nextUp.id].total} {bn ? "টপিক শেষ" : "topics done"} · {prio(nextUp.priority)[bn ? "bn" : "en"]}
                  {nextUp.deps.length > 0 && ` · ${bn ? "আগে লাগবে" : "builds on"}: ${nextUp.deps.map((d) => subjects.find((x) => x.id === d)?.name.replace(/\s*\(.*\)$/, "")).join(", ")}`}
                </p>
                <button onClick={() => pick(nextUp.id)} className="accent-gradient mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow-lg shadow-orange-600/30 transition hover:-translate-y-0.5">
                  <BookOpen size={16} aria-hidden /> {bn ? "টপিকগুলো খুলুন" : "Open its topics"}
                </button>
              </>
            ) : (
              <div className="mt-2 text-xl font-extrabold">{bn ? "সব ধাপ শেষ! এখন প্রশ্ন অনুশীলন করুন।" : "Every step is done. Keep practising the questions."}</div>
            )}
          </div>
        </div>
        <Card title={bn ? "রঙ দেখে গুরুত্ব বুঝুন" : "Read importance by colour"} icon={CircleDot}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {Object.entries(PRIORITY).filter(([k]) => subjects.some((s) => s.priority === k)).map(([k, x]) => (
              <li key={k} className={`flex items-start gap-3 rounded-xl p-2.5 ring-1 ${x.ring} ${x.soft}`}>
                <span className={`mt-0.5 h-3 w-3 shrink-0 rounded-full ${x.dot}`} aria-hidden />
                <span>
                  <span className={`block text-sm font-bold ${x.text}`}>{bn ? x.bn : x.en} · {subjects.filter((s) => s.priority === k).length} {bn ? "বিষয়" : "subjects"}</span>
                  <span className="block text-xs text-slate-600">{bn ? x.hintBn : x.hint}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">{data.howToUse}</p>
        </Card>
      </div>

      {/* 3. The map */}
      <Card title={bn ? "শেখার পথ: কোনটার পরে কোনটা" : "Learning path: what comes after what"} icon={Route}
        action={<span className="hidden text-xs text-slate-500 sm:block">{bn ? "বিষয়ে ক্লিক করলে টপিক খুলবে" : "Click a subject to open its topics"}</span>}>
        <p className="mb-3 text-sm text-slate-600">
          {bn
            ? "বাম থেকে ডানে পড়ুন। তীর মানে আগের বিষয়টা পরেরটার ভিত্তি। নম্বর হলো প্রস্তাবিত ক্রম: জরুরি বিষয় (আর সেগুলোর ভিত্তি) আগে।"
            : "Read left to right. An arrow means the first subject is the base for the next. Numbers are the suggested order: urgent subjects, and what they build on, come first."}
        </p>
        <Roadmap path={path} progress={progress} onPick={pick} lang={lang} />
        {subjects.some((s) => s.parallel) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-navy-50/70 p-3 ring-1 ring-navy-200">
            <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-700"><Presentation size={14} aria-hidden /> {bn ? "সব ধাপের পাশাপাশি" : "Alongside every stage"}</span>
            {subjects.filter((s) => s.parallel).map((s) => (
              <button key={s.id} onClick={() => pick(s.id)} className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-xl bg-surface px-3 text-xs font-semibold text-slate-800 ring-1 ring-slate-200 hover:ring-orange-300">
                <span className={`h-2 w-2 rounded-full ${prio(s.priority).dot}`} aria-hidden />{s.name}<span className="tabular-nums text-slate-500">{progress[s.id].done}/{progress[s.id].total}</span>
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* 4. Infographics */}
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card title={bn ? "কোন বিষয়ে কত কাজ" : "Where the work is"} icon={Compass}>
          <p className="mb-3 text-xs text-slate-500">{bn ? "বারের দৈর্ঘ্য = সাবটপিকের সংখ্যা, রঙ = গুরুত্ব, গাঢ় অংশ = আপনার অগ্রগতি। প্রস্তাবিত ক্রমে সাজানো।" : "Bar length = number of subtopics, colour = importance, dark fill = your progress. Listed in the suggested order."}</p>
          <Workload path={path} progress={progress} lang={lang} onPick={pick} />
        </Card>
        <div className="space-y-6">
          {weighted && (
            <Card title={bn ? "পরীক্ষায় নম্বর কোথায়" : "Where the marks are"} icon={Target}>
              <StackBar label="Exam weight by segment"
                parts={data.segments.map((s, i) => {
                  const subs = subjects.filter((x) => x.segment.id === s.id);
                  const d = subs.reduce((a, x) => a + progress[x.id].done, 0), tot = subs.reduce((a, x) => a + progress[x.id].total, 0);
                  return { key: s.id, value: s.weight || 0, color: SEG_COLORS[i % SEG_COLORS.length], label: bn && s.nameBn ? s.nameBn : s.name, right: `${s.weight}% · ${pct(d, tot)}% ${bn ? "শেষ" : "done"}` };
                })} />
              <p className="mt-3 text-xs text-slate-500">{bn ? "ওজন আগের পরীক্ষা থেকে অনুমান।" : "Weights are estimates from past exams."}</p>
            </Card>
          )}
          <Card title={bn ? "টপিক কতটা জরুরি" : "How urgent the topics are"} icon={Flame}>
            <StackBar label="Topics by importance"
              parts={byPrio.map(({ k, n }) => {
                const d = allTopics.filter(({ s, tp }) => s.priority === k && done[topicKey(s, tp)]).length;
                return { key: k, value: n, cls: PRIORITY[k].bar, label: bn ? PRIORITY[k].bn : PRIORITY[k].en, right: `${n} ${bn ? "টপিক" : "topics"} · ${d} ${bn ? "শেষ" : "done"}` };
              })} />
          </Card>
          <Card title={bn ? "প্রশ্নের ধরন" : "Question types"} icon={MessageSquareText}>
            <StackBar label="Questions by type"
              parts={qTypes.map((x, i) => ({ key: x, value: questions.filter((y) => y.type === x).length, color: SEG_COLORS[i % SEG_COLORS.length], label: Q_TYPES[x]?.[lang] || x, right: questions.filter((y) => y.type === x).length }))} />
          </Card>
        </div>
      </div>

      {/* 5. All topics */}
      <Card title={bn ? "সব টপিক, প্রস্তাবিত ক্রমে" : "All topics, in the suggested order"} icon={ListChecks}
        action={
          <div className="flex gap-1">
            <button onClick={() => setOpen(Object.fromEntries(subjects.map((s) => [s.id, true])))} className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl text-slate-500 ring-1 ring-slate-200 hover:text-orange-600" aria-label="Expand all" title="Expand all"><ChevronsUpDown size={16} /></button>
            <button onClick={() => setOpen({})} className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl text-slate-500 ring-1 ring-slate-200 hover:text-orange-600" aria-label="Collapse all" title="Collapse all"><ChevronsDownUp size={16} /></button>
          </div>
        }>
        <div className="mb-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-[220px] flex-1">
              <span className="sr-only">{t("search")}</span>
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
              <input className={`${inputCls} w-full pl-9`} placeholder={bn ? "টপিক, সাবটপিক বা প্রশ্ন খুঁজুন…" : "Search topics, subtopics or questions…"} value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <select aria-label="Question type" className={inputCls} value={qType} onChange={(e) => setQType(e.target.value)}>
              <option value="all">{bn ? "সব প্রশ্ন" : "All question types"}</option>
              {qTypes.map((x) => <option key={x} value={x}>{Q_TYPES[x]?.[lang] || x}</option>)}
            </select>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"><input type="checkbox" className="accent-orange-600" checked={showQ} onChange={(e) => setShowQ(e.target.checked)} />{t("showQuestions")}</label>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"><input type="checkbox" className="accent-orange-600" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />{bn ? "শেষগুলো লুকান" : "Hide finished"}</label>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button className={chip(seg === "all")} onClick={() => setSeg("all")}>{t("all")}</button>
            {data.segments.map((s) => <button key={s.id} className={chip(seg === s.id)} onClick={() => setSeg(seg === s.id ? "all" : s.id)}>{bn && s.nameBn ? s.nameBn : s.name}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-slate-500">{bn ? "গুরুত্ব:" : "Importance:"}</span>
            {Object.entries(PRIORITY).filter(([k]) => subjects.some((s) => s.priority === k)).map(([k, x]) => {
              const on = prios.includes(k);
              return (
                <button key={k} aria-pressed={on} onClick={() => setPrios((p) => (on ? p.filter((y) => y !== k) : [...p, k]))}
                  className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold ring-1 transition ${on ? `${x.soft} ${x.ring} ${x.text}` : "bg-surface/60 text-slate-600 ring-slate-200"}`}>
                  <span className={`h-2 w-2 rounded-full ${x.dot}`} aria-hidden />{bn ? x.bn : x.en}
                </button>
              );
            })}
            <button onClick={() => confirm(bn ? "এই ম্যাপের সব টিক মুছবেন?" : "Clear all ticks for this map?") && setDone({})} className="ml-auto inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"><RotateCcw size={13} aria-hidden /> {t("reset")}</button>
          </div>
        </div>
        <div className="space-y-3">
          {visible.map((s) => (
            <SubjectCard key={s.id} s={s} open={!!open[s.id]} onToggle={() => setOpen((o) => ({ ...o, [s.id]: !o[s.id] }))} done={done} setDone={setDone} filters={filters} lang={lang} />
          ))}
          {!visible.some((s) => s.topics.length) && <p className="py-6 text-center text-sm text-slate-500">{bn ? "কিছু মেলেনি।" : "Nothing matches these filters."}</p>}
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- 16-week plan

function PlanView() {
  const { t, lang } = useLang();
  const bn = lang === "bn";
  const plan = mastersPrep.studyPlan;
  const [done, setDone] = useLocal("plan-weeks", {});
  const today = useToday();
  const weeks = plan.weeks.map((w) => {
    const start = toDate(w.from);
    const end = new Date(start.getTime() + 6 * 864e5);
    const state = !today ? "future" : daysBetween(today, start) > 0 ? "future" : daysBetween(today, end) < 0 ? "past" : "now";
    return { ...w, start, end, state };
  });
  const current = weeks.find((w) => w.state === "now") || (today && daysBetween(today, weeks[0].start) > 0 ? null : undefined);
  const doneN = weeks.filter((w) => done[w.week]).length;
  const behind = weeks.filter((w) => w.state === "past" && !done[w.week]).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile label={bn ? "সপ্তাহ শেষ" : "Weeks completed"} value={`${doneN}/${weeks.length}`} sub={plan.note?.slice(0, 80)}>
          <ProgressRing value={doneN / weeks.length} size={52} />
        </StatTile>
        <StatTile icon={CalendarDays} tone="navy" label={bn ? "এই সপ্তাহ" : "This week"} value={current ? `${bn ? "সপ্তাহ" : "Week"} ${current.week}` : today && daysBetween(today, weeks[0].start) > 0 ? (bn ? "শুরু হয়নি" : "Not started") : "—"}
          sub={current ? current.focus : today && daysBetween(today, weeks[0].start) > 0 ? `${bn ? "শুরু" : "Starts"} ${fmt(weeks[0].start, lang)}` : ""} />
        <StatTile icon={Flame} tone={behind ? "rose" : "emerald"} label={bn ? "পিছিয়ে" : "Behind schedule"} value={behind} sub={behind ? (bn ? "আগের সপ্তাহ বাকি আছে" : "past weeks not ticked") : (bn ? "ঠিক পথে আছেন" : "on track")} />
      </div>

      <Card title={t("studyPlan")} icon={CalendarDays}>
        <p className="mb-4 text-sm text-slate-600">{plan.note}</p>
        <ol className="relative space-y-3 before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-0.5 before:bg-slate-200">
          {weeks.map((w) => {
            const isDone = !!done[w.week];
            return (
              <li key={w.week} className="relative flex gap-4">
                <span className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-extrabold ring-4 ring-[var(--color-surface)] ${isDone ? "bg-emerald-500 text-white" : w.state === "now" ? "accent-gradient text-white shadow-lg shadow-orange-600/30" : w.state === "past" ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"}`}>
                  {isDone ? <Check size={18} aria-hidden /> : w.week}
                </span>
                <div className={`flex-1 rounded-2xl p-4 ring-1 transition ${w.state === "now" ? "bg-orange-50/80 ring-orange-300" : isDone ? "bg-emerald-50/60 ring-emerald-200" : "bg-surface/60 ring-slate-200"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">{fmt(w.start, lang)} – {fmt(w.end, lang)}</span>
                    {w.state === "now" && <Badge tone="amber">{bn ? "এই সপ্তাহ" : "This week"}</Badge>}
                    {w.state === "past" && !isDone && <Badge tone="rose">{bn ? "বাকি" : "Overdue"}</Badge>}
                    <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={isDone} onChange={(e) => setDone((d) => ({ ...d, [w.week]: e.target.checked }))} />
                      {bn ? "শেষ" : "Done"}
                    </label>
                  </div>
                  <div className="mt-1 font-bold text-slate-900">{w.focus}</div>
                  <ul className="mt-2 grid gap-1 text-sm text-slate-700 sm:grid-cols-2">
                    {w.tasks.map((x) => <li key={x} className="flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-slate-400" aria-hidden />{x}</li>)}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>
        {plan.afterWeek16 && <p className="mt-4 rounded-2xl bg-navy-50/70 p-4 text-sm text-navy-900 ring-1 ring-navy-200"><b>{bn ? "১৬ সপ্তাহের পরে:" : "After week 16:"}</b> {plan.afterWeek16}</p>}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={bn ? "পরীক্ষার ধরন" : "Exam formats"} icon={GraduationCap}>
          <ul className="space-y-3">
            {mastersPrep.examFormats.map((e) => (
              <li key={e.university} className="flex gap-3 rounded-2xl bg-surface/60 p-3 ring-1 ring-slate-200">
                <span className="brand-gradient grid h-11 w-14 shrink-0 place-items-center rounded-xl text-xs font-extrabold text-white">{e.university}</span>
                <div className="text-sm">
                  <p className="text-slate-800">{e.format}</p>
                  <p className="mt-1 text-xs text-slate-500"><b className="text-slate-700">{bn ? "ফোকাস:" : "Focus:"}</b> {e.focus}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card title={t("resources")} icon={BookOpen}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {mastersPrep.resources.map((r) => (
              <li key={r.subject} className="rounded-2xl bg-surface/60 p-3 ring-1 ring-slate-200">
                <div className="mb-1.5 flex items-center gap-2 text-sm font-bold text-slate-900"><BookOpen size={15} className="text-orange-600" aria-hidden />{r.subject}</div>
                <ul className="space-y-1 text-xs text-slate-600">{r.items.map((x) => <li key={x} className="flex gap-1.5"><span className="text-orange-500" aria-hidden>•</span>{x}</li>)}</ul>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- page

export default function PrepMap() {
  const { t, lang } = useLang();
  const [tab, setTab] = useLocal("prep-tab", "lecturer");
  const tabs = [["lecturer", t("lecturerMap")], ["masters", t("mastersMap")], ["plan", t("studyPlan")]];
  return (
    <div>
      <PageHeader icon={Route} eyebrow={lang === "bn" ? "প্রস্তুতি" : "Preparation"} title={t("prep")}
        subtitle={lang === "bn"
          ? "কোন বিষয় কতটা জরুরি, কোনটার পরে কোনটা পড়বেন, আর কতটা শেষ হলো: সব এক জায়গায়। টিক এই ব্রাউজারে সেভ থাকে।"
          : "How important each subject is, what to study after what, and how far you are: all in one place. Ticks are saved in this browser."}>
        <Segmented label="Prep map" options={tabs} value={tab} onChange={setTab} />
      </PageHeader>
      {tab === "lecturer" && <MapView data={lecturer} storeKey="prep-lecturer" track="lecturer" />}
      {tab === "masters" && <MapView data={mastersPrep} storeKey="prep-masters" track="masters" />}
      {tab === "plan" && <PlanView />}
    </div>
  );
}
