"use client";

import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import universities from "@/data/universities.json";
import masters from "@/data/masters.json";
import { taka } from "@/lib/dates";

const TIER_COLOR = { 1: "#e11d48", 2: "#ff6a00", 3: "#1f5aa3" };

export default function MapView({ tiers, showApprox, showMasters, onlyCSE }) {
  const list = universities.filter(
    (u) => u.lat && u.lng && tiers.includes(u.tier) && (showApprox || !u.locationApprox) && (!onlyCSE || u.hasCSE)
  );
  return (
    <MapContainer center={[23.7, 90.4]} zoom={7} scrollWheelZoom className="h-[560px] w-full rounded-2xl">
      <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {list.map((u) => (
        <CircleMarker
          key={u.id}
          center={[u.lat, u.lng]}
          radius={7}
          pathOptions={{ color: "#fff", weight: 1.5, fillColor: TIER_COLOR[u.tier], fillOpacity: u.locationApprox ? 0.45 : 0.9 }}
        >
          <Popup>
            <div className="text-sm">
              <b>{u.acronym}</b> · Tier {u.tier}
              <div>{u.name}</div>
              <div>{u.city}{u.locationApprox ? " (approximate)" : ""}</div>
              <div>{u.salary?.reported ? `${taka(u.salary.reported)} reported` : `${taka(u.salary?.estimatedRange?.[0])}–${taka(u.salary?.estimatedRange?.[1])} est.`}</div>
              {u.careerPortal && <a href={u.careerPortal} target="_blank" rel="noreferrer">Career page ↗</a>}
            </div>
          </Popup>
        </CircleMarker>
      ))}
      {showMasters &&
        masters.universities.map((m) => (
          <CircleMarker key={m.id} center={[m.lat, m.lng]} radius={11} pathOptions={{ color: "#ff6a00", weight: 3, fillColor: "#ff9a52", fillOpacity: 0.95 }}>
            <Popup>
              <div className="text-sm">
                <b>{m.acronym}</b> (M.Sc. target)
                <div>{m.name}</div>
                <div>Next: {m.nextExpected[0]?.semester}, {m.nextExpected[0]?.window.replace("/", " → ")}</div>
                <a href={m.portal} target="_blank" rel="noreferrer">Admission portal ↗</a>
              </div>
            </Popup>
          </CircleMarker>
        ))}
    </MapContainer>
  );
}
