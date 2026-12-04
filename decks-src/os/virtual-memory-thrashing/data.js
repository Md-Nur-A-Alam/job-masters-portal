/* Virtual memory & thrashing deck data. T(bn, en). All numbers verified by script (vm.js, eat.js in the scratchpad). */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');

window.Q = {
  pfault: { src: PR, a: 1, q: T('Page fault কখন হয়?', 'A page fault occurs when:'),
            opts: [T('TLB-তে থাকা page reference করলে', 'A page in the TLB is referenced'), T('Page table-এ invalid চিহ্নিত page reference করলে', 'A process references a page marked invalid in its page table'), T('দুটি process একটি page share করলে', 'Two processes share a page'), T('Page table পূর্ণ হলে', 'The page table is full')],
            s: T('Bit = <b>i</b> হলে trap; OS দেখে page disk-এ নাকি illegal।', 'Bit = <b>i</b> traps to the OS, which decides: on disk (load it) or illegal (terminate).') },
  eat1000:{ src: EX, a: 8199.8, q: T('t<sub>m</sub> = 200 ns, t<sub>pf</sub> = 8 ms, p = 0.001। EAT কত ns?', 't<sub>m</sub> = 200 ns, t<sub>pf</sub> = 8 ms, p = 0.001. EAT in ns?'),
            h: T('8 ms = 8,000,000 ns', '8 ms = 8,000,000 ns'), s: T('0.999 × 200 + 0.001 × 8,000,000 = 199.8 + 8,000 = <b>8199.8 ns</b> (≈ 41× ধীর)', '0.999 × 200 + 0.001 × 8,000,000 = 199.8 + 8,000 = <b>8199.8 ns</b> (≈ 41× slower)') },
  eat1e4: { src: EX, a: 999.98, q: T('একই disk, কিন্তু p = 0.0001 (10,000-এ 1)। EAT কত ns?', 'Same system, but p = 0.0001 (1 in 10,000). EAT in ns?'),
            s: T('200 + 7,999,800 × 0.0001 = 200 + 799.98 = <b>999.98 ns</b> ≈ 1 µs (≈ 5×)', '200 + 7,999,800 × 0.0001 = 200 + 799.98 = <b>999.98 ns</b> ≈ 1 µs (≈ 5×)') },
  maxpInv:{ src: EX, a: 399990, q: T('t<sub>m</sub> = 200 ns, t<sub>pf</sub> = 8 ms; সর্বোচ্চ 10% ধীর। কমপক্ষে কতটি access-এ একটি fault হতে পারে (1 in N, N = ?)', 't<sub>m</sub> = 200 ns, t<sub>pf</sub> = 8 ms; at most 10% slowdown. At most 1 fault per N accesses: N = ?'),
            h: T('200 + 7,999,800p ≤ 220', '200 + 7,999,800p ≤ 220'), s: T('p ≤ 20 / 7,999,800 → N = 7,999,800 / 20 = <b>399990</b> (p ≈ 2.5 × 10⁻⁶)', 'p ≤ 20 / 7,999,800 → N = 7,999,800 / 20 = <b>399990</b> (p ≈ 2.5 × 10⁻⁶)') },
  dirtyAvg:{ src: EX, a: 16.4, q: T('Clean victim-এ fault 8 ms, dirty victim-এ 20 ms; 70% victim dirty। গড় fault service time (ms)?', 'Fault service is 8 ms with a clean victim, 20 ms with a dirty one; 70% are dirty. Average service time in ms?'),
            s: T('0.3 × 8 + 0.7 × 20 = 2.4 + 14 = <b>16.4 ms</b>; এরপর EAT', '0.3 × 8 + 0.7 × 20 = 2.4 + 14 = <b>16.4 ms</b>; then the EAT') },
  tlb:    { src: EX, a: 230, q: T('TLB 20 ns, memory 100 ns, hit 90%; miss-এ fault সম্ভাবনা 0.0001, fault = 10 ms। EAT (নিকটতম ns)?', 'TLB 20 ns, memory 100 ns, hit ratio 90%; on a miss the fault probability is 0.0001, a fault costs 10 ms. EAT to the nearest ns?'),
            h: T('Hit 120, miss-present 220', 'Hit 120, miss with page present 220'), s: T('0.9(120) + 0.1[0.9999(220) + 0.0001(10⁷)] = 108 + 121.9978 = 229.9978 ≈ <b>230 ns</b>', '0.9(120) + 0.1[0.9999(220) + 0.0001(10⁷)] = 108 + 121.9978 = 229.9978 ≈ <b>230 ns</b>') },
  cowMc:  { src: PR, a: 1, q: T('fork()-এর পর কেউ না লেখা পর্যন্ত parent ও child page share করে কোন কৌশলে?', 'Which technique lets parent and child share pages after fork() until one of them writes?'),
            opts: [T('Demand segmentation', 'Demand segmentation'), T('Copy-on-write', 'Copy-on-write'), T('Prepaging', 'Prepaging'), T('Page buffering', 'Page buffering')],
            s: T('COW: shared page read-only; প্রথম write-এ trap, শুধু সেই page কপি।', 'COW: shared pages are read-only; the first write traps and only that page is copied.') },
  eq93:   { src: PR, a: 18, q: T('93টি frame, 5টি process, equal allocation। প্রত্যেকে কত frame?', '93 frames, 5 processes, equal allocation. Frames each?'),
            s: T('⌊93/5⌋ = <b>18</b>; বাকি 3টি free-frame buffer pool-এ', '⌊93/5⌋ = <b>18</b>; the 3 left over form a free-frame buffer pool') },
  prop57: { src: EX, a: 57, q: T('62টি frame, process 10 ও 127 page, proportional allocation (floor)। বড় process কত frame পায়?', '62 frames, processes of 10 and 127 pages, proportional allocation (floor). Frames for the larger process?'),
            s: T('127/137 × 62 = 57.47 → <b>57</b> (ছোটটি 4.53 → 4)', '127/137 × 62 = 57.47 → <b>57</b> (the small one: 4.53 → 4)') },
  prop120:{ src: EX, a: 72, q: T('120টি frame, process 30, 90, 180 page, proportional। 180-page process কত frame পায়?', '120 frames, processes of 30, 90 and 180 pages, proportional. Frames for the 180-page process?'),
            s: T('S = 300; 180/300 × 120 = <b>72</b> (বাকিরা 12, 36)', 'S = 300; 180/300 × 120 = <b>72</b> (others 12 and 36)') },
  glob:   { src: PR, a: 2, q: T('Global replacement-এ:', 'With global page replacement:'),
            opts: [T('Process শুধু নিজের page বদলাতে পারে', 'A process can only replace its own pages'), T('Process-এর frame সংখ্যা স্থির থাকে', 'A process keeps a fixed number of frames'), T('Process অন্য process-এর frame নিতে পারে', 'A process may take a frame from another process'), T('Thrashing অসম্ভব', 'Thrashing is impossible')],
            s: T('Victim সব frame থেকে; throughput বেশি, তবে thrashing আটকায় না।', 'The victim comes from all frames; higher throughput, but it does not prevent thrashing.') },
  thrashDef:{ src: PR, a: 0, q: T('Thrashing-এর সবচেয়ে ভালো বর্ণনা:', 'Thrashing is best described as:'),
            opts: [T('Process execute-এর চেয়ে paging-এ বেশি সময় দেয়', 'A process spends more time paging than executing'), T('Thread-এর মধ্যে অতিরিক্ত context switch', 'Excessive context switching between threads'), T('Page-fault handler-দের deadlock', 'A deadlock among page-fault handlers'), T('Swap space-এর fragmentation', 'Fragmentation of the swap space')],
            s: T('CPU utilisation কমে, paging disk ব্যস্ত।', 'CPU utilisation falls while the paging disk is saturated.') },
  dm:     { src: PR, a: 2, q: T('Working-set model-এ thrashing হবে যখন (D = ΣWSS, m = frame):', 'In the working-set model, thrashing is expected when (D = ΣWSS, m = frames):'),
            opts: [T('D &lt; m', 'D &lt; m'), T('D = 0', 'D = 0'), T('D &gt; m', 'D &gt; m'), T('D = process সংখ্যা', 'D = number of processes')],
            s: T('<b>D &gt; m</b> → একটি process suspend করো।', '<b>D &gt; m</b> → suspend a process.') },
  wss10:  { src: EX, a: 4, q: T('Reference 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1 (t = 1…20), Δ = 5। t = 10-এ WSS?', 'References 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1 (t = 1…20), Δ = 5. WSS at t = 10?'),
            h: T('t = 6…10-এর reference', 'References at t = 6…10'), s: T('3 0 4 2 3 → {0, 2, 3, 4} → <b>4</b>', '3 0 4 2 3 → {0, 2, 3, 4} → <b>4</b>') },
  dsum:   { src: PR, a: 85, q: T('চারটি process-এর WSS 12, 25, 30, 18। মোট demand D?', 'Four processes have WSS 12, 25, 30 and 18. Total demand D?'),
            s: T('12 + 25 + 30 + 18 = <b>85</b>; m = 80 হলে D &gt; m → suspend', '12 + 25 + 30 + 18 = <b>85</b>; with m = 80, D &gt; m → suspend one') },
  localPrev:{ src: PR, a: 1, q: T('"Local replacement thrashing প্রতিরোধ করে": এটি', '"Local replacement prevents thrashing" is:'),
            opts: [T('সত্য', 'True'), T('মিথ্যা: শুধু সীমাবদ্ধ রাখে', 'False: it only contains it'), T('শুধু PFF থাকলে সত্য', 'True only with PFF'), T('শুধু NUMA-তে সত্য', 'True only on NUMA')],
            s: T('Thrashing process অন্যের frame নিতে পারে না, কিন্তু নিজে thrash করে এবং disk queue সবাইকে ধীর করে।', 'The thrashing process cannot steal frames, but it still thrashes and its disk queue slows everyone.') },
  pffLow: { src: PR, a: 1, q: T('PFF-এ fault rate <b>lower bound-এর নিচে</b> নামলে OS:', 'In PFF, if a process\'s fault rate falls <b>below the lower bound</b>, the OS:'),
            opts: [T('আরেকটি frame দেয়', 'Gives it another frame'), T('একটি frame কেড়ে নেয়', 'Takes a frame away'), T('Process suspend করে', 'Suspends it'), T('Δ বাড়ায়', 'Increases Δ')],
            s: T('প্রয়োজনের বেশি frame → একটি নিয়ে নাও।', 'It has more frames than it needs → take one away.') },
  col:    { src: EX, a: 16384, q: T('int data[128][128], এক row = এক page, 128-এর কম frame, LRU। Column-by-column loop-এ কয়টি page fault?', 'int data[128][128], one row = one page, fewer than 128 frames, LRU. Page faults for the column-by-column loop?'),
            s: T('প্রতিটি assignment ভিন্ন row → 128 × 128 = <b>16384</b>; row-by-row হলে 128', 'Every assignment touches a different row → 128 × 128 = <b>16384</b>; row by row gives 128') }
};

window.L = [
  { ic: 'v', t: T('Demand paging ও EAT', 'Demand paging and EAT'), term: 'EAT',
    learn: [T('Page আনা হয় শুধু reference হলে; bit = i হলে page fault (trap)।', 'A page is loaded only when referenced; bit = i causes a page fault (trap).'),
            T('EAT = (1 − p) t<sub>m</sub> + p t<sub>pf</sub>; আগে ms → ns।', 'EAT = (1 − p) t<sub>m</sub> + p t<sub>pf</sub>; convert ms → ns first.')],
    f: 'EAT = (1 − p)·t_m + p·t_pf',
    ex: { q: T('200 ns, 8 ms, p = 0.001', '200 ns, 8 ms, p = 0.001'), steps: [T('8 ms = 8,000,000 ns', '8 ms = 8,000,000 ns'), T('0.999 × 200 = 199.8', '0.999 × 200 = 199.8'), T('0.001 × 8,000,000 = 8,000', '0.001 × 8,000,000 = 8,000'), T('EAT = <b>8199.8 ns</b> ≈ 41×', 'EAT = <b>8199.8 ns</b> ≈ 41×')] },
    qs: ['pfault', 'eat1000', 'eat1e4', 'maxpInv'] },
  { ic: '%', t: T('Dirty page ও TLB', 'Dirty pages and TLB'), term: 'Variants',
    learn: [T('Dirty: আগে service time গড় করো, তারপর EAT।', 'Dirty: average the service time first, then the EAT.'),
            T('TLB: hit = t + m, miss = t + 2m; convention লিখে নাও।', 'TLB: hit = t + m, miss = t + 2m; write the convention first.')],
    f: 't_pf = (1 − d)·clean + d·dirty', qs: ['dirtyAvg', 'tlb'] },
  { ic: '⎘', t: T('COW ও frame allocation', 'COW and frame allocation'), term: 'Allocation',
    learn: [T('COW: write হলে তবেই সেই page কপি।', 'COW: a page is copied only when written.'),
            T('Equal ⌊m/n⌋; proportional s<sub>i</sub> × m / S (floor, rounding লিখো)।', 'Equal ⌊m/n⌋; proportional s<sub>i</sub> × m / S (floor; state the rounding).'),
            T('Global: অন্যের frame নেওয়া যায়; local: শুধু নিজের।', 'Global may take others\' frames; local only its own.')],
    f: 'a_i = s_i × m / S',
    ex: { q: T('m = 62, size 10 ও 127', 'm = 62, sizes 10 and 127'), steps: [T('S = 137', 'S = 137'), T('10/137 × 62 = 4.53 → 4', '10/137 × 62 = 4.53 → 4'), T('127/137 × 62 = 57.47 → 57; একটি frame free', '127/137 × 62 = 57.47 → 57; one frame stays free')] },
    qs: ['cowMc', 'eq93', 'prop57', 'prop120', 'glob'] },
  { ic: 'Δ', t: T('Thrashing ও working set', 'Thrashing and working set'), term: 'Working set',
    learn: [T('Thrashing: execute-এর চেয়ে paging বেশি।', 'Thrashing: more time paging than executing.'),
            T('WS(t, Δ) = শেষ Δ reference-এর আলাদা page; D = ΣWSS &gt; m → suspend।', 'WS(t, Δ) = distinct pages in the last Δ references; D = ΣWSS &gt; m → suspend.')],
    f: 'D = Σ WSS_i  vs  m', qs: ['thrashDef', 'dm', 'wss10', 'dsum'] },
  { ic: '↕', t: T('PFF ও locality', 'PFF and locality'), term: 'PFF',
    learn: [T('Upper bound-এর ওপরে → frame দাও; lower-এর নিচে → নাও।', 'Above the upper bound → give a frame; below the lower → take one.'),
            T('Row-major array row ধরে ঘুরলে fault কম।', 'Traverse a row-major array row by row for few faults.')],
    f: 'lower ≤ fault rate ≤ upper', qs: ['localPrev', 'pffLow', 'col'] }
];

window.SETS = {
  bit: { opts: [['v', T('v (memory-তে)', 'v (in memory)')], ['d', T('i: disk-এ', 'i: on disk')], ['x', T('i: illegal', 'i: illegal')]],
    items: [
      [T('Page 0 → frame 4', 'Page 0 → frame 4'), 'v', T('frame নম্বর আছে', 'it has a frame number')],
      [T('Page 3: process-এর অংশ, এখনো load হয়নি', 'Page 3: part of the process, not loaded yet'), 'd', T('বৈধ কিন্তু disk-এ', 'legal but on disk')],
      [T('Page 6: process-এর address space-এর বাইরে', 'Page 6: outside the process\'s address space'), 'x', T('illegal', 'illegal')],
      [T('Access করলে OS disk থেকে page আনে', 'On access the OS reads the page from disk'), 'd', T('সাধারণ page fault', 'an ordinary page fault')],
      [T('Access করলে process terminate (segmentation fault)', 'On access the process is terminated (segmentation fault)'), 'x', T('illegal reference', 'illegal reference')]
    ] },
  pff: { opts: [['g', T('Frame দাও', 'Give a frame')], ['t', T('Frame নাও', 'Take a frame')], ['s', T('Suspend', 'Suspend a process')]],
    items: [
      [T('Fault rate upper bound-এর ওপরে, free frame আছে', 'Fault rate above the upper bound, free frames exist'), 'g', T('বেশি frame দরকার', 'needs more frames')],
      [T('Fault rate lower bound-এর নিচে', 'Fault rate below the lower bound'), 't', T('প্রয়োজনের বেশি frame', 'more frames than needed')],
      [T('Fault rate upper bound-এর ওপরে, কোনো free frame নেই', 'Fault rate above the upper bound, no free frame'), 's', T('অন্য process-এর frame মুক্ত করো', 'free another process\'s frames')],
      [T('Working-set model: D = 85, m = 80', 'Working-set model: D = 85, m = 80'), 's', T('D &gt; m', 'D &gt; m')],
      [T('নতুন locality-তে ঢোকার পর fault rate হঠাৎ বেশি, free frame আছে', 'Fault rate spikes after entering a new locality, free frames exist'), 'g', T('নতুন locality load হতে দাও', 'let the new locality load')]
    ] }
};

/* EAT calculator + proportional allocator. Logic identical to eat.js / vm.js (tested in node). */
const EAT_PRESETS = {
  tb1:  { t: T('বই: p = 1/1000', 'Textbook: p = 1/1000'), tm: 200, clean: 8, dirty: 8, d: 0, p: '0.001', x: 10 },
  tb2:  { t: 'p = 1/10,000', tm: 200, clean: 8, dirty: 8, d: 0, p: '0.0001', x: 10 },
  tb3:  { t: 'p = 1/1,000,000', tm: 200, clean: 8, dirty: 8, d: 0, p: '0.000001', x: 10 },
  dirty:{ t: T('Dirty 70%', 'Dirty 70%'), tm: 100, clean: 8, dirty: 20, d: 70, p: '0.000006', x: 100 },
  bp1:  { t: T('বোর্ড প্রশ্ন ১', 'Board problem 1'), tm: 100, clean: 10, dirty: 10, d: 0, p: '0.0002', x: 20 }
};
const ALLOC_PRESETS = {
  a62:  { t: '62 · 10, 127', m: 62, s: '10, 127' },
  a64:  { t: '64 · 10, 40, 150', m: 64, s: '10, 40, 150' },
  a120: { t: '120 · 30, 90, 180', m: 120, s: '30, 90, 180' },
  a93:  { t: T('93 · 5 process', '93 · 5 processes'), m: 93, s: '20, 20, 20, 20, 20' }
};
const eatCalc = (tm, clean, dirty, d, p, x) => {
  const tpf = Math.round(((1 - d / 100) * clean + (d / 100) * dirty) * 1e6);   /* ns */
  const eat = (1 - p) * tm + p * tpf;
  const oneIn = (tpf - tm) / ((x / 100) * tm);
  return { tpf, eat, slow: eat / tm, pmax: 1 / oneIn, oneIn };
};
const allocCalc = (m, s, lr) => {
  const S = s.reduce((a, b) => a + b, 0);
  const ex = s.map(v => v * m / S), fl = ex.map(Math.floor);
  let left = m - fl.reduce((a, b) => a + b, 0);
  const fin = [...fl];
  if (lr) ex.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, left).forEach(([, i]) => fin[i]++);
  return { S, ex, fl, fin, left: m - fin.reduce((a, b) => a + b, 0), eq: Math.floor(m / s.length), eqLeft: m % s.length };
};
const fmt = (v, d = 4) => { const r = +v.toFixed(d); return r.toLocaleString('en-US', { maximumFractionDigits: d }); };
const sci = v => { if (v === 0) return '0'; const e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e); return `${m.toFixed(2)} × 10<sup>${String(e).replace('-', '−')}</sup>`; };
const parseP = v => { v = String(v).replace(/\s/g, ''); const m = v.match(/^1\/(\d+(?:\.\d+)?)$/); const n = m ? 1 / +m[1] : +v; return isFinite(n) && n >= 0 && n <= 1 ? n : NaN; };

window.WIDGETS = M => {
  const T = M.T;
  /* ---------- EAT calculator ---------- */
  const eb = M.$('#eatsim');
  if (eb) {
    let pk = 'tb1', st = { ...EAT_PRESETS.tb1 };
    const draw = () => {
      eb.innerHTML = `
        <div class="ctl"><div class="grp">${Object.keys(EAT_PRESETS).map(k => `<button class="sm ${k === pk ? 'on' : ''}" data-pk="${k}">${EAT_PRESETS[k].t}</button>`).join('')}</div></div>
        <div class="ins">
          <label>t<sub>m</sub> (ns)<input data-f="tm" inputmode="decimal" value="${st.tm}"></label>
          <label>${T('Fault, clean victim (ms)', 'Fault, clean victim (ms)')}<input data-f="clean" inputmode="decimal" value="${st.clean}"></label>
          <label>${T('Fault, dirty victim (ms)', 'Fault, dirty victim (ms)')}<input data-f="dirty" inputmode="decimal" value="${st.dirty}"></label>
          <label>${T('Dirty victim (%)', 'Dirty victims (%)')}<input data-f="d" inputmode="decimal" value="${st.d}"></label>
          <label>${T('Page-fault rate p (0.001 বা 1/1000)', 'Page-fault rate p (0.001 or 1/1000)')}<input data-f="p" value="${st.p}"></label>
          <label>${T('সর্বোচ্চ ধীরগতি (%)', 'Allowed slowdown (%)')}<input data-f="x" inputmode="decimal" value="${st.x}"></label>
        </div>
        <input type="range" min="-7" max="-1" step="0.05" data-f="slider" aria-label="log10 p">
        <div class="out" id="eatout"></div>
        <div class="bar" id="eatbar"></div>
        <div class="card log" id="eatlog"></div>`;
      update(true);
    };
    const update = moveSlider => {
      const v = k => +String(eb.querySelector(`[data-f="${k}"]`).value).replace(/,/g, '');
      const p = parseP(eb.querySelector('[data-f="p"]').value);
      const tm = v('tm'), clean = v('clean'), dirty = v('dirty'), d = v('d'), x = v('x');
      const out = eb.querySelector('#eatout'), bar = eb.querySelector('#eatbar'), log = eb.querySelector('#eatlog');
      if ([tm, clean, dirty, d, x].some(n => !isFinite(n) || n < 0) || isNaN(p) || tm <= 0 || d > 100 || x <= 0) {
        out.innerHTML = ''; bar.innerHTML = ''; log.innerHTML = T('সব ঘরে বৈধ সংখ্যা দাও (p 0 থেকে 1)।', 'Enter valid numbers (p between 0 and 1).'); M.shake(log); return;
      }
      const r = eatCalc(tm, clean, dirty, d, p, x);
      if (moveSlider && p > 0) eb.querySelector('[data-f="slider"]').value = Math.log10(p);
      const mPart = (1 - p) * tm, fPart = p * r.tpf;
      out.innerHTML = `
        <div class="card"><small>EAT</small><b>${fmt(r.eat)}</b> ns</div>
        <div class="card"><small>${T('ধীরগতি', 'Slowdown')}</small><b>${fmt(r.slow, 2)}×</b></div>
        <div class="card"><small>t<sub>pf</sub> (${T('গড়', 'avg')})</small><b>${fmt(r.tpf / 1e6, 3)}</b> ms</div>
        <div class="card"><small>${T(`সর্বোচ্চ p (≤ ${x}%)`, `Max p (≤ ${x}%)`)}</small><b style="font-size:19px">${sci(r.pmax)}</b><br><small>1 in ${fmt(r.oneIn, 0)}</small></div>`;
      const tot = mPart + fPart, pm = Math.max(6, 100 * mPart / tot);
      bar.innerHTML = `<span class="m" style="width:${pm}%">(1 − p)·t<sub>m</sub> = ${fmt(mPart)}</span><span class="f" style="flex:1">p·t<sub>pf</sub> = ${fmt(fPart)}</span>`;
      log.innerHTML = `EAT = (1 − ${fmt(p, 9)}) × ${tm} + ${fmt(p, 9)} × ${fmt(r.tpf, 0)} = <b>${fmt(r.eat)} ns</b> · ${r.slow <= 1 + x / 100
        ? `<span class="pill-ok">${T(`লক্ষ্যের মধ্যে (≤ ${x}%)`, `within the ${x}% target`)}</span>`
        : `<span class="pill-no">${T(`লক্ষ্যের বাইরে: p &lt; ${sci(r.pmax)} দরকার`, `over the target: need p &lt; ${sci(r.pmax)}`)}</span>`}`;
    };
    eb.addEventListener('click', e => {
      const b = e.target.closest('button[data-pk]'); if (!b) return;
      pk = b.dataset.pk; st = { ...EAT_PRESETS[pk] }; draw();
      if (pk === 'tb1') M.toast(T('41× ধীর!', '41× slower!'));
    });
    eb.addEventListener('input', e => {
      const f = e.target.dataset.f; if (!f) return;
      if (f === 'slider') { const p = Math.pow(10, +e.target.value); eb.querySelector('[data-f="p"]').value = p < 1e-4 ? p.toExponential(2) : +p.toPrecision(3); update(false); }
      else update(true);
    });
    draw();
  }

  /* ---------- Frame allocator ---------- */
  const ab = M.$('#allocsim');
  if (ab) {
    let pk = 'a62', lr = false, cur = { ...ALLOC_PRESETS.a62 };
    const draw = () => {
      ab.innerHTML = `
        <div class="ctl">
          <div class="grp">${Object.keys(ALLOC_PRESETS).map(k => `<button class="sm ${k === pk ? 'on' : ''}" data-pk="${k}">${ALLOC_PRESETS[k].t}</button>`).join('')}</div>
          <div class="grp"><button class="sm ${!lr ? 'on' : ''}" data-lr="0">${T('Floor, বাকি pool-এ', 'Floor, rest to pool')}</button><button class="sm ${lr ? 'on' : ''}" data-lr="1">${T('বড় ভগ্নাংশকে বাকি', 'Largest remainder')}</button></div>
        </div>
        <div class="ins" style="grid-template-columns:1fr 3fr">
          <label>${T('Free frame m', 'Free frames m')}<input data-f="m" inputmode="numeric" value="${cur.m}"></label>
          <label>${T('Process size (page, কমা দিয়ে)', 'Process sizes (pages, comma separated)')}<input data-f="s" value="${cur.s}"></label>
        </div>
        <div id="allocout" class="procs"></div>
        <div class="card log" id="alloclog"></div>`;
      update();
    };
    const update = () => {
      const m = +ab.querySelector('[data-f="m"]').value, s = ab.querySelector('[data-f="s"]').value.split(/[,\s]+/).filter(Boolean).map(Number);
      const out = ab.querySelector('#allocout'), log = ab.querySelector('#alloclog');
      if (!Number.isInteger(m) || m < 1 || !s.length || s.length > 6 || s.some(v => !Number.isInteger(v) || v < 1)) {
        out.innerHTML = ''; log.innerHTML = T('m এবং ১–৬টি ধনাত্মক পূর্ণসংখ্যা size দাও।', 'Give m and 1–6 positive whole-number sizes.'); M.shake(log); return;
      }
      const r = allocCalc(m, s, lr), mx = Math.max(...r.fin, r.eq, 1);
      out.innerHTML = `<div class="hd"><span>${T('Process', 'Process')}</span><span>${T('Proportional', 'Proportional')}</span><span>${T('Equal', 'Equal')} ⌊m/n⌋</span></div>` +
        s.map((v, i) => `<div class="pr"><span class="nm">P${i + 1} · ${v}</span>
          <div class="bx"><i style="width:${100 * r.fin[i] / mx}%"></i><span>${fmt(r.ex[i], 2)} → <b>${r.fin[i]}</b></span></div>
          <div class="bx eq"><i style="width:${100 * r.eq / mx}%"></i><span><b>${r.eq}</b></span></div></div>`).join('');
      log.innerHTML = `S = ${s.join(' + ')} = <b>${r.S}</b> · a<sub>i</sub> = s<sub>i</sub> × ${m} / ${r.S} · ${T('মোট', 'total')} ${r.fin.reduce((a, b) => a + b, 0)}/${m}` +
        ` · <span class="pill-w">${T('Proportional-এ free', 'Free (proportional)')}: ${r.left}</span> <span class="pill-w">${T('Equal-এ free', 'Free (equal)')}: ${r.eqLeft}</span>`;
    };
    ab.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.pk) { pk = b.dataset.pk; cur = { ...ALLOC_PRESETS[pk] }; draw(); }
      if (b.dataset.lr) { lr = b.dataset.lr === '1'; cur = { m: ab.querySelector('[data-f="m"]').value, s: ab.querySelector('[data-f="s"]').value }; draw(); }
    });
    ab.addEventListener('input', e => { if (e.target.dataset.f) update(); });
    draw();
  }
};
