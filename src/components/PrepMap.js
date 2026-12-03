"use client";

import { useMemo, useState } from "react";
import lecturer from "@/data/prep-lecturer.json";
import mastersPrep from "@/data/prep-masters.json";
import { useLang } from "./LangProvider";
import { Badge, Card, PageHeader } from "./ui";
import { fmt } from "@/lib/dates";
import { useLocal } from "@/lib/useLocal";

const prioTone = { "very-high": "rose", high: "amber", medium: "sky", low: "slate" };
const qTone = { written: "indigo", viva: "emerald", demo: "amber", mcq: "sky" };

function count(data) {
  let n = 0;
  data.segments.forEach((s) => s.subjects.forEach((x) => (n += x.topics.length)));
  return n;
}

function MapSection({ data, storeKey }) {
  const { t, lang } = useLang();
  const [done, setDone] = useLocal(storeKey, {});
  const [seg, setSeg] = useState("all");
  const [qType, setQType] = useState("all");
  const [showQ, setShowQ] = useState(true);
  const [q, setQ] = useState("");
  const total = useMemo(() => count(data), [data]);
  const doneCount = Object.values(done).filter(Boolean).length;
  const key = (s, sub, tp) => `${s.id}/${sub.id}/${tp.name}`;
  const needle = q.trim().toLowerCase();

  return (
    <div className="space-y-4">
      <Card>
        <p className="mb-3 text-sm text-slate-600">{data.howToUse}</p>
        <div className="mb-3 h-3 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(doneCount / total) * 100}%` }} />
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <b>{t("progress")}: {doneCount}/{total} topics ({Math.round((doneCount / total) * 100)}%)</b>
          <input className="rounded-lg border border-slate-300 px-3 py-1" placeholder={`${t("search")}…`} value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="rounded-lg border border-slate-300 px-2 py-1" value={seg} onChange={(e) => setSeg(e.target.value)}>
            <option value="all">{t("all")} segments</option>
            {data.segments.map((s) => <option key={s.id} value={s.id}>{lang === "bn" && s.nameBn ? s.nameBn : s.name}</option>)}
          </select>
          <select className="rounded-lg border border-slate-300 px-2 py-1" value={qType} onChange={(e) => setQType(e.target.value)}>
            <option value="all">All question types</option>
            {["written", "viva", "demo", "mcq"].map((x) => <option key={x}>{x}</option>)}
          </select>
          <label className="flex items-center gap-1"><input type="checkbox" checked={showQ} onChange={(e) => setShowQ(e.target.checked)} />{t("showQuestions")}</label>
          <button className="ml-auto text-xs text-rose-700 hover:underline" onClick={() => confirm("Clear all ticks for this map?") && setDone({})}>{t("reset")}</button>
        </div>
      </Card>

      {data.segments.filter((s) => seg === "all" || s.id === seg).map((s) => {
        const segTopics = s.subjects.reduce((a, x) => a + x.topics.length, 0);
        const segDone = s.subjects.reduce((a, x) => a + x.topics.filter((tp) => done[key(s, x, tp)]).length, 0);
        return (
          <Card key={s.id} title={`${lang === "bn" && s.nameBn ? s.nameBn : s.name}  ·  ${segDone}/${segTopics}`} action={s.weight ? <Badge tone="indigo">~{s.weight}% of exam</Badge> : null}>
            <div className="space-y-4">
              {s.subjects.map((sub) => {
                const topics = sub.topics.filter((tp) => !needle || `${sub.name} ${tp.name} ${tp.atoms.join(" ")}`.toLowerCase().includes(needle));
                if (!topics.length) return null;
                return (
                  <div key={sub.id}>
                    <div className="mb-2 flex items-center gap-2"><h3 className="font-semibold">{sub.name}</h3><Badge tone={prioTone[sub.priority]}>{sub.priority}</Badge></div>
                    <div className="grid gap-3 lg:grid-cols-2">
                      {topics.map((tp) => {
                        const k = key(s, sub, tp);
                        const qs = tp.questions.filter((x) => qType === "all" || x.type === qType);
                        return (
                          <div key={k} className={`rounded-xl border p-3 ${done[k] ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}`}>
                            <label className="flex cursor-pointer items-start gap-2">
                              <input type="checkbox" className="mt-1" checked={!!done[k]} onChange={(e) => setDone((d) => ({ ...d, [k]: e.target.checked }))} />
                              <span className="font-medium">{tp.name}</span>
                            </label>
                            <ul className="mt-2 flex flex-wrap gap-1">{tp.atoms.map((a) => <li key={a} className="rounded bg-slate-100 px-2 py-0.5 text-xs">{a}</li>)}</ul>
                            {showQ && qs.length > 0 && (
                              <ul className="mt-2 space-y-1 text-xs">
                                {qs.map((x) => <li key={x.q}><Badge tone={qTone[x.type]}>{x.type}</Badge> {x.q}</li>)}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function Plan() {
  const { t, lang } = useLang();
  const plan = mastersPrep.studyPlan;
  const [done, setDone] = useLocal("plan-weeks", {});
  return (
    <div className="space-y-4">
      <Card title={t("studyPlan")}>
        <p className="mb-3 text-sm text-slate-600">{plan.note}</p>
        <div className="grid gap-3 md:grid-cols-2">
          {plan.weeks.map((w) => (
            <div key={w.week} className={`rounded-xl border p-3 text-sm ${done[w.week] ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}`}>
              <label className="flex cursor-pointer items-start gap-2">
                <input type="checkbox" className="mt-1" checked={!!done[w.week]} onChange={(e) => setDone((d) => ({ ...d, [w.week]: e.target.checked }))} />
                <span><b>Week {w.week}</b> · <span className="text-xs text-slate-500">{fmt(w.from, lang)}</span><br />{w.focus}</span>
              </label>
              <ul className="mt-1 list-disc pl-8 text-xs text-slate-600">{w.tasks.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm">{plan.afterWeek16}</p>
      </Card>
      <Card title="Exam formats">
        <ul className="space-y-2 text-sm">{mastersPrep.examFormats.map((e) => <li key={e.university}><b>{e.university}:</b> {e.format}<div className="text-xs text-slate-500">Focus: {e.focus}</div></li>)}</ul>
      </Card>
      <Card title={t("resources")}>
        <ul className="grid gap-2 md:grid-cols-2 text-sm">{mastersPrep.resources.map((r) => <li key={r.subject}><b>{r.subject}:</b> {r.items.join("; ")}</li>)}</ul>
      </Card>
    </div>
  );
}

export default function PrepMap() {
  const { t } = useLang();
  const [tab, setTab] = useState("lecturer");
  const tabs = [["lecturer", t("lecturerMap")], ["masters", t("mastersMap")], ["plan", t("studyPlan")]];
  return (
    <div>
      <PageHeader title={t("prep")} subtitle="Segment → subject → topic → atomic subtopics, with questions. Tick topics as you master them; progress is saved in this browser." />
      <div className="mb-4 flex gap-2">
        {tabs.map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={`min-h-10 cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === id ? "brand-gradient text-white shadow" : "glass text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"}`}>{label}</button>
        ))}
      </div>
      {tab === "lecturer" && <MapSection data={lecturer} storeKey="prep-lecturer" />}
      {tab === "masters" && <MapSection data={mastersPrep} storeKey="prep-masters" />}
      {tab === "plan" && <Plan />}
    </div>
  );
}
