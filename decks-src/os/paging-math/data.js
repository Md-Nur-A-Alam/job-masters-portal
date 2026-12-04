/* Paging math deck data. T(bn, en). All numbers verified by script (scratchpad/pf/verify_*.js). */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');

window.Q = {
  bits20: { src: PR, a: 1, q: T('32-bit logical address, page size 4 KB। Page number-এ কত bit?', '32-bit logical address, 4 KB pages. How many bits for the page number?'),
            opts: [T('12', '12'), T('20', '20'), T('22', '22'), T('32', '32')],
            h: T('Offset = log₂(page size)', 'Offset = log₂(page size)'), s: T('Offset 12 bit → 32 − 12 = <b>20</b>। 12 হলো offset।', 'Offset 12 bits → 32 − 12 = <b>20</b>. 12 is the offset.') },
  tbl4mb: { src: EX, a: 2, q: T('32-bit, 4 KB page, PTE 4 B। Single-level page table-এর size?', '32-bit, 4 KB pages, 4 B PTEs. Size of a single-level page table?'),
            opts: [T('1 MB', '1 MB'), T('4 KB', '4 KB'), T('4 MB', '4 MB'), T('16 MB', '16 MB')],
            s: T('2²⁰ entry × 4 B = 2²² B = <b>4 MB</b>', '2²⁰ entries × 4 B = 2²² B = <b>4 MB</b>') },
  fragq:  { src: PR, a: 1, q: T('Paging-এ কোন fragmentation হয়?', 'Paging suffers from…'),
            opts: [T('শুধু external', 'external only'), T('শুধু internal', 'internal only'), T('দুটোই', 'both'), T('কোনোটাই না', 'neither')],
            s: T('যেকোনো frame-এ যেকোনো page বসে → external নেই; শেষ page আংশিক খালি → <b>internal</b>', 'Any frame holds any page → no external; the last page is partly empty → <b>internal</b>') },
  waste:  { src: EX, a: 962, q: T('72,766 byte-এর process, page 2,048 byte। শেষ page-এ কত byte নষ্ট?', 'A 72,766-byte process with 2,048-byte pages. Bytes wasted in the last page?'),
            h: T('35 টি পূর্ণ page = 71,680 byte', '35 full pages = 71,680 bytes'), s: T('বাকি 1,086 → 2,048 − 1,086 = <b>962</b>', 'Remainder 1,086 → 2,048 − 1,086 = <b>962</b>') },
  pteMB:  { src: EX, a: 4, q: T('32-bit VA, 2 KB page, 24-bit PA, PTE = frame bit + 3 control bit (পূর্ণ byte)। Page table কত MB?', '32-bit VA, 2 KB pages, 24-bit PA, PTE = frame bits + 3 control bits (whole bytes). Page-table size in MB?'),
            h: T('Frame bit = 24 − 11', 'Frame bits = 24 − 11'), s: T('13 + 3 = 16 bit = 2 B; 2²¹ × 2 B = <b>4</b> MB', '13 + 3 = 16 bits = 2 B; 2²¹ × 2 B = <b>4</b> MB') },
  hexsplit:{ src: EX, a: 1, q: T('4 KB page, 32-bit address 0x12345678-এর page number ও offset?', '4 KB pages, 32-bit address 0x12345678: page number and offset?'),
            opts: [T('0x1234, 0x5678', '0x1234, 0x5678'), T('0x12345, 0x678', '0x12345, 0x678'), T('0x123, 0x45678', '0x123, 0x45678'), T('0x12, 0x345678', '0x12, 0x345678')],
            s: T('12-bit offset = শেষের <b>3 hex digit</b>', '12-bit offset = the last <b>3 hex digits</b>') },
  x5000:  { src: EX, a: 7048, q: T('Page 2 KB; table 0→6, 1→4, 2→3, 3→7। LA 5000-এর physical address?', 'Page size 2 KB; table 0→6, 1→4, 2→3, 3→7. Physical address of LA 5000?'),
            h: T('p = ⌊5000/2048⌋', 'p = ⌊5000/2048⌋'), s: T('p = 2, d = 904, f = 3 → 3 × 2048 + 904 = <b>7048</b>', 'p = 2, d = 904, f = 3 → 3 × 2048 + 904 = <b>7048</b>') },
  x7000:  { src: EX, a: 15192, q: T('একই table-এ LA 7000-এর physical address?', 'Same table: physical address of LA 7000?'),
            s: T('p = 3, d = 856, f = 7 → 14336 + 856 = <b>15192</b>', 'p = 3, d = 856, f = 7 → 14336 + 856 = <b>15192</b>') },
  seg430: { src: EX, a: 649, q: T('Segment 0: base 219, limit 600। ⟨0, 430⟩-এর physical address?', 'Segment 0: base 219, limit 600. Physical address of ⟨0, 430⟩?'),
            s: T('430 &lt; 600 ✓ → 219 + 430 = <b>649</b>', '430 &lt; 600 ✓ → 219 + 430 = <b>649</b>') },
  seg3:   { src: EX, a: 1727, q: T('Segment 3: base 1327, limit 580। ⟨3, 400⟩-এর physical address?', 'Segment 3: base 1327, limit 580. Physical address of ⟨3, 400⟩?'),
            s: T('400 &lt; 580 ✓ → <b>1727</b>', '400 &lt; 580 ✓ → <b>1727</b>') },
  inverted:{ src: PR, a: 2, q: T('Inverted page table-এ প্রতিটি entry কীসের জন্য?', 'An inverted page table has one entry per…'),
            opts: [T('প্রতিটি process-এর page', 'page of each process'), T('process', 'process'), T('physical frame', 'physical frame'), T('segment', 'segment')],
            s: T('Frame দিয়ে index, রাখে ⟨pid, page⟩; পুরো system-এ একটি table', 'Indexed by frame, stores ⟨pid, page⟩; one table for the whole system') },
  levels46:{ src: EX, a: 3, q: T('46-bit VA, 8 KB page, PTE 4 B, প্রতিটি table এক page-এ। কয়টি level?', '46-bit VA, 8 KB pages, 4 B PTEs, each table fits one page. How many levels?'),
            h: T('এক page-এ 2048 PTE = 11 bit', 'One page holds 2048 PTEs = 11 bits'), s: T('Page bit 33; ⌈33/11⌉ = <b>3</b>', '33 page bits; ⌈33/11⌉ = <b>3</b>') },
  two16:  { src: EX, a: 16, q: T('32-bit, 10/10/12 two-level। Process: নিচে 8 MB code/data, উপরে 4 MB stack। Page table মোট কত KB?', '32-bit, 10/10/12 two-level. Process: 8 MB code/data at the bottom, 4 MB stack at the top. Page tables total in KB?'),
            h: T('প্রতিটি inner table 4 MB map করে', 'Each inner table maps 4 MB'), s: T('2 + 1 inner + 1 outer = 4 page × 4 KB = <b>16</b> KB', '2 + 1 inner + 1 outer = 4 pages × 4 KB = <b>16</b> KB') },
  eat140: { src: EX, a: 140, q: T('TLB 20 ns, memory 100 ns, hit ratio 80%। EAT কত ns?', 'TLB 20 ns, memory 100 ns, hit ratio 80%. EAT in ns?'),
            h: T('Miss = t + 2m', 'Miss = t + 2m'), s: T('0.8 × 120 + 0.2 × 220 = <b>140</b>', '0.8 × 120 + 0.2 × 220 = <b>140</b>') },
  eat122: { src: EX, a: 122, q: T('একই মানে hit ratio 98% হলে EAT কত ns?', 'Same values, hit ratio 98%. EAT in ns?'),
            s: T('0.98 × 120 + 0.02 × 220 = <b>122</b>', '0.98 × 120 + 0.02 × 220 = <b>122</b>') },
  eat124: { src: EX, a: 124, q: T('98% hit, t = 20, m = 100, two-level table। EAT কত ns?', '98% hit, t = 20, m = 100, two-level table. EAT in ns?'),
            h: T('k-level miss = t + (k+1)m', 'k-level miss = t + (k+1)m'), s: T('0.98 × 120 + 0.02 × 320 = <b>124</b>', '0.98 × 120 + 0.02 × 320 = <b>124</b>') },
  alpha90:{ src: EX, a: 2, q: T('t = 20 ns, m = 100 ns (sequential)। EAT = 130 ns হতে hit ratio কত?', 't = 20 ns, m = 100 ns (sequential). Hit ratio for EAT = 130 ns?'),
            opts: [T('0.80', '0.80'), T('0.85', '0.85'), T('0.90', '0.90'), T('0.95', '0.95')],
            s: T('220 − 100α = 130 → α = <b>0.90</b>', '220 − 100α = 130 → α = <b>0.90</b>') },
  pfault: { src: EX, a: 2, q: T('Memory 200 ns, fault service 8 ms। Slowdown 10%-এর কম রাখতে fault rate প্রায় কতের কম?', 'Memory 200 ns, fault service 8 ms. For under 10% slowdown, the fault rate must be below about…'),
            opts: [T('2.5 × 10⁻³', '2.5 × 10⁻³'), T('2.5 × 10⁻⁴', '2.5 × 10⁻⁴'), T('2.5 × 10⁻⁶', '2.5 × 10⁻⁶'), T('2.5 × 10⁻⁹', '2.5 × 10⁻⁹')],
            s: T('200 + 7,999,800p &lt; 220 → p &lt; <b>2.5 × 10⁻⁶</b>', '200 + 7,999,800p &lt; 220 → p &lt; <b>2.5 × 10⁻⁶</b>') }
};

window.L = [
  { ic: '2ⁿ', t: T('Bit ও size', 'Bits and sizes'), term: 'p | d',
    learn: [T('Offset bit = log₂(page size); বাকি bit = page number।', 'Offset bits = log₂(page size); the rest is the page number.'),
            T('Page table size = page সংখ্যা × PTE size।', 'Page-table size = number of pages × PTE size.')],
    f: 'table = 2^(page bits) × PTE',
    ex: { q: T('32-bit, 4 KB, PTE 4 B', '32-bit, 4 KB, 4 B PTE'), steps: [T('offset 12, page 20 bit', 'offset 12, page 20 bits'), T('2²⁰ × 4 B = <b>4 MB</b>', '2²⁰ × 4 B = <b>4 MB</b>')] },
    qs: ['bits20', 'tbl4mb', 'pteMB', 'fragq', 'waste'] },
  { ic: '↦', t: T('Address translation', 'Address translation'), term: 'PA = f·S + d',
    learn: [T('p = ⌊LA/S⌋, d = LA mod S; offset বদলায় না।', 'p = ⌊LA/S⌋, d = LA mod S; the offset never changes.'),
            T('Segment: d &lt; limit হলে base + d, না হলে trap।', 'Segment: d &lt; limit ? base + d : trap.')],
    f: 'PA = f × page size + d',
    ex: { q: T('LA 2500, 1 KB page, page 2 → frame 5', 'LA 2500, 1 KB pages, page 2 → frame 5'), steps: [T('p = 2, d = 452', 'p = 2, d = 452'), T('5 × 1024 + 452 = <b>5572</b>', '5 × 1024 + 452 = <b>5572</b>')] },
    qs: ['hexsplit', 'x5000', 'x7000', 'seg430', 'seg3'] },
  { ic: '▤', t: T('Page table-এর গঠন', 'Page-table structures'), term: 'Multilevel',
    learn: [T('Levels = ⌈page bits / log₂(PTE per page)⌉।', 'Levels = ⌈page bits / log₂(PTEs per page)⌉.'),
            T('Inverted: প্রতি frame-এ একটি entry।', 'Inverted: one entry per frame.')],
    f: '32-bit: 10 | 10 | 12', qs: ['inverted', 'levels46', 'two16'] },
  { ic: '⏱', t: T('EAT', 'Effective access time'), term: 'TLB & faults',
    learn: [T('EAT = α(t+m) + (1−α)(t+(k+1)m)', 'EAT = α(t+m) + (1−α)(t+(k+1)m)'),
            T('Fault: EAT = (1−p)·ma + p·fault time; ms → ns করো।', 'Faults: EAT = (1−p)·ma + p·fault time; convert ms → ns.')],
    f: 'EAT = Σ probability × time',
    ex: { q: T('α = 0.98, t = 20, m = 100', 'α = 0.98, t = 20, m = 100'), steps: [T('0.98 × 120 = 117.6', '0.98 × 120 = 117.6'), T('0.02 × 220 = 4.4 → <b>122 ns</b>', '0.02 × 220 = 4.4 → <b>122 ns</b>')] },
    qs: ['eat140', 'eat122', 'eat124', 'alpha90', 'pfault'] }
];

window.SETS = {
  basics: { opts: [['t', T('সত্য', 'True')], ['f', T('মিথ্যা', 'False')]],
    items: [
      [T('Offset physical address-এ অপরিবর্তিত কপি হয়', 'The offset is copied unchanged into the physical address'), 't', T('শুধু p-এর জায়গায় f বসে।', 'Only p is replaced by f.')],
      [T('Page size যেকোনো সংখ্যা হতে পারে, যেমন 3000 byte', 'A page size can be any number, e.g. 3000 bytes'), 'f', T('2-এর ঘাত হতে হবে, যাতে split শুধু bit field হয়।', 'It must be a power of 2 so the split is just bit fields.')],
      [T('Paging-এ external fragmentation হয়', 'Paging has external fragmentation'), 'f', T('শুধু internal (গড়ে অর্ধেক page)।', 'Internal only (half a page on average).')],
      [T('Context switch-এ শুধু PTBR বদলায়', 'A context switch only changes the PTBR'), 't', T('PTBR নতুন process-এর page table দেখায়।', 'The PTBR points to the new page table.')],
      [T('Page table size = frame সংখ্যা × PTE size', 'Page-table size = number of frames × PTE size'), 'f', T('Page সংখ্যা দিয়ে গুণ (inverted table ছাড়া)।', 'Multiply the number of pages (except inverted tables).')]
    ] },
  seg: { opts: [['ok', T('বৈধ', 'Legal')], ['tr', 'Trap']],
    items: [
      ['⟨0, 599⟩  (limit 600)', 'ok', T('599 &lt; 600 → 219 + 599 = 818', '599 &lt; 600 → 219 + 599 = 818')],
      ['⟨0, 600⟩  (limit 600)', 'tr', T('d = limit → trap', 'd = limit → trap')],
      ['⟨1, 14⟩  (limit 14)', 'tr', T('বৈধ offset 0…13', 'Legal offsets are 0…13')],
      ['⟨3, 579⟩  (limit 580)', 'ok', T('1327 + 579 = 1906', '1327 + 579 = 1906')]
    ] },
  tlb: { opts: [['t', T('সত্য', 'True')], ['f', T('মিথ্যা', 'False')]],
    items: [
      [T('TLB miss আর page fault-এর খরচ প্রায় সমান', 'A TLB miss costs about the same as a page fault'), 'f', T('Miss: ns; fault: ms (disk I/O)।', 'Miss: nanoseconds; fault: milliseconds (disk I/O).')],
      [T('Multilevel table memory বাঁচায় কিন্তু miss-এর খরচ বাড়ায়', 'Multilevel tables save memory but make a miss costlier'), 't', T('k-level miss = t + (k+1)m', 'k-level miss = t + (k+1)m')],
      [T('ASID থাকলে প্রতিটি context switch-এ TLB flush করতে হয় না', 'With ASIDs the TLB need not be flushed on every switch'), 't', T('প্রতিটি entry কোন address space-এর তা জানে।', 'Each entry knows its address space.')],
      [T('Parallel model-এ miss-এর খরচ 2m', 'In the parallel model a miss costs 2m'), 't', T('0.8 × 120 + 0.2 × 200 = 136 ns', '0.8 × 120 + 0.2 × 200 = 136 ns')],
      [T('হাজারে 1 টি fault (200 ns, 8 ms) মানে প্রায় 40 গুণ ধীর', '1 fault per 1000 (200 ns, 8 ms) is about 40× slower'), 't', T('8199.8 / 200 ≈ 41', '8199.8 / 200 ≈ 41')]
    ] }
};

/* ---- pure helpers (tested in node) ---- */
const PG_PRESETS = {
  lec: { bn: 'লেকচার · 1 KB', en: 'Lecture · 1 KB', ps: 1024, la: 16, pa: 15, map: { 0: 3, 1: 7, 2: 5, 3: 12 }, samples: ['2500', '1023', '1024', '3100', '4096'] },
  toy: { bn: 'Toy · 4 byte', en: 'Toy · 4 bytes', ps: 4, la: 4, pa: 5, map: { 0: 5, 1: 6, 2: 1, 3: 2 }, samples: ['0', '3', '4', '13', '15'] },
  ex2k: { bn: 'অনুশীলন · 2 KB', en: 'Exercise · 2 KB', ps: 2048, la: 16, pa: 15, map: { 0: 6, 1: 4, 2: 3, 3: 7 }, samples: ['1000', '5000', '7000', '9000'] },
  hex: { bn: 'Hex · 4 KB', en: 'Hex · 4 KB', ps: 4096, la: 16, pa: 15, map: { 3: 7 }, samples: ['0x3A7F', '0x3000', '0x3FFF', '0x1A7F'] }
};
const pgParse = s => { s = String(s).trim().replace(/[\s,_]/g, ''); if (/^0x[0-9a-f]+$/i.test(s)) return parseInt(s, 16); if (/^\d+$/.test(s)) return parseInt(s, 10); return NaN; };
const pgTranslate = (pr, la) => {
  const off = Math.log2(pr.ps), p = Math.floor(la / pr.ps), d = la % pr.ps, f = pr.map[p];
  const out = { off, pbits: pr.la - off, fbits: pr.pa - off, p, d, f, ok: f !== undefined, range: la >= 0 && la < 2 ** pr.la };
  out.pa = out.ok ? f * pr.ps + d : null; return out;
};
const eatCalc = (a, t, m, k, par) => { const hit = t + m, miss = par ? (k + 1) * m : t + (k + 1) * m; return { hit, miss, eat: a * hit + (1 - a) * miss }; };
const alphaFor = (target, t, m, k, par) => { const { hit, miss } = eatCalc(1, t, m, k, par); return miss === hit ? NaN : (miss - target) / (miss - hit); };
const r2 = x => Math.round(x * 1000) / 1000;

window.WIDGETS = M => {
  const T = M.T;
  /* ---------- address translator ---------- */
  const xb = M.$('#xlat');
  if (xb) {
    let cur = 'lec', last = '2500';
    const bin = (v, n) => v.toString(2).padStart(n, '0');
    const draw = () => {
      const pr = PG_PRESETS[cur], la = pgParse(last), off = Math.log2(pr.ps);
      let res;
      if (isNaN(la)) res = `<p class="pill-no">${T('সংখ্যা লেখো (দশমিক বা 0x…)', 'Type a number (decimal or 0x…)')}</p>`;
      else {
        const r = pgTranslate(pr, la);
        if (!r.range) res = `<p class="pill-no">${T('Address ' + pr.la + '-bit সীমার বাইরে', 'Address outside the ' + pr.la + '-bit range')}</p>`;
        else {
          const lb = bin(la, pr.la);
          res = `<div class="lab">${T('ধাপ', 'Steps')}</div>
            <p class="eqs">p = ⌊${la} / ${pr.ps}⌋ = <b>${r.p}</b> &nbsp;·&nbsp; d = ${la} mod ${pr.ps} = <b>${r.d}</b></p>
            <div class="lab">${T('Logical address (bit)', 'Logical address (bits)')}: ${r.pbits} + ${off}</div>
            <span class="bits"><span class="pg">${lb.slice(0, r.pbits) || '—'}</span><span class="of">${lb.slice(r.pbits)}</span></span>
            <p class="eqs">${T('Page table', 'Page table')}[${r.p}] → ${r.ok ? '<b>f = ' + r.f + '</b>' : '<span class="pill-no">' + T('নেই → invalid, TRAP', 'not mapped → invalid, TRAP') + '</span>'}</p>
            ${r.ok ? `<div class="lab">${T('Physical address (bit)', 'Physical address (bits)')}: ${r.fbits} + ${off}</div>
            <span class="bits"><span class="fr">${bin(r.f, r.fbits)}</span><span class="of">${bin(r.d, off)}</span></span>
            <p class="eqs">PA = ${r.f} × ${pr.ps} + ${r.d}</p>
            <p class="big-ans">PA = ${r.pa} <span class="mut" style="font-size:.6em">= 0x${r.pa.toString(16).toUpperCase()}</span></p>` : ''}`;
        }
      }
      xb.innerHTML = `<div class="card">
          <div class="row">${Object.keys(PG_PRESETS).map(k => `<button class="sm ${k === cur ? 'on' : ''}" data-pre="${k}">${T(PG_PRESETS[k].bn, PG_PRESETS[k].en)}</button>`).join('')}</div>
          <div class="lab">${T('Logical address', 'Logical address')}</div>
          <div class="row"><input id="xlIn" value="${last}" style="max-width:170px" aria-label="logical address"><button class="sm" id="xlGo">${T('অনুবাদ', 'Translate')}</button></div>
          <div class="chips" style="margin-top:8px">${pr.samples.map(s => `<button class="sm" data-la="${s}">${s}</button>`).join('')}</div>
          <div class="lab">${T('Page table', 'Page table')} · ${T('page size', 'page size')} ${pr.ps} B</div>
          <table class="mx sm"><tr><th>page</th>${Object.keys(pr.map).map(p => `<td>${p}</td>`).join('')}</tr><tr><th>frame</th>${Object.values(pr.map).map(f => `<td>${f}</td>`).join('')}</tr></table>
          <p class="mut" style="font-size:14px;margin-top:6px">${T('টেবিলে না থাকা page = invalid (trap)', 'A page not in the table = invalid (trap)')}</p>
        </div>
        <div class="card">${res}</div>`;
    };
    const go = v => { last = v; draw(); const r = pgParse(v); if (!isNaN(r)) { const t = pgTranslate(PG_PRESETS[cur], r); if (!t.ok || !t.range) { M.shake(xb); M.toast(T('Trap! এই page বৈধ নয়।', 'Trap! This page is not valid.')); } } };
    xb.addEventListener('click', e => {
      const pre = e.target.closest('[data-pre]'); if (pre) { cur = pre.dataset.pre; last = PG_PRESETS[cur].samples[0]; draw(); return; }
      const s = e.target.closest('[data-la]'); if (s) { go(s.dataset.la); return; }
      if (e.target.closest('#xlGo')) go(M.$('#xlIn').value);
    });
    xb.addEventListener('keydown', e => { if (e.target.id !== 'xlIn') return; e.stopPropagation(); if (e.key === 'Enter') go(e.target.value); });
    draw();
  }

  /* ---------- TLB EAT calculator ---------- */
  const eb = M.$('#eatw');
  if (eb) {
    const st = { a: 80, t: 20, m: 100, k: 1, par: false, target: 125 };
    const PRE = [
      [T('80%', '80%'), { a: 80, t: 20, m: 100, k: 1, par: false }],
      [T('98%', '98%'), { a: 98, t: 20, m: 100, k: 1, par: false }],
      [T('TLB নেই', 'No TLB'), { a: 0, t: 0, m: 100, k: 1, par: false }],
      [T('নতুন সংস্করণ t = 0', 'New edition t = 0'), { a: 80, t: 0, m: 10, k: 1, par: false }],
      [T('98%, 4-level', '98%, 4-level'), { a: 98, t: 20, m: 100, k: 4, par: false }]
    ];
    const ctrls = () => {
      eb.innerHTML = `<div class="card">
          <div class="row">${PRE.map((p, i) => `<button class="sm" data-pi="${i}">${p[0]}</button>`).join('')}</div>
          <div class="lab">${T('Hit ratio α', 'Hit ratio α')} = <b id="eatA">${st.a}%</b></div>
          <input type="range" min="0" max="100" step="0.5" value="${st.a}" data-k="a" aria-label="hit ratio">
          <div class="g">
            <div><div class="lab">t (TLB, ns)</div><input type="number" min="0" value="${st.t}" data-k="t"></div>
            <div><div class="lab">m (memory, ns)</div><input type="number" min="1" value="${st.m}" data-k="m"></div>
            <div><div class="lab">${T('Level k', 'Levels k')}</div><select data-k="k">${[1, 2, 3, 4, 5].map(k => `<option ${k === st.k ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
            <div><div class="lab">${T('মডেল', 'Model')}</div><div class="row"><button class="sm ${st.par ? '' : 'on'}" data-par="0">${T('ক্রমিক', 'Sequential')}</button><button class="sm ${st.par ? 'on' : ''}" data-par="1">${T('সমান্তরাল', 'Parallel')}</button></div></div>
          </div>
          <div class="lab">${T('লক্ষ্য EAT থেকে α বের করো', 'Solve α for a target EAT')}</div>
          <div class="row"><input type="number" value="${st.target}" data-k="target" style="max-width:120px"> <span>ns →</span> <b id="eatSolve"></b></div>
        </div>
        <div class="card" id="eatOut"></div>`;
      out();
    };
    const out = () => {
      const a = st.a / 100, r = eatCalc(a, st.t, st.m, st.k, st.par), al = alphaFor(st.target, st.t, st.m, st.k, st.par);
      const mx = Math.max(r.miss, r.eat, st.m) || 1, w = x => (100 * x / mx).toFixed(1) + '%';
      const slow = (r.eat / st.m - 1) * 100;
      M.$('#eatA').textContent = st.a + '%';
      M.$('#eatSolve').innerHTML = isNaN(al) ? '—' : (al < 0 || al > 1) ? T('অসম্ভব', 'impossible') : 'α = ' + r2(al);
      M.$('#eatOut').innerHTML = `
          <p class="eqs">hit = t + m = <b>${r2(r.hit)}</b> ns · miss = ${st.par ? '' : 't + '}${st.k + 1}m = <b>${r2(r.miss)}</b> ns</p>
          <p class="eqs">EAT = ${r2(a)} × ${r2(r.hit)} + ${r2(1 - a)} × ${r2(r.miss)}</p>
          <p class="big-ans">EAT = ${r2(r.eat)} ns</p>
          <p class="mut">${T('m-এর তুলনায় ধীর', 'Slowdown vs m')}: <b>${r2(slow)}%</b></p>
          <div class="bars" style="margin-top:8px">
            <span>m</span><div class="bar h" style="width:${w(st.m)}"></div><span>${r2(st.m)} ns</span>
            <span>EAT</span><div class="bar" style="width:${w(r.eat)}"></div><span>${r2(r.eat)} ns</span>
            <span>${T('সব miss', 'all miss')}</span><div class="bar x" style="width:${w(r.miss)}"></div><span>${r2(r.miss)} ns</span>
          </div>`;
    };
    eb.addEventListener('input', e => {
      const k = e.target.dataset.k; if (!k) return;
      const v = parseFloat(e.target.value); if (isNaN(v)) return;
      st[k] = k === 'k' ? parseInt(v, 10) : v; out();
    });
    eb.addEventListener('click', e => {
      const p = e.target.closest('[data-pi]'); if (p) { Object.assign(st, PRE[+p.dataset.pi][1]); ctrls(); return; }
      const q = e.target.closest('[data-par]'); if (q) { st.par = q.dataset.par === '1'; ctrls(); }
    });
    eb.addEventListener('keydown', e => { if (e.target.matches('input,select')) e.stopPropagation(); });
    ctrls();
  }
};
