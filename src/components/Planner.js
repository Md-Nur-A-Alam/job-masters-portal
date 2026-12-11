"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { BookOpenCheck, CalendarCheck, Check, ChevronDown, ClipboardCopy, CloudUpload, ExternalLink, HardDrive, Loader2, Lock, RotateCcw, Save, Target } from "lucide-react";
import plan from "@/data/planner.json";
import { Badge, PageHeader, Segmented, inputCls } from "@/components/ui";
import { useLang } from "@/components/LangProvider";

const LEVELS = { 1: ["Must do", "অবশ্যই", "rose"], 2: ["Should do", "করা উচিত", "amber"], 3: ["Good to do", "পারলে ভালো", "sky"] };
const TYPE_TONE = { w: "slate", m: "indigo", c: "emerald", v: "amber", q: "sky" };
const DRAFT = "planner-draft-v1";
const todayIso = () => new Date().toLocaleDateString("en-CA");
const fmt = (iso, opts = { day: "numeric", month: "short" }) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort());
const norm = (p) => ({ topics: sortObj(p?.topics || {}), questions: sortObj(p?.questions || {}) });

const ALL_TOPICS = plan.subjects.flatMap((s) => s.topics.map((t) => ({ ...t, subject: s })));

function Bar({ value, tone = "accent" }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-200/80" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full transition-all duration-500 ${tone === "accent" ? "accent-gradient" : "bg-emerald-500"}`} style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

function Tick({ on, onClick, label, size = 22 }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} aria-label={label} title={label}
      className={`grid shrink-0 cursor-pointer place-items-center rounded-md border-2 transition ${on ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-400 bg-surface hover:border-orange-500"}`}
      style={{ width: size, height: size }}>
      {on && <Check size={size - 8} strokeWidth={3} aria-hidden />}
    </button>
  );
}

export default function Planner() {
  const { pick } = useLang();
  const [server, setServer] = useState(null);
  const [meta, setMeta] = useState({ mode: "file", canSave: false });
  const [draft, setDraft] = useState({ topics: {}, questions: {} });
  const [status, setStatus] = useState({ kind: "loading" });
  const [restore, setRestore] = useState(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [pw, setPw] = useState("");
  // The date is read after mount: the page is prerendered, and "today" must be the visitor's day.
  const [today, setToday] = useState("");
  const todaySubject = today ? plan.subjects.find((s) => today >= s.start && today <= s.end) : null;
  const [sid, setSid] = useState(plan.subjects[0].id);
  const [level, setLevel] = useState("all");
  const [dayF, setDayF] = useState("all");
  const [hideDone, setHideDone] = useState(false);
  const [open, setOpen] = useState({});
  const loaded = useRef(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/planner", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Could not load progress.");
      const p = norm(j.progress);
      setServer({ ...p, updatedAt: j.progress?.updatedAt || null });
      setMeta({ mode: j.mode, canSave: j.canSave, local: j.local });
      setDraft(p);
      try {
        const d = JSON.parse(localStorage.getItem(DRAFT) || "null");
        if (d && !same(norm(d), p) && (!j.progress?.updatedAt || d.at > j.progress.updatedAt)) setRestore(d);
      } catch {}
      setStatus({ kind: "idle" });
      loaded.current = true;
    } catch (e) { setStatus({ kind: "error", text: e.message }); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = todayIso();
    setToday(t);
    const cur = plan.subjects.find((s) => t >= s.start && t <= s.end);
    if (cur) setSid(cur.id);
  }, []);

  const dirty = server && !same(norm(draft), { topics: server.topics, questions: server.questions });
  useEffect(() => {
    if (!loaded.current) return;
    if (dirty) localStorage.setItem(DRAFT, JSON.stringify({ ...draft, at: new Date().toISOString() }));
    else localStorage.removeItem(DRAFT);
  }, [draft, dirty]);
  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = useCallback(async () => {
    setStatus({ kind: "saving" });
    const r = await fetch("/api/planner", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(draft) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { setNeedLogin(true); setStatus({ kind: "error", text: j.error || "Login needed." }); return; }
    if (!r.ok) { setStatus({ kind: "error", text: j.error || "Save failed." }); return; }
    const p = norm(j.progress);
    setServer({ ...p, updatedAt: j.progress.updatedAt });
    setDraft(p);
    localStorage.removeItem(DRAFT);
    setStatus({ kind: "saved", where: j.saved?.where, path: j.saved?.path, at: j.progress.updatedAt });
  }, [draft]);
  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (dirty) save(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, save]);

  async function login(e) {
    e.preventDefault();
    const r = await fetch("/api/assistant/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setStatus({ kind: "error", text: j.error || "Wrong password." }); return; }
    setPw(""); setNeedLogin(false); setMeta((m) => ({ ...m, canSave: true }));
    save();
  }

  const toggle = (kind, id) => setDraft((d) => {
    const next = { ...d[kind] };
    if (next[id]) delete next[id]; else next[id] = todayIso();
    return { ...d, [kind]: next };
  });

  const stats = useMemo(() => {
    const per = {};
    for (const s of plan.subjects) {
      const t = s.topics, q = t.flatMap((x) => x.questions);
      per[s.id] = {
        done: t.filter((x) => draft.topics[x.id]).length, total: t.length,
        must: t.filter((x) => x.level === 1).length, mustDone: t.filter((x) => x.level === 1 && draft.topics[x.id]).length,
        q: q.length, qDone: q.filter((x) => draft.questions[x.id]).length,
      };
    }
    const sum = (k) => Object.values(per).reduce((a, v) => a + v[k], 0);
    return { per, done: sum("done"), total: sum("total"), must: sum("must"), mustDone: sum("mustDone"), q: sum("q"), qDone: sum("qDone") };
  }, [draft]);

  const subj = plan.subjects.find((s) => s.id === sid);
  const dayInfo = todaySubject ? todaySubject.dayList.find((d) => d.date === today) : null;
  const todayTopics = todaySubject ? todaySubject.topics.filter((t) => t.day === dayInfo?.n) : [];
  const elapsed = !today ? 0 : Math.max(0, Math.min(plan.subjects.reduce((a, s) => a + s.days, 0), Math.round((new Date(`${today}T00:00:00Z`) - new Date(`${plan.start}T00:00:00Z`)) / 864e5) + 1));
  const totalDays = plan.subjects.reduce((a, s) => a + s.days, 0);

  const visible = subj.topics.filter((t) => (level === "all" || String(t.level) === level) && (dayF === "all" || String(t.day) === dayF) && (!hideDone || !draft.topics[t.id]));
  const copyQs = (t) => navigator.clipboard?.writeText(`${t.title}\n${t.questions.map((q, i) => `${i + 1}. ${q.q}`).join("\n")}`);

  return (
    <div className="space-y-6">
      <PageHeader icon={CalendarCheck} eyebrow={pick("Lecturer preparation", "লেকচারার প্রস্তুতি")} title={pick("Study planner & notebook checklist", "স্টাডি প্ল্যানার ও নোট খাতা চেকলিস্ট")}
        subtitle={pick(`${plan.subjects.length} subjects, ${fmt(plan.start)} – ${fmt(plan.end, { day: "numeric", month: "short", year: "numeric" })}. Tick a topic when it is covered and a question when its answer is written in your notebook, then press Save (Ctrl+S): the ticks are written to the planner JSON file.`, `${plan.subjects.length}টি সাবজেক্ট, ${fmt(plan.start)} – ${fmt(plan.end, { day: "numeric", month: "short", year: "numeric" })}। টপিক শেষ হলে টিক দিন, খাতায় উত্তর লেখা হলে প্রশ্নে টিক দিন, তারপর Save (Ctrl+S) চাপুন: টিকগুলো প্ল্যানারের JSON ফাইলে লেখা হবে।`)} />

      {status.kind === "error" && <p className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">{status.text}</p>}
      {restore && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-orange-50 p-3 text-sm ring-1 ring-orange-200">
          <span className="font-semibold text-orange-900">{pick(`You have unsaved ticks from ${new Date(restore.at).toLocaleString()}.`, `${new Date(restore.at).toLocaleString()} এর সেভ না করা টিক আছে।`)}</span>
          <button className="accent-gradient inline-flex min-h-9 cursor-pointer items-center rounded-xl px-3 font-semibold text-white" onClick={() => { setDraft(norm(restore)); setRestore(null); }}>{pick("Restore", "ফিরিয়ে আনুন")}</button>
          <button className="inline-flex min-h-9 cursor-pointer items-center rounded-xl px-3 font-semibold ring-1 ring-slate-300" onClick={() => { localStorage.removeItem(DRAFT); setRestore(null); }}>{pick("Discard", "বাদ দিন")}</button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          [Target, pick("Topics covered", "টপিক শেষ"), `${stats.done}/${stats.total}`, stats.done / stats.total],
          [BookOpenCheck, pick("Must-do covered", "মাস্ট-ডু শেষ"), `${stats.mustDone}/${stats.must}`, stats.mustDone / stats.must],
          [ClipboardCopy, pick("Questions answered", "প্রশ্নের উত্তর লেখা"), `${stats.qDone}/${stats.q}`, stats.qDone / stats.q],
          [CalendarCheck, pick("Plan day", "প্ল্যানের দিন"), !today || today < plan.start ? pick("Starts " + fmt(plan.start), fmt(plan.start) + " থেকে শুরু") : `${elapsed}/${totalDays}`, !today || today < plan.start ? 0 : elapsed / totalDays],
        ].map(([Icon, label, val, frac]) => (
          <div key={label} className="glass glossy rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-50 text-navy-700"><Icon size={19} aria-hidden /></span>
              <div><div className="text-xl font-extrabold tabular-nums text-slate-900">{val}</div><div className="text-xs font-semibold text-slate-600">{label}</div></div>
            </div>
            <div className="mt-3"><Bar value={frac || 0} /></div>
          </div>
        ))}
      </div>

      {todaySubject && dayInfo && (
        <section className="glass rounded-2xl p-4 ring-2 ring-orange-300/70" aria-label="Today">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="amber">{pick("Today", "আজ")} · {fmt(today, { weekday: "short", day: "numeric", month: "short" })}</Badge>
            <h2 className="text-lg font-extrabold text-slate-900">{todaySubject.title}: {pick("Day", "দিন")} {dayInfo.n}/{todaySubject.days}{dayInfo.label ? ` · ${dayInfo.label}` : ""}</h2>
            {sid !== todaySubject.id && <button className="ml-auto text-sm font-semibold text-orange-700 underline" onClick={() => { setSid(todaySubject.id); setDayF(String(dayInfo.n)); }}>{pick("Open today's day", "আজকের দিন খুলুন")}</button>}
          </div>
          <ul className="mt-3 grid gap-2 md:grid-cols-2">
            {todayTopics.map((t) => (
              <li key={t.id} className="flex items-center gap-2 rounded-lg bg-surface/70 p-2 ring-1 ring-slate-200">
                <Tick on={!!draft.topics[t.id]} onClick={() => toggle("topics", t.id)} label={`Mark ${t.title} as covered`} />
                <span className={`min-w-0 flex-1 truncate text-sm font-semibold ${draft.topics[t.id] ? "text-slate-500 line-through" : "text-slate-900"}`}>{t.title}</span>
                <Badge tone={LEVELS[t.level][2]}>{pick(LEVELS[t.level][0], LEVELS[t.level][1])}</Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="Subjects" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {plan.subjects.map((s, i) => {
          const st = stats.per[s.id];
          const on = s.id === sid;
          const now = today >= s.start && today <= s.end;
          const past = !!today && today > s.end;
          return (
            <button key={s.id} onClick={() => { setSid(s.id); setDayF("all"); }} aria-pressed={on}
              className={`glass w-44 shrink-0 cursor-pointer rounded-2xl p-3 text-left transition ${on ? "ring-2 ring-orange-500" : "hover:ring-1 hover:ring-orange-300"}`}>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <span>{i + 1}</span><span>·</span><span>{fmt(s.start)} – {fmt(s.end)}</span>
              </div>
              <div className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-extrabold leading-tight text-slate-900">{s.title}</div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                <span>{s.days} {pick("days", "দিন")}</span>
                {now && <Badge tone="amber">{pick("now", "চলছে")}</Badge>}
                {past && st.done < st.total && <Badge tone="rose">{pick("behind", "বাকি")}</Badge>}
                <span className="ml-auto tabular-nums font-semibold">{st.done}/{st.total}</span>
              </div>
              <div className="mt-2"><Bar value={st.done / st.total} tone={st.done === st.total ? "done" : "accent"} /></div>
            </button>
          );
        })}
      </nav>

      <section className="glass rounded-2xl p-4 sm:p-5" aria-label={subj.title}>
        <header className="flex flex-wrap items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">{subj.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{fmt(subj.start, { weekday: "short", day: "numeric", month: "short" })} – {fmt(subj.end, { weekday: "short", day: "numeric", month: "short" })} · {subj.days} {pick("days", "দিন")} · {stats.per[sid].done}/{stats.per[sid].total} {pick("topics", "টপিক")} · {stats.per[sid].qDone}/{stats.per[sid].q} {pick("questions", "প্রশ্ন")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {subj.links.map((l) => <Link key={l.href} href={l.href} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-navy-700 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-orange-600"><ExternalLink size={14} aria-hidden />{l.label}</Link>)}
          </div>
        </header>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Segmented label="Level" value={level} onChange={setLevel} options={[["all", pick("All", "সব")], ["1", pick("Must do", "অবশ্যই")], ["2", pick("Should do", "করা উচিত")], ["3", pick("Good to do", "পারলে ভালো")]]} />
          <Segmented label="Day" value={dayF} onChange={setDayF} options={[["all", pick("All days", "সব দিন")], ...subj.dayList.map((d) => [String(d.n), `${pick("Day", "দিন")} ${d.n} · ${fmt(d.date)}`])]} />
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} /> {pick("Hide covered", "শেষগুলো লুকান")}</label>
        </div>

        <div className="mt-4 space-y-5">
          {subj.dayList.filter((d) => dayF === "all" || String(d.n) === dayF).map((d) => {
            const list = visible.filter((t) => t.day === d.n);
            if (!list.length) return null;
            const isToday = d.date === today;
            return (
              <div key={d.n}>
                <h3 className={`mb-2 flex flex-wrap items-center gap-2 text-sm font-extrabold uppercase tracking-wider ${isToday ? "text-orange-700" : "text-slate-500"}`}>
                  {pick("Day", "দিন")} {d.n} · {fmt(d.date, { weekday: "short", day: "numeric", month: "short" })}{d.label && <span className="normal-case tracking-normal text-slate-700">· {d.label}</span>}{isToday && <Badge tone="amber">{pick("today", "আজ")}</Badge>}
                </h3>
                <ul className="space-y-2">
                  {list.map((t) => {
                    const done = !!draft.topics[t.id];
                    const qd = t.questions.filter((q) => draft.questions[q.id]).length;
                    const ex = !!open[t.id];
                    const quiz = t.links.filter((l) => l.quiz).map((l) => l.quiz);
                    return (
                      <li key={t.id} className={`rounded-xl ring-1 transition ${done ? "ring-emerald-200" : "bg-surface/70 ring-slate-200"}`} style={done ? { background: "color-mix(in srgb, #10b981 7%, var(--color-surface))" } : undefined}>
                        <div className="flex items-start gap-3 p-3">
                          <div className="pt-0.5"><Tick on={done} onClick={() => toggle("topics", t.id)} label={`Mark ${t.title} as covered`} /></div>
                          <button type="button" className="min-w-0 flex-1 cursor-pointer text-left" onClick={() => setOpen((o) => ({ ...o, [t.id]: !o[t.id] }))} aria-expanded={ex}>
                            <span className="flex flex-wrap items-center gap-2">
                              <span className={`font-bold ${done ? "text-slate-500 line-through" : "text-slate-900"}`}>{t.title}</span>
                              <Badge tone={LEVELS[t.level][2]}>{pick(LEVELS[t.level][0], LEVELS[t.level][1])}</Badge>
                              <span className="text-xs font-semibold tabular-nums text-slate-500">{qd}/{t.questions.length} {pick("answered", "উত্তর লেখা")}</span>
                            </span>
                            {t.cover && <span className="mt-1 block text-sm leading-relaxed text-slate-600">{t.cover}</span>}
                          </button>
                          <button type="button" onClick={() => setOpen((o) => ({ ...o, [t.id]: !o[t.id] }))} aria-label={ex ? "Collapse" : "Expand"} className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-500 hover:bg-slate-100">
                            <ChevronDown size={18} className={`transition ${ex ? "rotate-180" : ""}`} aria-hidden />
                          </button>
                        </div>
                        {ex && (
                          <div className="border-t border-slate-200 px-3 pb-3 pt-2">
                            <ol className="space-y-1.5">
                              {t.questions.map((q, i) => {
                                const a = !!draft.questions[q.id];
                                return (
                                  <li key={q.id} className="flex items-start gap-2.5">
                                    <div className="pt-0.5"><Tick size={18} on={a} onClick={() => toggle("questions", q.id)} label="Answer written in notebook" /></div>
                                    <span className="w-5 shrink-0 pt-0.5 text-right text-xs font-bold tabular-nums text-slate-400">{i + 1}.</span>
                                    <span className={`min-w-0 flex-1 text-sm leading-relaxed ${a ? "text-slate-500" : "text-slate-800"}`}>{q.q}</span>
                                    <Badge tone={TYPE_TONE[q.type]}>{plan.types[q.type]}</Badge>
                                  </li>
                                );
                              })}
                            </ol>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {t.links.map((l) => <Link key={l.href} href={l.href} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-navy-700 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-orange-600"><ExternalLink size={12} aria-hidden />{l.label}</Link>)}
                              {quiz.length > 0 && <Link href={`/exam?topics=${quiz.join(",")}`} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-orange-700 ring-1 ring-orange-200 hover:bg-orange-50"><Target size={12} aria-hidden />{pick("Quick self-test", "দ্রুত নিজেকে যাচাই")}</Link>}
                              <button type="button" onClick={() => copyQs(t)} className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"><ClipboardCopy size={12} aria-hidden />{pick("Copy questions", "প্রশ্ন কপি")}</button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          {!visible.length && <p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-600">{pick("Nothing left with these filters.", "এই ফিল্টারে আর কিছু বাকি নেই।")}</p>}
        </div>
      </section>

      <div className="sticky bottom-3 z-30 flex justify-center pr-14">
        <div className="glass flex w-full max-w-3xl flex-wrap items-center gap-3 rounded-2xl p-2.5 pl-4 shadow-xl">
          <span className="flex min-w-0 flex-1 items-center gap-2 text-sm text-slate-700">
            {meta.mode === "github" ? <CloudUpload size={16} aria-hidden /> : <HardDrive size={16} aria-hidden />}
            {status.kind === "loading" ? <><Loader2 size={14} className="animate-spin" aria-hidden />{pick("Loading ticks…", "টিক লোড হচ্ছে…")}</>
              : status.kind === "saving" ? <><Loader2 size={14} className="animate-spin" aria-hidden />{pick("Saving…", "সেভ হচ্ছে…")}</>
              : dirty ? <b className="text-orange-700">{pick("Unsaved changes", "সেভ করা হয়নি")}</b>
              : status.kind === "saved" ? <span>{pick("Saved to", "সেভ হয়েছে:")} <code className="text-xs">{status.path}</code></span>
              : <span>{server?.updatedAt ? `${pick("Last saved", "শেষ সেভ")} ${new Date(server.updatedAt).toLocaleString()}` : pick("No ticks saved yet", "এখনো কোনো টিক সেভ হয়নি")}</span>}
            {meta.mode === "readonly" && <Badge tone="rose">{pick("Live site: add GITHUB_TOKEN to save", "লাইভ সাইট: সেভের জন্য GITHUB_TOKEN দিন")}</Badge>}
          </span>
          {dirty && <button className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-sm font-semibold ring-1 ring-slate-300 hover:bg-slate-100" onClick={() => setDraft({ topics: server.topics, questions: server.questions })}><RotateCcw size={15} aria-hidden />{pick("Undo", "বাতিল")}</button>}
          <button onClick={save} disabled={!dirty || status.kind === "saving" || meta.mode === "readonly"}
            className="accent-gradient inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-sm font-bold text-white shadow disabled:cursor-not-allowed disabled:opacity-50">
            <Save size={16} aria-hidden />{pick("Save", "সেভ")}
          </button>
        </div>
      </div>

      {needLogin && createPortal(
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-label="Password">
          <form onSubmit={login} className="glass w-full max-w-sm space-y-3 rounded-2xl p-5">
            <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><Lock size={18} aria-hidden />{pick("Password needed to save", "সেভ করতে পাসওয়ার্ড লাগবে")}</h2>
            <p className="text-sm text-slate-600">{pick("Use the same password as the AI Assistant (ASSISTANT_PASSWORD).", "AI Assistant-এর পাসওয়ার্ডই (ASSISTANT_PASSWORD) দিন।")}</p>
            <input type="password" autoFocus className={`${inputCls} w-full`} value={pw} onChange={(e) => setPw(e.target.value)} aria-label="Password" />
            <div className="flex justify-end gap-2">
              <button type="button" className="min-h-10 cursor-pointer rounded-xl px-3 text-sm font-semibold ring-1 ring-slate-300" onClick={() => setNeedLogin(false)}>{pick("Cancel", "বাতিল")}</button>
              <button className="accent-gradient min-h-10 cursor-pointer rounded-xl px-4 text-sm font-bold text-white">{pick("Unlock & save", "আনলক করে সেভ")}</button>
            </div>
          </form>
        </div>,
        document.body,
      )}
    </div>
  );
}
