/* Memory management & contiguous allocation deck data. T(bn, en). All numbers verified by script (fit.js). */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');

window.Q = {
  mmu:    { src: PR, a: 1, q: T('Run time-এ logical address-কে physical address-এ রূপান্তর করে কোন hardware?', 'Which hardware maps logical to physical addresses at run time?'),
            opts: [T('TLB', 'TLB'), T('MMU', 'MMU'), T('DMA controller', 'DMA controller'), T('Loader', 'Loader')],
            s: T('<b>MMU</b>। TLB শুধু paging-এর cache; loader load time-এ bind করে।', '<b>MMU</b>. The TLB is a cache inside paging hardware; the loader binds at load time.') },
  illegal:{ src: EX, a: 3, q: T('Base = 300040, limit = 120900। কোন address <b>illegal</b>?', 'Base = 300040, limit = 120900. Which address is <b>illegal</b>?'),
            opts: [T('300040', '300040'), T('350000', '350000'), T('420939', '420939'), T('420940', '420940')],
            h: T('base ≤ a &lt; base + limit', 'base ≤ a &lt; base + limit'), s: T('300040 + 120900 = 420940; upper bound strict → <b>420940</b> trap', '300040 + 120900 = 420940; the upper bound is strict → <b>420940</b> traps') },
  reloc:  { src: EX, a: 14346, q: T('Relocation register = 14000, logical address 346। Physical address কত?', 'Relocation register = 14000, logical address 346. Physical address?'),
            h: T('physical = relocation + logical', 'physical = relocation + logical'), s: T('14000 + 346 = <b>14346</b>', '14000 + 346 = <b>14346</b>') },
  t1199:  { src: EX, a: 6199, q: T('Relocation 5000, limit 1200। Logical 1199-এর physical address?', 'Relocation 5000, limit 1200. Physical address of logical 1199?'),
            h: T('আগে 1199 &lt; 1200 যাচাই', 'First check 1199 &lt; 1200'), s: T('1199 &lt; 1200 ✓ → 5000 + 1199 = <b>6199</b>', '1199 &lt; 1200 ✓ → 5000 + 1199 = <b>6199</b>') },
  bind:   { src: PR, a: 2, q: T('কোন binding-এ logical ও physical address <b>আলাদা</b>?', 'Under which binding do logical and physical addresses <b>differ</b>?'),
            opts: [T('Compile time', 'Compile time'), T('Load time', 'Load time'), T('Execution time', 'Execution time'), T('সবগুলোতে', 'All of them')],
            s: T('শুধু <b>execution-time</b> binding-এ MMU map করে, তাই আলাদা।', 'Only <b>execution-time</b> binding maps through the MMU, so they differ.') },
  swap:   { src: EX, a: 4000, q: T('100 MB process swap out, আরেকটি 100 MB swap in। Transfer rate 50 MB/s, latency বাদ। মোট সময় (ms)?', 'Swap out a 100 MB process and swap in another 100 MB. Rate 50 MB/s, no latency. Total time in ms?'),
            h: T('এক দিক = size ÷ rate; দুই দিক', 'One way = size ÷ rate; there are two transfers'), s: T('100/50 = 2 s = 2000 ms; × 2 = <b>4000 ms</b>', '100/50 = 2 s = 2000 ms; × 2 = <b>4000 ms</b>') },
  swapL:  { src: PR, a: 4016, q: T('একই swap, কিন্তু প্রতিটি transfer-এ 8 ms latency। মোট সময় (ms)?', 'Same swap, but each transfer also has 8 ms latency. Total in ms?'),
            s: T('(2000 + 8) × 2 = <b>4016 ms</b>', '(2000 + 8) × 2 = <b>4016 ms</b>') },
  ff426:  { src: EX, a: 3, q: T('Hole 100, 500, 200, 300, 600; process 212, 417, 112, 426। First fit (variable)-এ কে অপেক্ষা করে?', 'Holes 100, 500, 200, 300, 600; processes 212, 417, 112, 426. With first fit (variable), who waits?'),
            opts: [T('212', '212'), T('417', '417'), T('112', '112'), T('426', '426')],
            s: T('শেষে hole 100, 176, 200, 300, 183 → <b>426</b> কোথাও ধরে না', 'Holes end as 100, 176, 200, 300, 183 → <b>426</b> fits nowhere') },
  allfit: { src: EX, a: 2, q: T('একই ডেটায় কোন algorithm চারটিকেই জায়গা দেয়?', 'Same data: which algorithm places all four?'),
            opts: [T('First fit', 'First fit'), T('Next fit', 'Next fit'), T('Best fit', 'Best fit'), T('Worst fit', 'Worst fit')],
            s: T('<b>Best fit</b>: 212→300, 417→500, 112→200, 426→600', '<b>Best fit</b>: 212→300, 417→500, 112→200, 426→600') },
  free959:{ src: EX, a: 959, q: T('First fit-এর পর 426 অপেক্ষা করছে। তখন মোট free memory কত KB?', 'After first fit, 426 is waiting. Total free memory then, in KB?'),
            s: T('100 + 176 + 200 + 300 + 183 = <b>959</b>; বড়টি মাত্র 300 → external fragmentation', '100 + 176 + 200 + 300 + 183 = <b>959</b>; the largest is only 300 → external fragmentation') },
  fxBest: { src: EX, a: 433, q: T('একই ডেটা, <b>fixed</b> partition, best fit। মোট internal fragmentation (KB)?', 'Same data, <b>fixed</b> partitions, best fit. Total internal fragmentation (KB)?'),
            h: T('প্রতিটি partition − process', 'Sum of partition − process'), s: T('88 + 83 + 88 + 174 = <b>433</b>', '88 + 83 + 88 + 174 = <b>433</b>') },
  fxWorst:{ src: EX, a: 659, q: T('একই ডেটা, fixed partition, worst fit। Internal fragmentation (KB)?', 'Same data, fixed partitions, worst fit. Internal fragmentation (KB)?'),
            s: T('212→600 (388), 417→500 (83), 112→300 (188), 426 অপেক্ষা → <b>659</b>', '212→600 (388), 417→500 (83), 112→300 (188), 426 waits → <b>659</b>') },
  nextH4: { src: PR, a: 150, q: T('Hole 50, 150, 300, 350, 600; request 300, 25, 125, 50; next fit। শেষে চতুর্থ hole (মূল 350) কত KB?', 'Holes 50, 150, 300, 350, 600; requests 300, 25, 125, 50; next fit. Final size of the 4th hole (was 350), in KB?'),
            s: T('300→H3; 25→H4 (325); 125→H4 (200); 50→H4 → <b>150</b>', '300→H3; 25→H4 (325); 125→H4 (200); 50→H4 → <b>150</b>') },
  ex2fx:  { src: PR, a: 224, q: T('Hole 200, 400, 600, 500, 300, 250 কে <b>fixed</b> partition ধরো; request 357, 210, 468, 491; best fit। Internal fragmentation (KB)?', 'Treat 200, 400, 600, 500, 300, 250 as <b>fixed</b> partitions; requests 357, 210, 468, 491; best fit. Internal fragmentation (KB)?'),
            s: T('357→400 (43), 210→250 (40), 468→500 (32), 491→600 (109) → <b>224</b>', '357→400 (43), 210→250 (40), 468→500 (32), 491→600 (109) → <b>224</b>') },
  fragI:  { src: PR, a: 1, q: T('Internal fragmentation কোথায় হয়?', 'Internal fragmentation occurs in:'),
            opts: [T('Variable partition ও segmentation', 'Variable partitions and segmentation'), T('Fixed partition ও paging', 'Fixed partitions and paging'), T('শুধু segmentation', 'Only segmentation'), T('শুধু variable partition', 'Only variable partitioning')],
            s: T('নির্দিষ্ট আকারের একক (partition, page) → ভেতরে নষ্ট', 'Fixed-size units (partitions, pages) waste space inside') },
  fifty:  { src: PR, a: 1, q: T('50-percent rule অনুযায়ী কত অংশ memory অব্যবহারযোগ্য হতে পারে?', 'By the 50-percent rule, what fraction of memory may be unusable?'),
            opts: [T('1/2', '1/2'), T('1/3', '1/3'), T('1/4', '1/4'), T('2/3', '2/3')],
            s: T('0.5N ÷ (N + 0.5N) = <b>1/3</b>', '0.5N ÷ (N + 0.5N) = <b>1/3</b>') },
  compact:{ src: PR, a: 2, q: T('Compaction কখন সম্ভব?', 'Compaction is possible only if:'),
            opts: [T('Compile-time binding', 'Binding is at compile time'), T('Load-time static relocation', 'Relocation is static, at load time'), T('Execution-time dynamic relocation', 'Relocation is dynamic, at execution time'), T('Fixed partition থাকলে', 'The system uses fixed partitions')],
            s: T('চলমান process সরাতে শুধু base register বদলাতে হয় → <b>dynamic relocation</b>', 'Moving a running process only changes its base register → <b>dynamic relocation</b>') },
  move150:{ src: EX, a: 150, q: T('Memory 1000 KB: OS 0–100, P1 100–300, hole 300–400, P2 400–550, hole 550–700, P3 700–900, hole 900–1000। 250 KB process আনতে সবচেয়ে কম কত KB কপি করতে হয়?', 'Memory 1000 KB: OS 0–100, P1 100–300, hole 300–400, P2 400–550, hole 550–700, P3 700–900, hole 900–1000. Least KB to copy so a 250 KB process fits?'),
            h: T('শুধু P2 নিচে সরালে?', 'What if only P2 moves down?'), s: T('P2 → 300–450; hole 450–700 = 250 ✓ → <b>150 KB</b>', 'P2 → 300–450; hole 450–700 = 250 ✓ → <b>150 KB</b>') },
  paging: { src: PR, a: 0, q: T('Paging-এ কোন fragmentation থাকে?', 'Which fragmentation remains with paging?'),
            opts: [T('শুধু internal (শেষ page)', 'Internal only (last page)'), T('শুধু external', 'External only'), T('দুটোই', 'Both'), T('কোনোটাই না', 'Neither')],
            s: T('External দূর হয়; শেষ page-এ <b>internal</b> থাকে।', 'External disappears; the last page still has <b>internal</b> fragmentation.') }
};

window.L = [
  { ic: '⇥', t: T('Base ও limit', 'Base and limit'), term: 'Protection',
    learn: [T('Legal: base ≤ a &lt; base + limit; upper bound strict।', 'Legal: base ≤ a &lt; base + limit; the upper bound is strict.'),
            T('Register গুলো শুধু OS (privileged) load করে।', 'Only the OS (privileged instruction) loads these registers.')],
    f: 'base ≤ a < base + limit', ex: { q: T('Base 300040, limit 120900: শেষ legal address?', 'Base 300040, limit 120900: last legal address?'), steps: [T('300040 + 120900 = 420940', '300040 + 120900 = 420940'), T('− 1 = <b>420939</b>', '− 1 = <b>420939</b>')] },
    qs: ['illegal', 'mmu', 'bind'] },
  { ic: '+', t: T('MMU ও relocation', 'MMU and relocation'), term: 'Translation',
    learn: [T('আগে logical &lt; limit যাচাই, তারপর relocation যোগ।', 'First check logical &lt; limit, then add relocation.'),
            T('User program কখনো physical address দেখে না।', 'The user program never sees physical addresses.')],
    f: 'physical = relocation + logical', qs: ['reloc', 't1199'] },
  { ic: '⇄', t: T('Swapping', 'Swapping'), term: 'Swap time',
    learn: [T('এক দিক = size ÷ rate (+ latency)।', 'One way = size ÷ rate (+ latency).'), T('Out + in = দুইবার।', 'Out + in = twice.')],
    f: 'T = 2 × (size / rate + latency)', qs: ['swap', 'swapL'] },
  { ic: '▤', t: T('Fit algorithms', 'Fit algorithms'), term: 'First / next / best / worst',
    learn: [T('First: প্রথম যেটায় ধরে; Next: আগের জায়গা থেকে; Best: সবচেয়ে ছোট উপযুক্ত; Worst: সবচেয়ে বড়।', 'First: first that fits; Next: continue from last; Best: smallest adequate; Worst: largest.'),
            T('Variable: hole ছোট হয়; Fixed: partition পুরো ব্যবহৃত, বাকিটা internal fragmentation।', 'Variable: the hole shrinks; Fixed: the partition is used up, the rest is internal fragmentation.')],
    f: 'waste = partition − process', ex: { q: T('Best fit, 212 KB, hole 100/500/200/300/600', 'Best fit, 212 KB, holes 100/500/200/300/600'), steps: [T('যেগুলোয় ধরে: 500, 300, 600', 'Holes that fit: 500, 300, 600'), T('সবচেয়ে ছোট → <b>300</b> (88 বাকি)', 'Smallest → <b>300</b> (88 left)')] },
    qs: ['ff426', 'allfit', 'free959', 'nextH4', 'fxBest', 'fxWorst', 'ex2fx'] },
  { ic: '▦', t: T('Fragmentation ও compaction', 'Fragmentation and compaction'), term: '1/3 rule',
    learn: [T('Internal: allocation-এর ভেতরে নষ্ট; External: মোট আছে, একটানা নেই।', 'Internal: waste inside an allocation; External: enough in total, not contiguous.'),
            T('Compaction শুধু dynamic relocation-এ সম্ভব।', 'Compaction needs dynamic relocation.')],
    f: '0.5N / 1.5N = 1/3', qs: ['fragI', 'fifty', 'compact', 'move150', 'paging'] }
];

window.SETS = {
  legal: { opts: [['y', T('Legal', 'Legal')], ['n', T('Trap', 'Trap')]],
    items: [
      [T('Base 300040, limit 120900: a = 300040', 'Base 300040, limit 120900: a = 300040'), 'y', T('a = base চলবে', 'a = base is allowed')],
      [T('একই: a = 420939', 'Same: a = 420939'), 'y', T('base + limit − 1', 'base + limit − 1')],
      [T('একই: a = 420940', 'Same: a = 420940'), 'n', T('= base + limit; strict', '= base + limit; strict bound')],
      [T('একই: a = 300039', 'Same: a = 300039'), 'n', T('base-এর নিচে', 'below base')],
      [T('Relocation 5000, limit 1200: logical 1200', 'Relocation 5000, limit 1200: logical 1200'), 'n', T('logical &lt; 1200 হতে হবে', 'logical must be &lt; 1200')]
    ] },
  fit: { opts: [['f', T('First', 'First')], ['b', T('Best', 'Best')], ['w', T('Worst', 'Worst')]],
    items: [
      [T('Hole 100/500/200/300/600-এ 212 যায় 300-এ', 'Holes 100/500/200/300/600: 212 goes to 300'), 'b', T('সবচেয়ে ছোট উপযুক্ত', 'smallest that fits')],
      [T('একই hole-এ 212 যায় 500-এ', 'Same holes: 212 goes to 500'), 'f', T('প্রথম উপযুক্ত', 'first that fits')],
      [T('একই hole-এ 212 যায় 600-এ', 'Same holes: 212 goes to 600'), 'w', T('সবচেয়ে বড়', 'largest')],
      [T('পুরো list খুঁজতে হয় এবং ক্ষুদ্র অব্যবহার্য hole রেখে যায়', 'Searches the whole list and leaves tiny useless holes'), 'b', T('Best fit', 'Best fit')],
      [T('সাধারণত সবচেয়ে দ্রুত', 'Usually the fastest'), 'f', T('প্রথম মিলেই থামে', 'stops at the first match')]
    ] },
  frag: { opts: [['i', T('Internal', 'Internal')], ['e', T('External', 'External')]],
    items: [
      [T('212 KB process 300 KB fixed partition-এ; 88 KB নষ্ট', '212 KB in a 300 KB fixed partition; 88 KB wasted'), 'i', T('partition-এর ভেতরে', 'inside the partition')],
      [T('959 KB free, তবু 426 KB জায়গা পায় না', '959 KB free, yet 426 KB cannot be placed'), 'e', T('একটানা নয়', 'not contiguous')],
      [T('Process-এর শেষ page আধা খালি', "The last page of a process is half empty"), 'i', T('paging → internal', 'paging → internal')],
      [T('Segmentation-এ segment-এর মাঝে ছোট ছোট ফাঁক', 'Small gaps between segments in segmentation'), 'e', T('variable size → external', 'variable size → external')],
      [T('18462 B চাইল, 18464 B দেওয়া হলো', 'Asked 18462 B, given 18464 B'), 'i', T('2 B rounding waste', '2 B rounding waste')]
    ] }
};

/* Same allocator logic as the tested script fit.js (tie → lower address; next fit resumes at the last allocated hole). */
const FIT_DATA = {
  ex1: { t: T('উদাহরণ ১', 'Example 1'), holes: [100, 500, 200, 300, 600], reqs: [212, 417, 112, 426] },
  ex2: { t: T('উদাহরণ ২', 'Example 2'), holes: [200, 400, 600, 500, 300, 250], reqs: [357, 210, 468, 491] },
  ex3: { t: T('উদাহরণ ৩', 'Example 3'), holes: [50, 150, 300, 350, 600], reqs: [300, 25, 125, 50] }
};
const fitPick = (h, used, r, strat, fixed, ptr) => {
  const ok = i => !(fixed && used[i]) && h[i] >= r;
  let pick = -1;
  if (strat === 'first') { for (let i = 0; i < h.length; i++) if (ok(i)) { pick = i; break; } }
  else if (strat === 'next') { for (let k = 0; k < h.length; k++) { const i = (ptr + k) % h.length; if (ok(i)) { pick = i; break; } } }
  else if (strat === 'best') { for (let i = 0; i < h.length; i++) if (ok(i) && (pick < 0 || h[i] < h[pick])) pick = i; }
  else { for (let i = 0; i < h.length; i++) if (ok(i) && (pick < 0 || h[i] > h[pick])) pick = i; }
  return pick;
};

window.WIDGETS = M => {
  const box = M.$('#fitsim'); if (!box) return;
  const NAMES = { first: 'First fit', next: 'Next fit', best: 'Best fit', worst: 'Worst fit' };
  let ds = 'ex1', fixed = false, strat = 'first', st;
  const reset = () => {
    const D = FIT_DATA[ds];
    st = { h: [...D.holes], used: D.holes.map(() => false), seg: D.holes.map(() => []), ptr: 0, k: 0, res: [], last: -1, log: '' };
    draw();
  };
  const step = () => {
    const D = FIT_DATA[ds]; if (st.k >= D.reqs.length) return false;
    const r = D.reqs[st.k], name = 'P' + (st.k + 1);
    const pick = fitPick(st.h, st.used, r, strat, fixed, st.ptr);
    if (pick < 0) {
      st.res.push('no'); st.last = -1;
      st.log = T(`${name} (${r}) কোনো hole-এ ধরে না → <span class="pill-no">অপেক্ষা</span>`, `${name} (${r}) fits no hole → <span class="pill-no">waits</span>`);
    } else {
      const before = st.h[pick];
      st.seg[pick].push([name, r]); st.ptr = pick; st.last = pick; st.res.push('ok');
      if (fixed) { st.used[pick] = true; st.log = T(`${name} (${r}) → H${pick + 1} (${before}); ভেতরে নষ্ট <b>${before - r}</b>`, `${name} (${r}) → H${pick + 1} (${before}); wasted inside <b>${before - r}</b>`); }
      else { st.h[pick] -= r; st.log = T(`${name} (${r}) → H${pick + 1}: ${before} → <b>${st.h[pick]}</b>`, `${name} (${r}) → H${pick + 1}: ${before} → <b>${st.h[pick]}</b>`); }
    }
    st.k++; return true;
  };
  const draw = () => {
    const D = FIT_DATA[ds], done = st.k >= D.reqs.length;
    const holes = D.holes.map((orig, i) => {
      const segs = st.seg[i].map(([p, r]) => `<span class="pr" style="flex:${r}">${p}</span>`).join('');
      let rest;
      if (fixed) rest = st.used[i] ? `<span class="wz" style="flex:${st.h[i] - st.seg[i][0][1]}">${st.h[i] - st.seg[i][0][1] || ''}</span>` : `<span class="fr" style="flex:${orig}">${orig}</span>`;
      else rest = st.h[i] ? `<span class="fr" style="flex:${st.h[i]}">${st.h[i]}</span>` : '';
      const ptr = strat === 'next' && st.k > 0 && i === st.ptr ? '<span class="ptr">▼</span>' : '';
      return `<div class="hole ${i === st.last ? 'pick' : ''}" style="flex:${orig}">${ptr}<div class="hn"><span>H${i + 1}</span><span>${orig}</span></div><div class="bar">${segs}${rest}</div></div>`;
    }).join('');
    const queue = D.reqs.map((r, i) => `<span class="${i < st.k ? st.res[i] : (i === st.k ? 'cur' : '')}">P${i + 1} · ${r}</span>`).join('');
    const placed = st.res.filter(x => x === 'ok').length;
    const freeHoles = fixed ? D.holes.filter((_, i) => !st.used[i]) : st.h;
    const free = freeHoles.reduce((a, b) => a + b, 0), big = Math.max(0, ...freeHoles);
    const waste = fixed ? D.holes.reduce((a, h, i) => a + (st.used[i] ? h - st.seg[i][0][1] : 0), 0) : null;
    box.innerHTML = `
      <div class="ctl">
        <div class="grp">${Object.keys(FIT_DATA).map(k => `<button class="sm ${k === ds ? 'on' : ''}" data-ds="${k}">${FIT_DATA[k].t}</button>`).join('')}</div>
        <div class="grp"><button class="sm ${!fixed ? 'on' : ''}" data-fx="0">Variable</button><button class="sm ${fixed ? 'on' : ''}" data-fx="1">Fixed</button></div>
        <div class="grp">${Object.keys(NAMES).map(k => `<button class="sm ${k === strat ? 'on' : ''}" data-s="${k}">${NAMES[k]}</button>`).join('')}</div>
      </div>
      <div class="mem">${holes}</div>
      <div class="q">${queue}</div>
      <div class="ctl">
        <button class="btn b-sun sm" data-act="step" ${done ? 'disabled' : ''}>${T('পরের process ▶', 'Next process ▶')}</button>
        <button class="btn b-ghost sm" data-act="all" ${done ? 'disabled' : ''}>${T('সব চালাও', 'Run all')}</button>
        <button class="btn b-ghost sm" data-act="reset">${T('আবার শুরু', 'Reset')}</button>
      </div>
      <div class="card log">${st.log || T('একটি algorithm বেছে "পরের process" চাপো।', 'Pick an algorithm and press "Next process".')}</div>
      <div class="stats">
        <span class="pill-w">${T('বসানো', 'Placed')}: <b>${placed}/${st.k}</b></span>
        <span class="pill-w">${T('মোট free', 'Total free')}: <b>${free}</b> KB</span>
        <span class="pill-w">${T('বড় hole', 'Largest hole')}: <b>${big}</b> KB</span>
        ${fixed ? `<span class="pill-no">Internal frag: <b>${waste}</b> KB</span>` : ''}
        ${done ? (placed === D.reqs.length ? '<span class="pill-ok">' + T('সবাই জায়গা পেয়েছে ✓', 'All placed ✓') + '</span>' : '<span class="pill-no">' + T('কেউ অপেক্ষায়', 'Someone waits') + '</span>') : ''}
      </div>`;
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ds) { ds = b.dataset.ds; return reset(); }
    if (b.dataset.fx) { fixed = b.dataset.fx === '1'; return reset(); }
    if (b.dataset.s) { strat = b.dataset.s; return reset(); }
    const a = b.dataset.act;
    if (a === 'reset') return reset();
    if (a === 'step') { step(); draw(); if (st.res[st.res.length - 1] === 'no') M.shake(box.querySelector('.log')); }
    if (a === 'all') { while (step()); draw(); }
    if (st.k >= FIT_DATA[ds].reqs.length && st.res.every(x => x === 'ok')) M.confetti(40);
  });
  reset();
};
