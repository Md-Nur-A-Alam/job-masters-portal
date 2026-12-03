"use client";

import { useEffect, useMemo, useState } from "react";
import universities from "@/data/universities.json";
import { useLang } from "./LangProvider";
import { Badge, Card, ExtLink, PageHeader, tierTone } from "./ui";
import { taka } from "@/lib/dates";
import { useLocal } from "@/lib/useLocal";

const mid = (u) => u.salary?.reported ?? (u.salary?.estimatedRange ? Math.round((u.salary.estimatedRange[0] + u.salary.estimatedRange[1]) / 2) : 0);

export default function Universities() {
  const { t } = useLang();
  const [q, setQ] = useState("");
  // Prefill from ?q= (used by the Ctrl+K search).
  useEffect(() => { const v = new URLSearchParams(location.search).get("q"); if (v) setQ(v); }, []);
  const [tier, setTier] = useState("all");
  const [division, setDivision] = useState("all");
  const [onlyCSE, setOnlyCSE] = useState(true);
  const [onlyPortal, setOnlyPortal] = useState(false);
  const [minSalary, setMinSalary] = useState(0);
  const [sort, setSort] = useState("tier");
  const [open, setOpen] = useState(null);
  const [watch, setWatch] = useLocal("watchlist", []);

  const divisions = useMemo(() => [...new Set(universities.map((u) => u.division).filter(Boolean))].sort(), []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const out = universities.filter((u) => {
      if (onlyCSE && !u.hasCSE) return false;
      if (onlyPortal && !u.careerPortal) return false;
      if (tier !== "all" && u.tier !== Number(tier)) return false;
      if (division !== "all" && u.division !== division) return false;
      if (minSalary && mid(u) < minSalary) return false;
      if (s && !`${u.name} ${u.acronym} ${u.city}`.toLowerCase().includes(s)) return false;
      return true;
    });
    const by = {
      tier: (a, b) => a.tier - b.tier || mid(b) - mid(a),
      salary: (a, b) => mid(b) - mid(a),
      name: (a, b) => a.name.localeCompare(b.name),
      established: (a, b) => (a.established || 9999) - (b.established || 9999),
    }[sort];
    return out.sort(by);
  }, [q, tier, division, onlyCSE, onlyPortal, minSalary, sort]);

  const toggleWatch = (id) => setWatch((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
  const input = "h-10 rounded-xl border border-slate-200 bg-surface/70 px-3 text-sm shadow-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-200";

  return (
    <div>
      <PageHeader
        title={t("universities")}
        subtitle="Every private university with a CSE department: where it posts lecturer circulars, when it usually hires, what it pays and where it is. Star the ones you want on your watchlist (saved in this browser)."
      />

      <Card className="mb-4">
        <div className="flex flex-wrap items-end gap-3">
          <input className={`${input} w-56`} placeholder={`${t("search")}…`} value={q} onChange={(e) => setQ(e.target.value)} />
          <label className="text-xs text-slate-600">{t("tier")}
            <select className={`${input} ml-1`} value={tier} onChange={(e) => setTier(e.target.value)}>
              <option value="all">{t("all")}</option><option value="1">1</option><option value="2">2</option><option value="3">3</option>
            </select>
          </label>
          <label className="text-xs text-slate-600">{t("division")}
            <select className={`${input} ml-1`} value={division} onChange={(e) => setDivision(e.target.value)}>
              <option value="all">{t("all")}</option>
              {divisions.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <label className="text-xs text-slate-600">{t("minSalary")}
            <select className={`${input} ml-1`} value={minSalary} onChange={(e) => setMinSalary(Number(e.target.value))}>
              {[0, 30000, 40000, 50000, 60000, 80000].map((v) => <option key={v} value={v}>{v ? `≥ ${v / 1000}k` : t("all")}</option>)}
            </select>
          </label>
          <label className="text-xs text-slate-600">{t("sortBy")}
            <select className={`${input} ml-1`} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="tier">Tier</option><option value="salary">Salary</option><option value="name">Name</option><option value="established">Oldest</option>
            </select>
          </label>
          <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={onlyCSE} onChange={(e) => setOnlyCSE(e.target.checked)} />{t("onlyCSE")}</label>
          <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={onlyPortal} onChange={(e) => setOnlyPortal(e.target.checked)} />{t("onlyPortal")}</label>
          <span className="ml-auto text-sm text-slate-500">{list.length} {t("results")} · ★ {watch.length}</span>
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((u) => {
          const isOpen = open === u.id;
          const starred = watch.includes(u.id);
          return (
            <div key={u.id} className="glass glossy lift rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold leading-tight">{u.acronym}</div>
                  <div className="text-xs text-slate-500">{u.name}</div>
                </div>
                <button onClick={() => toggleWatch(u.id)} title="Watchlist" className={`text-xl ${starred ? "text-amber-500" : "text-slate-300 hover:text-amber-400"}`}>★</button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge tone={tierTone[u.tier]}>Tier {u.tier}</Badge>
                <Badge>{u.city}{u.division && u.division !== u.city ? `, ${u.division}` : ""}</Badge>
                {u.hasCSE ? <Badge tone="emerald">CSE</Badge> : <Badge tone="rose">No CSE</Badge>}
                {!u.careerPortal && <Badge tone="amber">No portal found</Badge>}
              </div>
              <div className="mt-3 text-sm">
                <span className="font-medium">{u.salary?.reported ? taka(u.salary.reported) : `${taka(u.salary?.estimatedRange?.[0])}–${taka(u.salary?.estimatedRange?.[1])}`}</span>
                <span className="ml-1 text-xs text-slate-500">/month · {u.salary?.reported ? t("reported") : t("estimated")}</span>
              </div>
              <div className="mt-2 text-sm">
                {u.careerPortal ? <ExtLink href={u.careerPortal}>{t("portal")} ↗</ExtLink> : <ExtLink href={u.website}>Website ↗</ExtLink>}
              </div>
              <button onClick={() => setOpen(isOpen ? null : u.id)} className="mt-2 text-xs text-indigo-700 hover:underline">{isOpen ? "Hide details" : "Details"}</button>
              {isOpen && (
                <div className="mt-2 space-y-2 border-t pt-2 text-xs text-slate-700">
                  <div><b>{t("channels")}:</b> {u.circularChannels?.join(" · ")}</div>
                  <div><b>{t("windows")}:</b> {u.likelyWindows?.join(" · ")}</div>
                  {u.salary?.note && <div><b>{t("salary")}:</b> {u.salary.note}{u.salary.reportedUpdated ? ` (updated ${u.salary.reportedUpdated})` : ""}</div>}
                  {u.salary?.source && <div className="text-slate-500">Source: {u.salary.source}</div>}
                  {u.notes && <div className="rounded bg-amber-50 p-2">{u.notes}</div>}
                  {u.locationApprox && <div className="text-slate-500">{t("approx")}</div>}
                  <div>Established {u.established} · <ExtLink href={u.website}>{u.website}</ExtLink></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
