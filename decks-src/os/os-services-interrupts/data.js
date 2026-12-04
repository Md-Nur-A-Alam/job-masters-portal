/* OS Services & Interrupts deck data. T(bn, en). Percentages verified by script: fraction = events/s × cycles/event ÷ clock. */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');
const TF = [T('সত্য', 'True'), T('মিথ্যা', 'False')];

window.Q = {
  effsvc: { src: EX, a: 2, q: T('কোন service মূলত <b>system-এর দক্ষতা</b> নিশ্চিত করে, user-এর সুবিধা নয়?', 'Which service mainly ensures <b>efficient operation of the system</b> rather than user convenience?'),
            opts: ['User interface', 'File-system manipulation', 'Resource allocation', 'Program execution'],
            s: T('Resource allocation, accounting, protection, security → system-এর দক্ষতা ও নিরাপত্তা।', 'Resource allocation, accounting, protection, security keep the shared system efficient and safe.') },
  acct:   { src: PR, a: 1, q: T('কে কতটা ও কী ধরনের resource ব্যবহার করে তার হিসাব রাখে কোন service?', 'Keeping track of which users use how much and what kinds of resources is called:'),
            opts: ['Protection', 'Accounting (logging)', 'Error detection', 'Resource allocation'], s: T('<b>Accounting</b>: billing বা usage statistics-এর জন্য।', '<b>Accounting</b>: for billing or usage statistics.') },
  sec:    { src: PR, a: 1, q: T('User authentication দিয়ে বাইরের আক্রমণ ঠেকানো কোন service?', 'Defending against external attacks through user authentication is:'),
            opts: ['Protection', 'Security', 'Error detection', 'Communication'], s: T('বাইরের হুমকি → <b>Security</b>; ভেতরের নিয়ন্ত্রণ → protection।', 'External threats → <b>Security</b>; internal control → protection.') },
  trap:   { src: EX, a: 1, q: T('<b>Trap</b> কী?', 'A <b>trap</b> is:'),
            opts: [T('I/O device-এর asynchronous signal', 'An asynchronous signal from an I/O device'), T('Error বা OS service-এর অনুরোধে software-generated interrupt', 'A software-generated interrupt caused by an error or a request for an OS service'), T('একটি hardware timer', 'A hardware timer'), T('একটি DMA transfer', 'A DMA transfer')],
            s: T('Silberschatz: trap (বা exception) = error বা system call-এর কারণে software interrupt।', 'Silberschatz: a trap (or exception) is a software interrupt from an error or a system call.') },
  pf:     { src: EX, a: 1, q: T('<b>Page fault</b>-এর সবচেয়ে ঠিক শ্রেণি:', 'A <b>page fault</b> is best classified as:'),
            opts: [T('Disk থেকে asynchronous hardware interrupt', 'An asynchronous hardware interrupt from the disk'), T('Synchronous exception (fault); instruction আবার চলে', 'A synchronous exception (fault); the instruction is restarted'), T('Non-maskable interrupt', 'A non-maskable interrupt'), T('System call', 'A system call')],
            s: T('MMU বর্তমান instruction-এর জন্য তোলে → <b>fault</b>, restartable।', 'Raised by the MMU for the current instruction → a restartable <b>fault</b>.') },
  vec32:  { src: EX, a: 2, q: T('Intel x86 event-vector table-এ vector 32–255 কীসের জন্য?', 'In the x86 event-vector table, vectors 32–255 are for:'),
            opts: [T('Non-maskable interrupt', 'Non-maskable interrupts'), T('Reserved exception', 'Reserved exceptions'), T('Maskable interrupt', 'Maskable interrupts'), T('শুধু page fault', 'Page faults only')],
            s: T('0–31 exception/NMI, <b>32–255 maskable</b> device interrupt।', '0–31 exceptions/NMI, <b>32–255 maskable</b> device interrupts.') },
  chain:  { src: PR, a: 1, q: T('Vector entry-র চেয়ে device বেশি; প্রতিটি entry handler-এর list-এ point করে। এর নাম?', 'Devices outnumber vector entries, so each entry points to a list of handlers. This is:'),
            opts: ['Daisy chaining', 'Interrupt chaining', 'Cycle stealing', 'Polling'], s: T('<b>Interrupt chaining</b>: বড় table আর পুরো polling-এর মাঝামাঝি।', '<b>Interrupt chaining</b>: a compromise between a huge table and pure polling.') },
  check:  { src: PR, a: 1, q: T('CPU interrupt-request line কখন দেখে?', 'The CPU checks the interrupt-request line:'),
            opts: [T('সবসময়, instruction-এর মাঝখানেও', 'Continuously, even mid-instruction'), T('প্রতিটি instruction শেষ হওয়ার পর', 'After executing every instruction'), T('OS poll() ডাকলে', 'Only when the OS calls poll()'), T('শুধু system call-এর সময়', 'Only during a system call')],
            s: T('<b>প্রতিটি instruction-এর পর</b>; চলমান instruction আগে শেষ হয়।', '<b>After every instruction</b>; the current one completes first.') },
  dma:    { src: EX, a: 2, q: T('দ্রুত disk থেকে বড় block আনতে সবচেয়ে কম CPU overhead কোনটিতে?', 'Lowest CPU overhead for large blocks from a fast disk?'),
            opts: ['Polling (programmed I/O)', T('Interrupt-driven, প্রতি word-এ একটি', 'Interrupt-driven, one per word'), T('DMA, প্রতি block-এ একটি interrupt', 'DMA, one interrupt per block'), T('Spin lock দিয়ে busy waiting', 'Busy waiting with a spin lock')],
            s: T('<b>DMA</b>: উদাহরণে 0.15 % বনাম 20 % ও 25 %।', '<b>DMA</b>: 0.15 % vs 20 % and 25 % in the example.') },
  nmi:    { src: PR, a: 1, q: T('Critical section-এ CPU non-maskable interrupt বন্ধ রাখতে পারে।', 'The CPU can disable non-maskable interrupts during critical sections.'),
            opts: TF, s: T('<b>মিথ্যা</b>: NMI বন্ধ করা যায় না (memory error, power failure, watchdog)।', '<b>False</b>: NMIs cannot be disabled (memory error, power failure, watchdog).') },
  always: { src: EX, a: 1, q: T('Interrupt-driven I/O সবসময় polling-এর চেয়ে কম CPU নেয়।', 'Interrupt-driven I/O always uses less CPU than polling.'),
            opts: TF, s: T('<b>মিথ্যা</b>: disk সবসময় busy হলে interrupt 25 % বনাম polling 20 %।', '<b>False</b>: with the disk always busy, interrupts cost 25 % vs polling 20 %.') },
  tpriv:  { src: PR, a: 0, q: T('Hardware timer-এর মান সেট করা privileged instruction হতে হবে।', 'Setting the hardware timer must be a privileged instruction.'),
            opts: TF, s: T('<b>সত্য</b>: নইলে user program timer বন্ধ করে CPU আটকে রাখত।', '<b>True</b>: otherwise a user program could switch the timer off and keep the CPU.') },
  poll20: { src: EX, a: 20, q: T('500 MHz CPU, disk 4,000,000 byte/s, 16 byte করে poll, প্রতি poll 400 cycle। CPU-র কত % polling-এ? (শুধু সংখ্যা)', '500 MHz CPU, disk 4,000,000 B/s in 16-byte units, 400 cycles per poll. What % of CPU goes to polling? (number only)'),
            h: T('polls/s = 4,000,000 / 16', 'polls/s = 4,000,000 / 16'), s: T('250,000 × 400 = 10⁸ → 10⁸ / 5×10⁸ = <b>20</b> %', '250,000 × 400 = 10⁸ → 10⁸ / 5×10⁸ = <b>20</b> %') },
  mouse:  { src: EX, a: 0.0024, q: T('500 MHz CPU, mouse সেকেন্ডে 30 বার poll, প্রতি poll 400 cycle। CPU-র কত %?', '500 MHz CPU polls a mouse 30 times/s at 400 cycles each. What % of CPU?'),
            s: T('30 × 400 = 12,000 → 12,000 / 500,000,000 = <b>0.0024</b> %', '30 × 400 = 12,000 → 12,000 / 500,000,000 = <b>0.0024</b> %') },
  floppy: { src: EX, a: 2, q: T('একই CPU, floppy 50,000 byte/s, 2 byte করে poll। CPU-র কত %?', 'Same CPU, floppy 50,000 B/s in 2-byte units. What % of CPU?'),
            s: T('25,000 × 400 = 10⁷ → <b>2</b> %', '25,000 × 400 = 10⁷ → <b>2</b> %') },
  intr25: { src: EX, a: 25, q: T('4 MB/s disk, 500 MHz, 16 byte-এ একটি interrupt, 500 cycle, disk 100 % busy। CPU-র কত %?', '4 MB/s disk, 500 MHz, one interrupt per 16 bytes costing 500 cycles, disk 100 % busy. What % of CPU?'),
            s: T('250,000 × 500 = 125×10⁶ → <b>25</b> %', '250,000 × 500 = 125×10⁶ → <b>25</b> %') },
  busy10: { src: EX, a: 2.5, q: T('একই, কিন্তু disk মাত্র 10 % সময় busy। গড়ে CPU-র কত %?', 'Same, but the disk is busy only 10 % of the time. Average % of CPU?'),
            s: T('25 % × 0.10 = <b>2.5</b> %', '25 % × 0.10 = <b>2.5</b> %') },
  dma015: { src: EX, a: 0.15, q: T('একই disk, DMA 8,000 byte block, setup 1,000 + completion 500 cycle। CPU-র কত %?', 'Same disk with DMA: 8,000-byte blocks, 1,000 setup + 500 completion cycles. What % of CPU?'),
            s: T('500 block/s × 1,500 = 750,000 → <b>0.15</b> %', '500 blocks/s × 1,500 = 750,000 → <b>0.15</b> %') },
  isr10:  { src: EX, a: 10, q: T('সেকেন্ডে 2,000 interrupt, প্রতিটি ISR 50 µs। CPU-র কত %?', '2,000 interrupts per second, each ISR runs 50 µs. What % of CPU?'),
            s: T('2,000 × 50 µs = 0.1 s প্রতি সেকেন্ডে → <b>10</b> %', '2,000 × 50 µs = 0.1 s per second → <b>10</b> %') },
  timer2: { src: PR, a: 2, q: T('Timer সেকেন্ডে 1,000 বার, handler 20 µs। CPU-র কত %?', 'A timer fires 1,000 times/s; the handler takes 20 µs. What % of CPU?'),
            s: T('1,000 × 20 µs = 20 ms → <b>2</b> %', '1,000 × 20 µs = 20 ms → <b>2</b> %') },
  dma02:  { src: PR, a: 0.2, q: T('1 GHz CPU, device 8,000,000 byte/s, DMA 8,000 byte block, প্রতি block মোট 2,000 cycle। CPU-র কত %?', '1 GHz CPU, device 8,000,000 B/s, DMA 8,000-byte blocks, 2,000 cycles per block. What % of CPU?'),
            s: T('1,000 block/s × 2,000 = 2×10⁶ → <b>0.2</b> %', '1,000 blocks/s × 2,000 = 2×10⁶ → <b>0.2</b> %') },
  nsvc:   { src: PR, a: 10, q: T('বাংলাদেশি exam key অনুযায়ী OS service কয়টি?', 'How many OS services in the usual exam list?'),
            s: T('Protection ও security আলাদা ধরলে <b>10</b>', '<b>10</b>, counting protection and security separately') },
  vpf:    { src: PR, a: 14, q: T('Intel x86-এ page fault-এর vector নম্বর কত?', 'On Intel x86, what is the vector number of a page fault?'),
            s: T('<b>14</b> (0 divide error, 2 NMI, 13 general protection)', '<b>14</b> (0 divide error, 2 NMI, 13 general protection)') },
  vnmi:   { src: PR, a: 2, q: T('Intel x86-এ NMI-এর vector নম্বর কত?', 'On Intel x86, what is the vector number of the NMI?'),
            s: T('<b>2</b>', '<b>2</b>') }
};

window.L = [
  { ic: '☰', t: T('দশটি OS service', 'The ten OS services'), term: 'User vs system',
    learn: [T('User-এর জন্য: UI, program execution, I/O, file system, communications, error detection।', 'For the user: UI, program execution, I/O, file system, communications, error detection.'),
            T('System-এর জন্য: resource allocation, accounting, protection, security।', 'For the system: resource allocation, accounting, protection, security.'),
            T('Protection = ভেতরের access নিয়ন্ত্রণ; security = বাইরের আক্রমণ ঠেকানো।', 'Protection = controlling internal access; security = defending against outsiders.')],
    f: '6 convenience + 4 efficiency = 10', qs: ['nsvc', 'effsvc', 'acct', 'sec'] },
  { ic: '⚡', t: T('Interrupt, trap, exception', 'Interrupt, trap, exception'), term: 'Sync vs async',
    learn: [T('Interrupt: device থেকে, asynchronous, পরের instruction-এ ফেরে।', 'Interrupt: from a device, asynchronous, returns to the next instruction.'),
            T('Trap: program ইচ্ছা করে (system call), synchronous।', 'Trap: deliberate (system call), synchronous.'),
            T('Exception: ভুল (÷0, page fault), synchronous; page fault-এ instruction আবার চলে।', 'Exception: an error (÷0, page fault), synchronous; a page fault restarts the instruction.')],
    f: 'device raises · CPU catches · handler clears', qs: ['trap', 'pf', 'nmi', 'tpriv'] },
  { ic: '↯', t: T('Handling ও vector', 'Handling & the vector'), term: 'ISR',
    learn: [T('Instruction শেষ → PC + PSW save → kernel mode, mask → vector[n] → ISR → restore → iret।', 'Finish instruction → save PC + PSW → kernel mode, mask → vector[n] → ISR → restore → iret.'),
            T('x86: 0–31 exception/NMI, 32–255 maskable। Chaining: entry → handler-এর list।', 'x86: 0–31 exceptions/NMI, 32–255 maskable. Chaining: entry → list of handlers.')],
    f: 'handler = vector[number]', qs: ['check', 'vec32', 'chain', 'vpf', 'vnmi'] },
  { ic: '%', t: T('Polling, interrupt, DMA', 'Polling, interrupts, DMA'), term: 'CPU overhead',
    learn: [T('Overhead = event/s × cycle/event ÷ clock rate।', 'Overhead = events/s × cycles/event ÷ clock rate.'),
            T('Polling idle থাকলেও খরচ করে; interrupt idle-এ শূন্য; DMA প্রতি block-এ একটি interrupt।', 'Polling costs even when idle; interrupts cost nothing when idle; DMA takes one interrupt per block.')],
    f: '% = events/s × cycles ÷ Hz × 100',
    ex: { q: T('500 MHz, 4 MB/s disk, 16 B poll, 400 cycle', '500 MHz, 4 MB/s disk, 16 B per poll, 400 cycles'), steps: [T('polls/s = 4,000,000 / 16 = 250,000', 'polls/s = 4,000,000 / 16 = 250,000'), T('cycles/s = 250,000 × 400 = 10⁸', 'cycles/s = 250,000 × 400 = 10⁸'), T('10⁸ / (5 × 10⁸) = <b>20 %</b>', '10⁸ / (5 × 10⁸) = <b>20 %</b>')] },
    qs: ['poll20', 'mouse', 'floppy', 'intr25', 'busy10', 'dma015', 'dma', 'always'] },
  { ic: 'µs', t: T('Interrupt load ও latency', 'Interrupt load & latency'), term: 'Top/bottom half',
    learn: [T('Load = interrupt/s × ISR সময়।', 'Load = interrupts/s × ISR time.'),
            T('ISR ছোট রাখো: top half সাথে সাথে, bottom half (softirq, tasklet, DPC) পরে।', 'Keep ISRs short: the top half at once, the bottom half (softirq, tasklet, DPC) later.')],
    f: '1,000 × 20 µs = 2 %', qs: ['isr10', 'timer2', 'dma02'] }
];

window.SETS = {
  kind: { opts: [['i', 'Interrupt'], ['t', 'Trap'], ['e', 'Exception']],
    items: [
      [T('Disk read শেষ', 'Disk read complete'), 'i', T('Device থেকে, asynchronous', 'From a device, asynchronous')],
      ['read() system call', 't', T('Program ইচ্ছা করে service চায়', 'The program deliberately asks for a service')],
      [T('শূন্য দিয়ে ভাগ', 'Divide by zero'), 'e', T('বর্তমান instruction-এর ভুল', 'An error in the current instruction')],
      [T('Timer tick', 'Timer tick'), 'i', T('Hardware timer, asynchronous', 'Hardware timer, asynchronous')],
      ['Page fault', 'e', T('Fault: instruction আবার চলে', 'A fault: the instruction is restarted')]
    ] },
  svc: { opts: [['u', T('User-এর সুবিধা', 'User convenience')], ['s', T('System-এর দক্ষতা', 'System efficiency')]],
    items: [
      ['Error detection', 'u', T('প্রথম ছয়টির শেষটি', 'The last of the first six')],
      ['Accounting', 's', T('Billing ও statistics', 'Billing and statistics')],
      ['Communications', 'u', T('Shared memory বা message passing', 'Shared memory or message passing')],
      ['Protection', 's', T('Shared system-এ access নিয়ন্ত্রণ', 'Controls access in a shared system')],
      ['Resource allocation', 's', T('CPU, memory, device ভাগ করা', 'Shares CPU, memory, devices')]
    ] }
};

/* CPU-overhead lab on #ovl: polling vs interrupts vs DMA. Logic tested in node: lecture preset → 20 %, 25 %, 0.15 %; busy 10 % → interrupts 2.5 %. */
window.WIDGETS = M => {
  const box = M.$('#ovl'); if (!box) return;
  const T = M.T;
  const PRE = {
    disk:   { t: T('Disk 4 MB/s', 'Disk 4 MB/s'), mhz: 500, rate: 4000000, unit: 16, pollC: 400, intC: 500, block: 8000, setupC: 1000, doneC: 500, busy: 100 },
    idle:   { t: T('Disk, 10 % busy', 'Disk, 10 % busy'), mhz: 500, rate: 4000000, unit: 16, pollC: 400, intC: 500, block: 8000, setupC: 1000, doneC: 500, busy: 10 },
    floppy: { t: 'Floppy', mhz: 500, rate: 50000, unit: 2, pollC: 400, intC: 500, block: 8000, setupC: 1000, doneC: 500, busy: 100 }
  };
  const F = [['mhz', 'CPU MHz'], ['rate', T('Device byte/s', 'Device bytes/s')], ['unit', T('Byte প্রতি poll/interrupt', 'Bytes per poll/interrupt')], ['pollC', T('Cycle প্রতি poll', 'Cycles per poll')],
             ['intC', T('Cycle প্রতি interrupt', 'Cycles per interrupt')], ['block', T('DMA block (byte)', 'DMA block (bytes)')], ['setupC', T('DMA setup cycle', 'DMA setup cycles')], ['doneC', T('DMA completion cycle', 'DMA completion cycles')], ['busy', T('Disk busy %', 'Device busy %')]];
  let v = { ...PRE.disk }, cur = 'disk';
  const fmt = x => x >= 10 ? x.toFixed(1).replace(/\.0$/, '') : x >= 0.01 ? +x.toFixed(4) + '' : +x.toPrecision(2) + '';
  const calc = () => {
    const hz = v.mhz * 1e6, ev = v.rate / v.unit, b = v.busy / 100;
    return { poll: ev * v.pollC / hz * 100, intr: ev * v.intC / hz * 100 * b, dma: (v.rate / v.block) * (v.setupC + v.doneC) / hz * 100 * b, ev, hz };
  };
  const draw = () => {
    const r = calc(), mx = Math.max(r.poll, r.intr, r.dma, 1);
    const bar = (n, x, c) => `<div class="bar"><b>${n}</b><div class="tr"><i style="width:${Math.min(100, x / mx * 100)}%;background:${c}"></i></div><span>${x > 100 ? '&gt;100' : fmt(x)} %</span></div>`;
    box.innerHTML = `
      <div>
        <div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap">${Object.keys(PRE).map(k => `<button class="sm ${k === cur ? 'on' : ''}" data-pre="${k}">${PRE[k].t}</button>`).join('')}</div>
        <div class="ins">${F.map(f => `<label>${f[1]}<input type="number" min="0" data-k="${f[0]}" value="${v[f[0]]}"></label>`).join('')}</div>
      </div>
      <div class="card">
        <span class="label"><i></i>${T('CPU-র কত % I/O-তে', 'Share of CPU spent on I/O')}</span>
        ${bar('Polling', r.poll, 'var(--hot)')}
        ${bar('Interrupt', r.intr, 'var(--accent)')}
        ${bar('DMA', r.dma, 'var(--ok)')}
        <p class="work" style="margin-top:8px">polls/s = ${v.rate} / ${v.unit} = ${+r.ev.toFixed(2)}<br>polling = ${+r.ev.toFixed(2)} × ${v.pollC} / ${r.hz} × 100<br>DMA = ${+(v.rate / v.block).toFixed(2)} × ${v.setupC + v.doneC} / ${r.hz} × 100 × ${v.busy / 100}</p>
        <p class="mut" style="margin-top:6px">${r.poll > 100 ? '<span class="pill-no">' + T('Polling দিয়ে এই device চালানোই সম্ভব নয়', 'This device cannot be served by polling at all') + '</span>' : T('Polling idle-এও খরচ করে, তাই busy % তাকে বদলায় না।', 'Polling costs even when idle, so busy % does not change it.')}</p>
      </div>`;
  };
  box.addEventListener('click', e => { const p = e.target.closest('[data-pre]'); if (!p) return; cur = p.dataset.pre; v = { ...PRE[cur] }; draw(); });
  box.addEventListener('change', e => {
    const k = e.target.dataset && e.target.dataset.k; if (!k) return;
    const x = +e.target.value;
    if (!(x > 0) || (k === 'busy' && x > 100)) { M.shake(e.target); M.toast(T('ধনাত্মক মান দাও (busy ≤ 100)', 'Use a positive value (busy ≤ 100)')); e.target.value = v[k]; return; }
    v[k] = x; cur = ''; draw();
    const r = calc(); if (r.dma < r.poll && r.dma < 1) M.toast(T('DMA সবচেয়ে সস্তা ✓', 'DMA is cheapest ✓'));
  });
  draw();
};
