"use client";

import { useMemo } from "react";
import profile from "@/data/profile.json";
import universities from "@/data/universities.json";
import { useLang } from "./LangProvider";
import { Badge, Card, ExtLink, Kpi, PageHeader, tierTone } from "./ui";
import { useLocal } from "@/lib/useLocal";

// Rough, transparent scoring. Edit weights here; it is guidance, not a prediction.
function scoreFor(tier, p) {
  const s = [];
  const cg = p.degree.cgpa;
  s.push({ label: "CGPA", pts: cg >= 3.9 ? 30 : cg >= 3.7 ? 26 : cg >= 3.5 ? 22 : 10, max: 30 });
  const pubs = p.publications.filter((x) => x.status === "published").length;
  s.push({ label: "Publications", pts: Math.min(pubs, 3) * (tier === 1 ? 5 : 6), max: tier === 1 ? 15 : 18 });
  s.push({ label: "Teaching experience", pts: Math.min(p.teaching.length, 3) * 4, max: 12 });
  s.push({ label: "Competitive programming", pts: 8, max: 10 });
  s.push({ label: "Master's degree", pts: p.hasMasters ? 20 : tier === 3 ? 12 : tier === 2 ? 8 : 2, max: 20 });
  s.push({ label: "Public-university degree", pts: tier === 3 ? 7 : tier === 2 ? 5 : 3, max: 10 });
  const total = s.reduce((a, x) => a + x.pts, 0);
  const max = s.reduce((a, x) => a + x.max, 0);
  return { parts: s, pct: Math.round((total / max) * 100) };
}

const verdict = (pct) => (pct >= 75 ? ["Strong", "emerald"] : pct >= 60 ? ["Competitive", "amber"] : ["Stretch", "rose"]);

export default function Fit() {
  const { t } = useLang();
  const [checked, setChecked] = useLocal("cv-checklist", {});
  const tiers = useMemo(() => [1, 2, 3].map((tier) => ({ tier, ...scoreFor(tier, profile) })), []);
  const apply = universities.filter((u) => u.hasCSE && u.tier >= 2 && u.careerPortal).slice(0, 12);

  return (
    <div className="space-y-6">
      <PageHeader title={t("fit")} subtitle="How your profile lines up with each tier of university, what to highlight, and what to fix. A guide, not a prediction." />

      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <div className="text-lg font-bold">{profile.name}</div>
            <div className="text-sm text-slate-600">{profile.headline}</div>
            <div className="text-sm text-slate-600">{profile.degree.name}, {profile.degree.institution}: CGPA {profile.degree.cgpa}/{profile.degree.scale}, {profile.degree.rank}</div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {tiers.map(({ tier, pct, parts }) => {
          const [label, tone] = verdict(pct);
          return (
            <Card key={tier} title={`Tier ${tier} universities`} action={<Badge tone={tone}>{label}</Badge>}>
              <Kpi label="Fit score" value={`${pct}%`} tone={tone === "emerald" ? "emerald" : tone === "amber" ? "amber" : "rose"} />
              <ul className="mt-3 space-y-1 text-xs">
                {parts.map((x) => (
                  <li key={x.label} className="flex items-center gap-2">
                    <span className="w-40 shrink-0">{x.label}</span>
                    <div className="h-2 flex-1 rounded bg-slate-100"><div className="h-2 rounded bg-indigo-500" style={{ width: `${(x.pts / x.max) * 100}%` }} /></div>
                    <span className="w-10 text-right text-slate-500">{x.pts}/{x.max}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 text-xs text-slate-500">{tier === 1 ? "NSU, BRACU, IUB, EWU, UIU… usually want an M.Sc./PhD; apply anyway with the strongest portfolio." : tier === 2 ? "Good CGPA + papers carries weight; a Master's in progress lifts you." : "Strong fit now: CGPA and papers exceed typical requirements."}</div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Stress these in every application">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>CGPA {profile.degree.cgpa}/4.00, {profile.degree.rank}; {profile.degree.honour}</li>
            {profile.publications.map((p) => <li key={p.title}>{p.venue}: {p.title} ({p.role}, {p.highlight})</li>)}
            <li>{profile.competitive.icpc}</li>
            <li>{profile.competitive.mathOlympiad}</li>
            {profile.teaching.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </Card>
        <Card title="Gaps and how to close them">
          <ul className="space-y-3 text-sm">
            {profile.gaps.map((g) => (
              <li key={g.item}><b>{g.item}</b><div className="text-slate-600">{g.impact}</div><div className="text-emerald-700">→ {g.action}</div></li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={`CV checklist (${Object.values(checked).filter(Boolean).length}/${profile.cvChecklist.length})`}>
          <ul className="space-y-1 text-sm">
            {profile.cvChecklist.map((c) => (
              <li key={c}><label className="flex cursor-pointer gap-2"><input type="checkbox" checked={!!checked[c]} onChange={(e) => setChecked((s) => ({ ...s, [c]: e.target.checked }))} />{c}</label></li>
            ))}
          </ul>
        </Card>
        <Card title="Courses you can teach today">
          <div className="flex flex-wrap gap-2">{profile.canTeachNow.map((c) => <Badge key={c} tone="indigo">{c}</Badge>)}</div>
          <h3 className="mt-4 mb-2 text-sm font-semibold">Good first targets (tier 2–3 with a careers page)</h3>
          <ul className="space-y-1 text-sm">
            {apply.map((u) => <li key={u.id}><Badge tone={tierTone[u.tier]}>T{u.tier}</Badge> <ExtLink href={u.careerPortal}>{u.acronym} ↗</ExtLink></li>)}
          </ul>
        </Card>
      </div>
    </div>
  );
}
