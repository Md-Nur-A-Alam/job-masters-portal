"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ClipboardCheck, Clock, Flag, History, Loader2, Play, RotateCcw, Trophy } from "lucide-react";
import topicList from "@/data/topic-list.json";
import index from "@/data/content-index.json";
import { QTYPE } from "@/lib/learn-meta";
import { useLocal } from "@/lib/useLocal";
import { Badge, Card, PageHeader, ProgressRing, inputCls } from "@/components/ui";
import QuestionCard, { autoMarked } from "./QuestionCard";

// Exam formats modelled on real tests. `mix` = how many of each type; missing types are filled from the rest.
const PRESETS = [
  { id: "lecturer", title: "Lecturer written test", desc: "Private-university style: short answers, broad questions, math and code output.", mix: { short: 6, written: 4, numerical: 3, output: 2 }, minutes: 60 },
  { id: "mcq", title: "MCQ screening", desc: "Bank IT / BCS / university pre-test style. One mark each.", mix: { mcq: 35, truefalse: 5 }, minutes: 40 },
  { id: "buet", title: "BUET M.Sc. style", desc: "MCQ section plus written problems, like the 2024 format.", mix: { mcq: 25, numerical: 4, written: 3 }, minutes: 90 },
  { id: "viva", title: "Viva & demo drill", desc: "Board questions and demo-class prompts. Untimed; answer aloud, then compare.", mix: { viva: 10, demo: 2 }, minutes: 0 },
];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const marksOf = (q) => q.marks || (autoMarked(q) ? 1 : q.type === "written" ? 10 : q.type === "short" || q.type === "viva" ? 3 : 5);

function pick(pool, mix, total) {
  const used = new Set(), out = [];
  for (const [type, n] of Object.entries(mix)) for (const q of shuffle(pool.filter((x) => x.type === type)).slice(0, n)) { out.push(q); used.add(q); }
  const want = total ?? Object.values(mix).reduce((a, b) => a + b, 0);
  // Not enough of a type: top up with other questions, the exam's own types first.
  const rest = shuffle(pool.filter((x) => !used.has(x))).sort((a, b) => (b.type in mix) - (a.type in mix));
  for (const q of rest) { if (out.length >= want) break; out.push(q); }
  return out;
}

export default function Exam() {
  const sp = useSearchParams();
  const preTopics = (sp.get("topics") || "").split(",").filter(Boolean);
  const [history, setHistory] = useLocal("exam-history", []);
  const [, setQstate] = useLocal("qstate", {});
  const [phase, setPhase] = useState("setup");
  const [preset, setPreset] = useState(preTopics.length ? "custom" : "lecturer");
  const ready = topicList.subjects.filter((s) => Object.keys(index).some((k) => k.startsWith(`${s.id}/`) && index[k].questions));
  const [subjects, setSubjects] = useState(preTopics.length ? [] : ready.map((s) => s.id));
  const [custom, setCustom] = useState({ types: Object.keys(QTYPE), count: 20, minutes: 30 });
  const [questions, setQuestions] = useState([]);
  const [responses, setResponses] = useState({});
  const [deadline, setDeadline] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const startedAt = useRef(0);
  const conf = PRESETS.find((p) => p.id === preset);

  useEffect(() => {
    if (phase !== "running" || !deadline) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [phase, deadline]);
  useEffect(() => { if (phase === "running" && deadline && now >= deadline) submit(); }); // eslint-disable-line react-hooks/exhaustive-deps

  async function start() {
    setLoading(true); setErr("");
    try {
      const qs = preTopics.length ? `topics=${preTopics.join(",")}` : `subjects=${subjects.join(",")}`;
      const { questions: pool } = await (await fetch(`/api/qbank?${qs}`)).json();
      const chosen = conf ? pick(pool, conf.mix) : shuffle(pool.filter((q) => custom.types.includes(q.type))).slice(0, custom.count);
      if (!chosen.length) throw new Error("No questions match. Pick more subjects or other question types.");
      setQuestions(chosen); setResponses({});
      const minutes = conf ? conf.minutes : custom.minutes;
      setDeadline(minutes ? Date.now() + minutes * 60_000 : null);
      startedAt.current = Date.now(); setNow(Date.now());
      setPhase("running");
      scrollTo({ top: 0 });
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }

  function submit() {
    setPhase("result");
    const results = Object.fromEntries(questions.filter(autoMarked).map((q) => [q.id, responses[q.id]?.correct === true]));
    setQstate((s) => ({ ...s, ...Object.fromEntries(Object.entries(results).map(([id, ok]) => [id, { ok, at: Date.now() }])) }));
    scrollTo({ top: 0 });
  }

  const score = useMemo(() => {
    let got = 0, max = 0, pending = 0;
    const byTopic = {};
    for (const q of questions) {
      const m = marksOf(q); max += m;
      const r = responses[q.id];
      const ok = autoMarked(q) ? r?.correct === true : r?.self === true;
      if (!autoMarked(q) && r?.self == null) pending++;
      if (ok) got += m;
      const t = (byTopic[q.topic] ||= { got: 0, max: 0 }); t.max += m; if (ok) t.got += m;
    }
    return { got, max, pending, byTopic };
  }, [questions, responses]);

  function save() {
    setHistory((h) => [{ at: Date.now(), title: conf?.title || "Custom exam", got: score.got, max: score.max, n: questions.length, minutes: Math.round((Date.now() - startedAt.current) / 60000) }, ...h].slice(0, 50));
    setPhase("setup");
  }

  const left = deadline ? Math.max(0, deadline - now) : null;
  const answered = questions.filter((q) => responses[q.id]?.choice != null || responses[q.id]?.text).length;
  const chip = (on) => `min-h-9 cursor-pointer rounded-xl px-3 text-xs font-semibold ring-1 transition ${on ? "bg-navy-800 text-white ring-navy-800" : "bg-surface/60 text-slate-600 ring-slate-200 hover:ring-orange-300"}`;

  if (phase === "setup")
    return (
      <div className="space-y-6">
        <PageHeader icon={ClipboardCheck} eyebrow="Exam" title="Mock exams" subtitle="Timed tests built from the question bank in the formats real tests use. MCQs are marked for you; for written answers, compare with the model answer and mark yourself honestly." />
        {preTopics.length > 0 && <p className="glass rounded-2xl p-4 text-sm text-slate-700">Quick test on: <b>{preTopics.join(", ")}</b>. <Link href="/exam" className="text-orange-700 underline">Choose subjects instead</Link></p>}
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {[...PRESETS, { id: "custom", title: "Custom", desc: "Your own mix of question types, count and time." }].map((p) => (
            <button key={p.id} onClick={() => setPreset(p.id)} aria-pressed={preset === p.id} className={`glass lift cursor-pointer rounded-2xl p-4 text-left ring-2 transition ${preset === p.id ? "ring-orange-500" : "ring-transparent"}`}>
              <div className="font-bold text-slate-900">{p.title}</div>
              <p className="mt-1 text-xs text-slate-600">{p.desc}</p>
              {p.mix && <p className="mt-2 text-[11px] font-semibold text-slate-500">{Object.values(p.mix).reduce((a, b) => a + b, 0)} questions · {p.minutes ? `${p.minutes} min` : "untimed"}</p>}
            </button>
          ))}
        </div>
        {preset === "custom" && (
          <Card title="Custom exam">
            <div className="flex flex-wrap gap-1.5">{Object.entries(QTYPE).map(([k, v]) => <button key={k} className={chip(custom.types.includes(k))} onClick={() => setCustom((c) => ({ ...c, types: c.types.includes(k) ? c.types.filter((x) => x !== k) : [...c.types, k] }))}>{v.label}</button>)}</div>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2">Questions <input type="number" min={1} max={200} className={`${inputCls} w-24`} value={custom.count} onChange={(e) => setCustom((c) => ({ ...c, count: +e.target.value || 1 }))} /></label>
              <label className="flex items-center gap-2">Minutes (0 = untimed) <input type="number" min={0} max={300} className={`${inputCls} w-24`} value={custom.minutes} onChange={(e) => setCustom((c) => ({ ...c, minutes: +e.target.value || 0 }))} /></label>
            </div>
          </Card>
        )}
        {!preTopics.length && (
          <Card title="Subjects">
            {ready.length ? (
              <div className="flex flex-wrap gap-1.5">
                {ready.map((s) => <button key={s.id} className={chip(subjects.includes(s.id))} onClick={() => setSubjects((a) => (a.includes(s.id) ? a.filter((x) => x !== s.id) : [...a, s.id]))}>{s.name}</button>)}
              </div>
            ) : <p className="text-sm text-slate-500">No questions written yet.</p>}
          </Card>
        )}
        {err && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-800 ring-1 ring-rose-200">{err}</p>}
        <button onClick={start} disabled={loading || (!preTopics.length && !subjects.length)} className="accent-gradient inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl px-6 text-base font-bold text-white shadow-lg shadow-orange-600/30 disabled:opacity-50">
          {loading ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Play size={18} aria-hidden />} Start exam
        </button>
        {history.length > 0 && (
          <Card title="Your past exams" icon={History}>
            <ul className="divide-y divide-slate-200/70 text-sm">
              {history.map((h) => (
                <li key={h.at} className="flex flex-wrap items-center gap-3 py-2">
                  <span className="text-xs text-slate-500">{new Date(h.at).toLocaleString()}</span>
                  <b className="text-slate-900">{h.title}</b>
                  <Badge tone={h.got / h.max >= 0.7 ? "emerald" : h.got / h.max >= 0.5 ? "amber" : "rose"}>{h.got}/{h.max} ({Math.round((h.got / h.max) * 100)}%)</Badge>
                  <span className="text-xs text-slate-500">{h.n} questions · {h.minutes} min</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    );

  return (
    <div className="space-y-4">
      <div className="glass glossy sticky top-24 z-20 flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3">
        <b className="text-slate-900">{conf?.title || "Custom exam"}</b>
        <span className="text-sm text-slate-600">{phase === "running" ? `${answered}/${questions.length} answered` : `Score ${score.got}/${score.max}`}</span>
        {left != null && phase === "running" && (
          <span className={`ml-auto inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-sm font-bold tabular-nums ${left < 300_000 ? "bg-rose-100 text-rose-800" : "bg-navy-50 text-navy-800"}`}>
            <Clock size={15} aria-hidden /> {String(Math.floor(left / 60000)).padStart(2, "0")}:{String(Math.floor((left % 60000) / 1000)).padStart(2, "0")}
          </span>
        )}
        {phase === "running" ? (
          <button onClick={() => confirm("Submit the exam now?") && submit()} className={`${left == null ? "ml-auto" : ""} accent-gradient inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-bold text-white`}><Flag size={15} aria-hidden /> Submit</button>
        ) : (
          <button onClick={save} className="ml-auto brand-gradient inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-bold text-white"><RotateCcw size={15} aria-hidden /> Save & new exam</button>
        )}
      </div>

      {phase === "result" && (
        <div className="grid gap-4 md:grid-cols-[auto_1fr]">
          <div className="glass glossy flex items-center gap-4 rounded-3xl p-5">
            <ProgressRing value={score.got / (score.max || 1)} size={84} stroke={8} />
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-orange-600"><Trophy size={14} aria-hidden /> Result</div>
              <div className="text-3xl font-extrabold tabular-nums text-slate-900">{score.got} / {score.max}</div>
              {score.pending > 0 && <p className="text-xs text-slate-600">Mark {score.pending} written answer(s) below to finish the score.</p>}
            </div>
          </div>
          <Card title="By topic">
            <ul className="space-y-1.5 text-sm">
              {Object.entries(score.byTopic).sort((a, b) => a[1].got / a[1].max - b[1].got / b[1].max).map(([t, v]) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="min-w-0 flex-1 truncate">{t}</span>
                  <span className="h-2 w-28 overflow-hidden rounded-full bg-slate-200"><span className="block h-full bg-emerald-500" style={{ width: `${(v.got / v.max) * 100}%` }} /></span>
                  <span className="w-14 text-right text-xs tabular-nums text-slate-600">{v.got}/{v.max}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {questions.map((q, i) => (
        <QuestionCard key={q.id} q={q} number={i + 1} mode="exam" reveal={phase === "result"} topicLabel={`${q.subject} · ${q.topic}`}
          response={responses[q.id]} onRespond={(r) => setResponses((x) => ({ ...x, [q.id]: { ...x[q.id], ...r } }))}
          onMark={phase === "result" ? (ok) => { setResponses((x) => ({ ...x, [q.id]: { ...x[q.id], self: ok } })); setQstate((s) => ({ ...s, [q.id]: { ok, at: Date.now() } })); } : undefined} />
      ))}
    </div>
  );
}
