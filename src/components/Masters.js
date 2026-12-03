"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import masters from "@/data/masters.json";
import { useLang } from "./LangProvider";
import { Badge, Card, ExtLink, PageHeader } from "./ui";
import { daysBetween, fmt, parseWindow, taka, toDate, useToday } from "@/lib/dates";

const confTone = { high: "emerald", medium: "amber", low: "rose" };

function Stars({ n }) {
  return <span className="text-amber-500">{"★".repeat(n)}<span className="text-slate-300">{"★".repeat(5 - n)}</span></span>;
}

export default function Masters() {
  const { t, lang } = useLang();
  const today = useToday();
  const [sel, setSel] = useState(masters.universities[0].id);
  const u = masters.universities.find((x) => x.id === sel);
  const costData = masters.universities.map((m) => ({ name: m.acronym, min: m.costEstimate.min, extra: m.costEstimate.max - m.costEstimate.min }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("masters")}
        subtitle={`M.Sc. in CSE at BUET, KUET, CUET and RUET. Checked ${fmt(masters.verifiedOn, lang)}. Dates marked "expected" are predictions from past cycles, not announcements.`}
      />

      <div className="grid gap-4 md:grid-cols-4">
        {masters.universities.map((m) => {
          const next = m.nextExpected[0];
          const w = parseWindow(next.window);
          const d = today ? daysBetween(today, w.start) : null;
          return (
            <button key={m.id} onClick={() => setSel(m.id)} className={`rounded-2xl bg-white p-4 text-left shadow-sm ring-1 transition ${sel === m.id ? "ring-2 ring-indigo-600" : "ring-slate-200 hover:ring-indigo-300"}`}>
              <div className="flex items-center justify-between"><b className="text-lg">{m.acronym}</b><Stars n={m.difficulty} /></div>
              <div className="text-xs text-slate-500">{m.city} · difficulty</div>
              <div className="mt-2 text-sm">{next.semester}</div>
              <div className="text-xs text-slate-600">{fmt(w.start, lang)} → {fmt(w.end, lang)}</div>
              <div className="mt-1 flex flex-wrap gap-1">
                <Badge tone={confTone[next.confidence]}>{next.confidence}</Badge>
                {d != null && <Badge tone="indigo">{d > 0 ? `in ${d} days` : "window open or passed"}</Badge>}
              </div>
            </button>
          );
        })}
      </div>

      <Card title={`${u.name} (${u.acronym})`}>
        <div className="grid gap-6 lg:grid-cols-2 text-sm">
          <div className="space-y-3">
            <div><b>Program:</b> {u.program}</div>
            {u.cseDivisions && <div><b>Divisions:</b> {u.cseDivisions.join(", ")}</div>}
            <div><b>Intakes:</b> {u.intakes.join(" · ")}</div>
            <div><b>Pattern:</b> {u.pattern}</div>
            <div><b>{t("cost")}:</b> {taka(u.costEstimate.min)}–{taka(u.costEstimate.max)} <span className="text-xs text-slate-500">({u.costEstimate.basis})</span></div>
            <div><b>Application fee:</b> {u.applicationFee ? taka(u.applicationFee) : "see notice"}</div>
            <div><b>Duration:</b> {u.duration}</div>
            <div><b>Seats:</b> {u.seats}</div>
            <div><b>{t("funding")}:</b> {u.funding}</div>
            <div className="flex gap-3"><ExtLink href={u.portal}>Admission portal ↗</ExtLink><ExtLink href={u.deptPage}>CSE department ↗</ExtLink></div>
          </div>
          <div className="space-y-3">
            <div>
              <b>{t("nextWindow")}</b>
              <ul className="mt-1 space-y-1">
                {u.nextExpected.map((n) => (
                  <li key={n.semester} className="rounded-lg bg-indigo-50 p-2">
                    <b>{n.semester}</b>: {n.window.replace("/", " → ")} <Badge tone={confTone[n.confidence]}>{n.confidence}</Badge>
                    <div className="text-xs text-slate-600">{n.basis}</div>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <b>{t("pastCycles")}</b>
              <ul className="mt-1 space-y-1 text-xs">
                {u.pastCycles.map((c) => (
                  <li key={c.semester} className="rounded-lg bg-slate-50 p-2">
                    <b>{c.semester}</b>: {c.applyFrom ? `${c.applyFrom} → ${c.applyTo}` : c.notice ? `notice ${c.notice}` : ""}{c.exam ? ` · exam ${c.exam}` : ""}{c.selectionList ? ` · list ${c.selectionList}` : ""}
                    <div className="text-slate-500">{c.source}</div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-5 grid gap-6 lg:grid-cols-2 text-sm">
          <div><b>{t("eligibility")}</b><ul className="mt-1 list-disc pl-5 text-slate-700">{u.eligibility.map((e) => <li key={e}>{e}</li>)}</ul></div>
          <div><b>{t("selection")}</b><p className="mt-1 text-slate-700">{u.selection}</p><b className="mt-3 block">{t("tips")}</b><ul className="mt-1 list-disc pl-5 text-slate-700">{u.tips.map((e) => <li key={e}>{e}</li>)}</ul></div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Estimated programme cost (৳, min + range)">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" /><YAxis tickFormatter={(v) => `${v / 1000}k`} /><Tooltip formatter={(v) => taka(v)} />
                <Bar dataKey="min" stackId="a" fill="#4f46e5" name="Minimum" />
                <Bar dataKey="extra" stackId="a" fill="#a5b4fc" name="Up to" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500">These are estimates; no university publishes one total. Confirm fees at admission.</p>
        </Card>
        <Card title={t("documents")}>
          <ul className="list-disc space-y-1 pl-5 text-sm">{masters.commonDocuments.map((d) => <li key={d}>{d}</li>)}</ul>
        </Card>
      </div>
    </div>
  );
}
