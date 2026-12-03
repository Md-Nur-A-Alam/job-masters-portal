// Learning path for the prep maps: priority styles, prerequisites, stages and a recommended order.

export const PRIORITY = {
  "very-high": { rank: 0, en: "Must do", bn: "অবশ্যই", hint: "Asked almost every time. Start here.", hintBn: "প্রায় প্রতিবার আসে। এখান থেকে শুরু।", tone: "rose", dot: "bg-rose-500", bar: "bg-rose-500", soft: "bg-rose-100", ring: "ring-rose-200", text: "text-rose-700", fill: "fill-rose-500", stroke: "stroke-rose-400", tint: "fill-rose-50" },
  high: { rank: 1, en: "High", bn: "বেশি", hint: "Often asked. Do right after the must-dos.", hintBn: "প্রায়ই আসে। অবশ্যই-গুলোর পরে।", tone: "amber", dot: "bg-orange-500", bar: "bg-orange-500", soft: "bg-orange-100", ring: "ring-orange-200", text: "text-orange-700", fill: "fill-orange-500", stroke: "stroke-orange-400", tint: "fill-orange-50" },
  medium: { rank: 2, en: "Medium", bn: "মাঝারি", hint: "Sometimes asked. Cover the basics.", hintBn: "মাঝে মাঝে আসে। মূল বিষয়গুলো জানুন।", tone: "sky", dot: "bg-sky-500", bar: "bg-sky-500", soft: "bg-sky-100", ring: "ring-sky-200", text: "text-sky-700", fill: "fill-sky-500", stroke: "stroke-sky-400", tint: "fill-sky-50" },
  low: { rank: 3, en: "Low", bn: "কম", hint: "Rare. Read once if time allows.", hintBn: "কম আসে। সময় থাকলে একবার পড়ুন।", tone: "slate", dot: "bg-slate-400", bar: "bg-slate-400", soft: "bg-slate-100", ring: "ring-slate-200", text: "text-slate-600", fill: "fill-slate-400", stroke: "stroke-slate-300", tint: "fill-slate-50" },
};
export const prio = (p) => PRIORITY[p] || PRIORITY.medium;

// What to know before each subject (by subject id in prep-lecturer.json / prep-masters.json).
const PREREQ = {
  lecturer: {
    oop: ["c-programming"],
    "data-structures": ["c-programming"],
    algorithms: ["data-structures", "discrete-math"],
    toc: ["discrete-math"],
    architecture: ["digital-logic"],
    os: ["architecture", "c-programming"],
    networks: ["os"],
    dbms: ["data-structures"],
    "software-eng": ["oop"],
    web: ["dbms"],
    ai: ["algorithms"],
    ml: ["ai", "discrete-math"],
    dl: ["ml"],
  },
  masters: {
    "ds-algo": ["discrete"],
    "toc-m": ["discrete"],
    "os-m": ["arch-m"],
    "net-m": ["os-m"],
    "db-m": ["ds-algo"],
    "aiml-m": ["lin-alg-prob", "ds-algo"],
    "ds-m": ["lin-alg-prob", "db-m"],
    "sec-m": ["net-m"],
  },
};
// Subjects practised alongside everything else rather than in sequence.
const PARALLEL = { lecturer: ["pedagogy", "research", "interview"], masters: ["viva-prep"] };

export const STAGES = [
  ["Foundations", "ভিত্তি"],
  ["Core", "মূল বিষয়"],
  ["Build on core", "মূলের উপর"],
  ["Advanced", "অ্যাডভান্সড"],
  ["Specialise", "স্পেশালাইজেশন"],
  ["Deep dive", "গভীরে"],
];

// Returns the subjects in recommended order with step, stage (level) and prerequisites.
export function buildPath(data, track) {
  const all = data.segments.flatMap((seg) => seg.subjects.map((s, i) => ({ ...s, segment: seg, order: i })));
  const parallel = new Set(PARALLEL[track] || []);
  const ids = new Set(all.map((s) => s.id));
  const pre = PREREQ[track] || {};
  const deps = (id) => (pre[id] || []).filter((d) => ids.has(d) && !parallel.has(d));
  const level = {};
  const lv = (id) => (level[id] ??= deps(id).length ? 1 + Math.max(...deps(id).map(lv)) : 0);
  const main = all.filter((s) => !parallel.has(s.id));
  main.forEach((s) => lv(s.id));

  // A subject is as urgent as the most important subject that needs it (OS is a must, so its prerequisites are too).
  const eff = {};
  const effRank = (id) => (eff[id] ??= Math.min(prio(all.find((s) => s.id === id).priority).rank, ...main.filter((s) => deps(s.id).includes(id)).map((s) => effRank(s.id))));
  // Topological order; among the subjects that are ready: most urgent, then earliest stage, then own priority.
  const left = new Map(main.map((s) => [s.id, deps(s.id).length]));
  const ordered = [];
  let ready = main.filter((s) => left.get(s.id) === 0);
  while (ready.length) {
    ready.sort((a, b) => effRank(a.id) - effRank(b.id) || level[a.id] - level[b.id] || prio(a.priority).rank - prio(b.priority).rank || all.indexOf(a) - all.indexOf(b));
    const next = ready.shift();
    ordered.push(next);
    for (const s of main) if (deps(s.id).includes(next.id)) { left.set(s.id, left.get(s.id) - 1); if (left.get(s.id) === 0) ready.push(s); }
  }
  const subjects = [
    ...ordered.map((s, i) => ({ ...s, step: i + 1, level: level[s.id], deps: deps(s.id), parallel: false })),
    ...all.filter((s) => parallel.has(s.id)).map((s) => ({ ...s, step: null, level: null, deps: [], parallel: true })),
  ];
  return { subjects, levels: Math.max(0, ...main.map((s) => level[s.id])) + 1 };
}
