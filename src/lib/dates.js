"use client";

import { useEffect, useState } from "react";

const DAY = 24 * 60 * 60 * 1000;

// Today's date, known only in the browser (null during the server render).
export function useToday() {
  const [today, setToday] = useState(null);
  useEffect(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    setToday(d);
  }, []);
  return today;
}

export function toDate(s) {
  if (!s) return null;
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function daysBetween(from, to) {
  if (!from || !to) return null;
  return Math.round((to - from) / DAY);
}

// "2027-04-10/2027-05-10" -> { start, end }
export function parseWindow(w) {
  const [a, b] = (w || "").split("/");
  return { start: toDate(a), end: toDate(b || a) };
}

export function fmt(d, lang = "en") {
  if (!d) return "—";
  const date = typeof d === "string" ? toDate(d) : d;
  return date.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function taka(n) {
  if (n == null) return "—";
  return "৳" + Number(n).toLocaleString("en-IN");
}

// Month names in likelyWindows text like "Oct–Dec (for Spring intake)" -> month indexes 0..11
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
export function windowMonths(text) {
  const m = (text || "").toLowerCase().match(/^([a-z]{3})[a-z]*\s*[–-]\s*([a-z]{3})/);
  if (!m) {
    const single = (text || "").toLowerCase().match(/^([a-z]{3})/);
    const i = single ? MONTHS.indexOf(single[1]) : -1;
    return i >= 0 ? [i] : [];
  }
  const a = MONTHS.indexOf(m[1]);
  const b = MONTHS.indexOf(m[2]);
  if (a < 0 || b < 0) return [];
  const out = [];
  for (let i = a; ; i = (i + 1) % 12) {
    out.push(i);
    if (i === b) break;
  }
  return out;
}

export const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
