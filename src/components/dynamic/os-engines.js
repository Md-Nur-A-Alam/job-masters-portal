// Pure simulation helpers for the Operating System notes: CPU scheduling, page replacement, Banker's algorithm.

// ---- CPU scheduling -------------------------------------------------------
// procs: [{ name, at, bt, pr }]. opts: { quantum, book, higherIsBetter }.
// book = true orders jobs as if every process arrived at time 0 (how the book's examples are built),
// while waiting time is still measured against the real arrival time.
export function schedule(procs, algo, opts = {}) {
  const n = procs.length;
  const arr = procs.map((p) => (opts.book ? 0 : p.at));
  const rem = procs.map((p) => p.bt);
  const first = Array(n).fill(null);
  const ct = Array(n).fill(0);
  const slices = [];
  let t = 0, done = 0;
  const idx = [...Array(n).keys()];
  const push = (i, s, e) => {
    if (e <= s) return;
    const last = slices[slices.length - 1];
    if (last && last.i === i && last.end === s) last.end = e;
    else slices.push({ i, start: s, end: e });
    if (i >= 0 && first[i] == null) first[i] = s;
  };
  const nextArrival = () => Math.min(...idx.filter((i) => rem[i] > 0).map((i) => arr[i]));
  const byArrival = (a, b) => arr[a] - arr[b] || a - b;
  let guard = 0;

  if (algo === "RR") {
    const q = Math.max(1, Math.floor(opts.quantum || 1));
    const queue = [];
    const queued = new Set();
    const admit = () => idx.filter((i) => rem[i] > 0 && arr[i] <= t && !queued.has(i)).sort(byArrival).forEach((i) => { queue.push(i); queued.add(i); });
    admit();
    while (done < n && guard++ < 5000) {
      if (!queue.length) { const nx = nextArrival(); push(-1, t, nx); t = nx; admit(); continue; }
      const i = queue.shift();
      queued.delete(i);
      const run = Math.min(q, rem[i]);
      push(i, t, t + run);
      t += run; rem[i] -= run;
      if (rem[i] > 0) queued.add(i);
      admit();
      if (rem[i] > 0) queue.push(i); else { ct[i] = t; done++; }
    }
  } else {
    const hi = opts.higherIsBetter !== false;
    const pick = (r) => r.sort((a, b) => {
      if (algo === "SJF") return rem[a] - rem[b] || byArrival(a, b);
      if (algo === "SRT") return rem[a] - rem[b] || byArrival(a, b);
      if (algo === "PRIORITY") return (hi ? procs[b].pr - procs[a].pr : procs[a].pr - procs[b].pr) || byArrival(a, b);
      return byArrival(a, b);
    })[0];
    while (done < n && guard++ < 20000) {
      const r = idx.filter((i) => rem[i] > 0 && arr[i] <= t);
      if (!r.length) { const nx = nextArrival(); push(-1, t, nx); t = nx; continue; }
      const i = pick(r);
      const run = algo === "SRT" ? 1 : rem[i];
      push(i, t, t + run);
      t += run; rem[i] -= run;
      if (rem[i] === 0) { ct[i] = t; done++; }
    }
  }
  const rows = procs.map((p, i) => {
    const clip = (v) => (opts.book ? Math.max(0, v) : v);
    const tat = ct[i] - p.at;
    return { ...p, ct: ct[i], tat, wt: clip(tat - p.bt), rt: clip((first[i] ?? 0) - p.at) };
  });
  const avg = (k) => rows.reduce((a, r) => a + r[k], 0) / (rows.length || 1);
  return { slices, rows, avgWt: avg("wt"), avgTat: avg("tat"), avgRt: avg("rt") };
}

// ---- Page replacement -----------------------------------------------------
export function pageSim(algo, nFrames, refs) {
  const frames = Array(nFrames).fill(null);
  const loadT = Array(nFrames).fill(-1);
  const useT = Array(nFrames).fill(-1);
  const cols = [];
  let faults = 0;
  refs.forEach((p, t) => {
    let at = frames.indexOf(p);
    const hit = at >= 0;
    let replaced = null;
    if (hit) useT[at] = t;
    else {
      faults++;
      at = frames.indexOf(null);
      if (at < 0) {
        const score = (s) => {
          if (algo === "FIFO") return -loadT[s];
          if (algo === "LRU") return -useT[s];
          const nx = refs.indexOf(frames[s], t + 1);
          return nx < 0 ? Infinity : nx;
        };
        at = 0;
        for (let s = 1; s < nFrames; s++) if (score(s) > score(at)) at = s;
        replaced = frames[at];
      }
      frames[at] = p; loadT[at] = t; useT[at] = t;
    }
    cols.push({ p, frames: [...frames], hit, replaced, slot: at });
  });
  return { cols, faults, hits: refs.length - faults, replacements: cols.filter((c) => c.replaced != null).length };
}

// ---- Banker's algorithm ---------------------------------------------------
export function needOf(alloc, max) {
  return alloc.map((row, i) => row.map((a, j) => (max[i]?.[j] ?? 0) - a));
}

export function safety(avail, alloc, max) {
  const n = alloc.length;
  const need = needOf(alloc, max);
  let work = [...avail];
  const fin = Array(n).fill(false);
  const trace = [];
  const seq = [];
  let i = 0, fails = 0, guard = 0;
  while (seq.length < n && fails < n - seq.length && guard++ < 1000) {
    if (!fin[i]) {
      const ok = need[i].every((x, j) => x <= work[j]);
      const before = [...work];
      if (ok) {
        work = work.map((w, j) => w + alloc[i][j]);
        fin[i] = true; seq.push(i); fails = 0;
        trace.push({ i, ok, need: need[i], before, after: [...work] });
      } else { fails++; trace.push({ i, ok, need: need[i], before }); }
    }
    i = (i + 1) % n;
  }
  return { need, trace, seq, safe: seq.length === n, work };
}

export function resourceRequest(avail, alloc, max, pid, req) {
  const need = needOf(alloc, max);
  if (req.some((x, j) => x > need[pid][j])) return { ok: false, why: "The process asked for more than its declared maximum (Request > Need)." };
  if (req.some((x, j) => x > avail[j])) return { ok: false, why: "Not enough resources available right now (Request > Available), so the process must wait." };
  const a2 = avail.map((x, j) => x - req[j]);
  const al2 = alloc.map((r, i) => (i === pid ? r.map((x, j) => x + req[j]) : r));
  const res = safety(a2, al2, max);
  return res.safe
    ? { ok: true, why: `Safe. The system stays in a safe state, safe sequence < ${res.seq.map((s) => "P" + s).join(", ")} >. The request can be granted.`, res }
    : { ok: false, why: "Granting it would leave the system in an unsafe state, so the process must wait.", res };
}
