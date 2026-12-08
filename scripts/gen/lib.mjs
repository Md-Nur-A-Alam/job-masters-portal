// Shared helpers for the question generators. Every answer is computed by code, never typed by hand.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Gen {
  constructor(seed) { this.r = rng(seed); this.seen = new Set(); this.rows = []; }
  int(a, b) { return a + Math.floor(this.r() * (b - a + 1)); }
  pick(arr) { return arr[Math.floor(this.r() * arr.length)]; }
  shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  sample(arr, n) { return this.shuffle(arr).slice(0, n); }
  // Build 4 options: the correct one plus unique distractors from `wrongs` (array) or `fill()`.
  options(correct, wrongs, fill, min = 3) {
    const c = String(correct);
    const set = [];
    for (const w of wrongs) { const s = String(w); if (s !== c && !set.includes(s)) set.push(s); }
    let guard = 0;
    while (set.length < 3 && fill && guard++ < 50) { const s = String(fill()); if (s !== c && !set.includes(s)) set.push(s); }
    if (set.length < min) return null;
    const opts = this.shuffle([c, ...set.slice(0, 3)]);
    return { options: opts, answer: opts.indexOf(c) };
  }
  // Add a row if valid and not a duplicate question. Returns true when added.
  add(q, correct, wrongs, fill, explain, level = 1, min = 3) {
    const o = this.options(correct, wrongs, fill, min);
    if (!o) return false;
    const key = q.trim().toLowerCase();
    if (this.seen.has(key)) return false;
    this.seen.add(key);
    this.rows.push([q, o.options, o.answer, explain, level]);
    return true;
  }
  // Run a family until `n` rows were added (bounded tries).
  family(n, fn) { n = Math.round(n * (+process.env.GEN_SCALE || 3)); let added = 0, tries = 0; while (added < n && tries++ < n * 40) if (fn()) added++; return added; }
}

export const bin = (n, w = 0) => n.toString(2).padStart(w, "0");
export const hex = (n) => n.toString(16).toUpperCase();
export const oct = (n) => n.toString(8);
export function perturb(g, s, alphabet) {
  const i = g.int(0, s.length - 1);
  const choices = [...alphabet].filter((c) => c !== s[i]);
  return s.slice(0, i) + g.pick(choices) + s.slice(i + 1);
}
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const fmt = (x) => (Number.isInteger(x) ? String(x) : String(+x.toFixed(2)));
export const pow2 = (n) => 2 ** n;
export const size = (bytes) => {
  const u = ["bytes", "KB", "MB", "GB", "TB"]; let i = 0, v = bytes;
  while (v >= 1024 && v % 1024 === 0 && i < 4) { v /= 1024; i++; }
  return `${v} ${u[i]}`;
};
