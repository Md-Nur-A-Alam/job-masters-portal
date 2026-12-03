"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useLang } from "./LangProvider";
import { Card, PageHeader } from "./ui";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="flex h-[560px] items-center justify-center rounded-2xl bg-slate-100 text-slate-500">Loading map…</div>,
});

export default function MapPage() {
  const { t } = useLang();
  const [tiers, setTiers] = useState([1, 2, 3]);
  const [showApprox, setShowApprox] = useState(true);
  const [showMasters, setShowMasters] = useState(true);
  const [onlyCSE, setOnlyCSE] = useState(true);
  const toggle = (n) => setTiers((a) => (a.includes(n) ? a.filter((x) => x !== n) : [...a, n]));
  const colors = { 1: "bg-red-600", 2: "bg-amber-500", 3: "bg-sky-500" };

  return (
    <div>
      <PageHeader
        title={t("map")}
        subtitle="Where every university is, so you can plan commuting or relocation. Faded dots are approximate (city centre); big purple dots are the four M.Sc. universities."
      />
      <Card className="mb-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {[1, 2, 3].map((n) => (
            <label key={n} className="flex items-center gap-1">
              <input type="checkbox" checked={tiers.includes(n)} onChange={() => toggle(n)} />
              <span className={`inline-block h-3 w-3 rounded-full ${colors[n]}`} /> Tier {n}
            </label>
          ))}
          <label className="flex items-center gap-1"><input type="checkbox" checked={onlyCSE} onChange={(e) => setOnlyCSE(e.target.checked)} />{t("onlyCSE")}</label>
          <label className="flex items-center gap-1"><input type="checkbox" checked={showApprox} onChange={(e) => setShowApprox(e.target.checked)} />Show approximate</label>
          <label className="flex items-center gap-1"><input type="checkbox" checked={showMasters} onChange={(e) => setShowMasters(e.target.checked)} />M.Sc. universities</label>
        </div>
      </Card>
      <MapView tiers={tiers} showApprox={showApprox} showMasters={showMasters} onlyCSE={onlyCSE} />
    </div>
  );
}
