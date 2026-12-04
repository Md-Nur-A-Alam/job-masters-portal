/* Kernel deck data. T(bn, en). Numbers verified by script (scratchpad k3/verify.js). */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');

window.Q = {
  mb0:    { src: PR, a: 0, q: T('Silberschatz-এর নিয়মে <b>kernel mode</b>-এর mode bit কত?', "In Silberschatz's convention, the mode bit for <b>kernel mode</b> is…"),
            opts: ['0', '1', '2', '3'], s: T('<b>0 = kernel</b>, 1 = user', '<b>0 = kernel</b>, 1 = user') },
  notpriv:{ src: EX, a: 2, q: T('কোন instruction privileged হওয়া <b>উচিত নয়</b>?', 'Which instruction should <b>not</b> be privileged?'),
            opts: [T('Timer-এর মান set করা', 'Set the timer'), T('Interrupt বন্ধ করা', 'Turn off interrupts'), T('Trap (system call) instruction দেওয়া', 'Issue a trap (system call) instruction'), T('সরাসরি I/O device access', 'Access an I/O device directly')],
            s: T('Trap user mode থেকেই দিতে হয়, নইলে কেউ service চাইতে পারত না। এটি যা চালায় তা privileged।', 'The trap must be allowed in user mode, or no program could ask for service. What it runs is privileged.') },
  getpid: { src: EX, a: 1, q: T('একটি process <code>getpid()</code> ডেকে আবার চলতে থাকে। কী ঘটল?', 'A process calls <code>getpid()</code> and keeps running. What happened?'),
            opts: [T('Context switch, mode switch নয়', 'A context switch but no mode switch'), T('দুটি mode switch, context switch নয়', 'Two mode switches, no context switch'), T('কোনোটিই নয়', 'Neither'), T('Context switch ও page fault', 'A context switch and a page fault')],
            s: T('user→kernel→user = <b>2 mode switch</b>; একই process চলছে, তাই context switch নেই।', 'user→kernel→user = <b>2 mode switches</b>; same process, so no context switch.') },
  cycle:  { src: PR, a: 2, q: T('DMA controller মাঝে মাঝে এক cycle-এর জন্য CPU থেকে memory bus নেয়। একে বলে…', 'The DMA controller sometimes takes the memory bus from the CPU for a cycle. This is…'),
            opts: [T('Polling', 'Polling'), T('Spooling', 'Spooling'), T('Cycle stealing', 'Cycle stealing'), T('Thrashing', 'Thrashing')], s: T('<b>Cycle stealing</b>: CPU একটু দেরি পায়, interrupt পায় না।', '<b>Cycle stealing</b>: the CPU is delayed, not interrupted.') },
  spool:  { src: PR, a: 1, q: T('Printer-এর output disk-এ রেখে একসাথে অনেকে "print" করতে দেয়, printer একটা একটা করে job নেয়। এটি…', 'Output for a printer is held on disk so many programs can "print" at once while the printer takes one job at a time. This is…'),
            opts: [T('Caching', 'Caching'), T('Spooling', 'Spooling'), T('Double buffering', 'Double buffering'), T('Paging', 'Paging')], s: T('<b>Spooling</b>: interleave করা যায় না এমন device-এর জন্য disk queue।', '<b>Spooling</b>: a disk queue for a device that cannot interleave jobs.') },
  sock:   { src: PR, a: 1, q: T('<b>Socket</b>-এর সেরা সংজ্ঞা…', 'A <b>socket</b> is best defined as…'),
            opts: [T('শুধু একটি port number', 'A port number only'), T('IP address ও port দিয়ে চেনা যোগাযোগের endpoint', 'An endpoint for communication identified by IP address and port'), T('Network card', 'A network card'), T('এক machine-এর pipe', 'A one-machine pipe')],
            s: T('IP + port, আর kernel-এর buffer সহ একটি object।', 'IP + port, and a kernel object with buffers.') },
  bufcache:{ src: EX, a: 1, q: T('Buffer ও cache-এর মূল পার্থক্য: buffer…', 'The key difference: a buffer…'),
            opts: [T('সবসময় cache-এর চেয়ে দ্রুত', 'is always faster than a cache'), T('data-র একমাত্র কপি রাখতে পারে; cache রাখে অন্যত্র থাকা data-র কপি', 'may hold the only copy of data; a cache holds a copy of data stored elsewhere'), T('শুধু CPU ব্যবহার করে', 'is used only by the CPU'), T('disk-এ থাকে, cache RAM-এ', 'is on disk while a cache is in RAM')],
            s: T('Buffer = চলার পথের data; cache = দ্রুত কপি।', 'Buffer = data in transit; cache = a fast copy.') },
  single: { src: EX, a: 2, q: T('T = input/block, C = compute/block, M = move time। <b>Single buffering</b>-এ প্রতি block-এর সময়?', 'T = input per block, C = compute per block, M = move time. Time per block with <b>single buffering</b>?'),
            opts: ['T + C', 'max(C, T)', 'max(C, T) + M', 'T + C + M'], s: T('<b>max(C, T) + M</b>; double-এ M নেই।', '<b>max(C, T) + M</b>; double buffering drops M.') },
  modes10:{ src: EX, a: 10, q: T('একটি program open(), দুবার read(), একবার write(), তারপর close() ডাকে; কোনোটিই block করে না। কতগুলো mode switch?', 'A program calls open(), read() twice, write() once, then close(); none blocks. How many mode switches?'),
            s: T('5 system call × 2 = <b>10</b>; context switch 0', '5 system calls × 2 = <b>10</b>; 0 context switches') },
  int50:  { src: EX, a: 50, q: T('Device 50,000 byte/s দেয়। প্রতি byte-এ interrupt, প্রতিটিতে 10 µs CPU। CPU-র কত % খরচ?', 'A device delivers 50,000 bytes/s with one interrupt per byte costing 10 µs. What % of the CPU is used?'),
            s: T('50,000 × 10 µs = 0.5 s প্রতি সেকেন্ডে → <b>50%</b>', '50,000 × 10 µs = 0.5 s per second → <b>50%</b>') },
  dma625: { src: PR, a: 625, q: T('20,000 byte/s, DMA-তে 512-byte block, প্রতি block-এ 16 µs CPU। প্রতি সেকেন্ডে কত µs CPU?', '20,000 bytes/s by DMA in 512-byte blocks, 16 µs of CPU per block. CPU µs per second?'),
            h: T('block/s = 20,000 / 512', 'blocks/s = 20,000 / 512'), s: T('39.0625 × 16 = <b>625 µs</b> (0.0625%)', '39.0625 × 16 = <b>625 µs</b> (0.0625%)') },
  rate:   { src: EX, a: 25000, q: T('প্রতি byte-interrupt 4 µs। একটি device-এ CPU-র সর্বোচ্চ 10% দেওয়া যাবে। সর্বোচ্চ data rate (byte/s)?', 'Each byte-interrupt costs 4 µs. At most 10% of the CPU may go to one device. Maximum data rate (bytes/s)?'),
            s: T('0.1 s / 4 µs = <b>25,000 byte/s</b>', '0.1 s / 4 µs = <b>25,000 bytes/s</b>') },
  single11:{ src: PR, a: 11, q: T('T = 10, C = 6, M = 1 ms। Single buffering-এ প্রতি block কত ms?', 'T = 10, C = 6, M = 1 ms. Time per block (ms) with single buffering?'),
            s: T('max(6, 10) + 1 = <b>11 ms</b>', 'max(6, 10) + 1 = <b>11 ms</b>') },
  sb1100: { src: EX, a: 1100, q: T('50 block, T = 20, C = 12, M = 2 ms। Single buffering-এ মোট সময় (ms)?', '50 blocks, T = 20, C = 12, M = 2 ms. Total time (ms) with single buffering?'),
            s: T('(20 + 2) × 50 = <b>1,100 ms</b>', '(20 + 2) × 50 = <b>1,100 ms</b>') },
  db1000: { src: EX, a: 1000, q: T('একই অংক, double buffering-এ মোট সময় (ms)?', 'Same data with double buffering: total time (ms)?'),
            s: T('max(12, 20) × 50 = <b>1,000 ms</b>', 'max(12, 20) × 50 = <b>1,000 ms</b>') },
  eat20:  { src: EX, a: 20, q: T('Cache 10 ns, memory 100 ns, hit ratio 0.9, sequential model। EAT (ns)?', 'Cache 10 ns, memory 100 ns, hit ratio 0.9, sequential model. EAT (ns)?'),
            s: T('0.9 × 10 + 0.1 × 110 = <b>20 ns</b>', '0.9 × 10 + 0.1 × 110 = <b>20 ns</b>') },
  eatpar: { src: PR, a: 19, q: T('একই মান, কিন্তু cache ও memory parallel-এ খোঁজা হয়। EAT (ns)?', 'Same values, cache and memory searched in parallel. EAT (ns)?'),
            s: T('0.9 × 10 + 0.1 × 100 = <b>19 ns</b>', '0.9 × 10 + 0.1 × 100 = <b>19 ns</b>') },
  hit:    { src: EX, a: 0.95, q: T('Cache 10 ns, memory 100 ns, sequential। EAT = 15 ns হতে hit ratio কত?', 'Cache 10 ns, memory 100 ns, sequential. Which hit ratio gives EAT = 15 ns?'),
            h: T('EAT = 10 + (1 − h) × 100', 'EAT = 10 + (1 − h) × 100'), s: T('1 − h = 0.05 → <b>h = 0.95</b>', '1 − h = 0.05 → <b>h = 0.95</b>') }
};

window.L = [
  { ic: '0', t: T('Kernel ও dual mode', 'Kernel & dual mode'), term: 'Mode bit',
    learn: [T('Kernel সবসময় memory-তে থাকে, kernel mode-এ চলে।', 'The kernel stays resident and runs in kernel mode.'),
            T('Mode bit 0 = kernel, 1 = user; privileged instruction user mode-এ trap করে।', 'Mode bit 0 = kernel, 1 = user; privileged instructions trap in user mode.')],
    f: '0 = kernel · 1 = user', qs: ['mb0', 'notpriv'] },
  { ic: '⇅', t: T('System call', 'System calls'), term: 'Mode switch',
    learn: [T('প্রতিটি system call = 2 mode switch।', 'Every system call = 2 mode switches.'),
            T('Context switch মানে অন্য process চালানো।', 'A context switch means running another process.')],
    f: 'k calls → 2k mode switches', ex: { q: T('3 টি non-blocking system call', '3 non-blocking system calls'), steps: [T('3 × 2', '3 × 2'), T('= <b>6</b> mode switch, 0 context switch', '= <b>6</b> mode switches, 0 context switches')] },
    qs: ['getpid', 'modes10'] },
  { ic: '⇄', t: T('I/O ও DMA', 'I/O & DMA'), term: 'DMA',
    learn: [T('Interrupt-driven খরচ byte অনুযায়ী, DMA খরচ block অনুযায়ী।', 'Interrupt-driven cost scales with bytes; DMA cost with blocks.')],
    f: 'CPU% = rate × overhead', ex: { q: T('100,000 B/s, 4 µs/byte', '100,000 B/s, 4 µs per byte'), steps: [T('100,000 × 4 µs = 0.4 s', '100,000 × 4 µs = 0.4 s'), T('= <b>40%</b>', '= <b>40%</b>')] },
    qs: ['cycle', 'int50', 'dma625', 'rate'] },
  { ic: '▥', t: T('Buffer, cache, spool', 'Buffer, cache, spool'), term: 'max(C,T)',
    learn: [T('None T+C · single max(C,T)+M · double max(C,T)।', 'None T+C · single max(C,T)+M · double max(C,T).'),
            T('EAT: কোন model (sequential/parallel) তা লেখো।', 'EAT: state the model (sequential or parallel).')],
    f: 'EAT = h·c + (1−h)(c+m)', qs: ['single', 'bufcache', 'spool', 'single11', 'sb1100', 'db1000', 'eat20', 'eatpar', 'hit'] },
  { ic: '⌁', t: T('Socket', 'Sockets'), term: 'IP:port',
    learn: [T('Socket = যোগাযোগের endpoint (IP + port), kernel object।', 'Socket = communication endpoint (IP + port), a kernel object.'),
            T('Server: socket, bind, listen, accept; client: socket, connect।', 'Server: socket, bind, listen, accept; client: socket, connect.')],
    f: 'socket → bind → listen → accept', qs: ['sock'] }
];

window.SETS = {
  priv: { opts: [['p', T('Privileged', 'Privileged')], ['u', T('User mode-এ চলে', 'Allowed in user mode')]],
    items: [
      [T('Timer set করা', 'Set the timer'), 'p', T('নইলে CPU চিরকাল আটকে রাখা যেত', 'or a program could keep the CPU forever')],
      [T('syscall / int 0x80 (trap)', 'syscall / int 0x80 (trap)'), 'u', T('Service চাওয়ার একমাত্র পথ', 'the only way to ask for service')],
      [T('cli: interrupt বন্ধ', 'cli: disable interrupts'), 'p', T('Kernel নিয়ন্ত্রণ হারাবে', 'the kernel would lose control')],
      [T('নিজের memory-তে load/store', 'Load/store to your own memory'), 'u', T('সাধারণ instruction', 'ordinary instruction')],
      [T('Page-table base register (CR3) লেখা', 'Write the page-table base (CR3)'), 'p', T('অন্যের memory দেখা যেত', 'could map others\' memory')]
    ] },
  bsc: { opts: [['b', T('Buffer', 'Buffer')], ['c', T('Cache', 'Cache')], ['s', T('Spool', 'Spool')]],
    items: [
      [T('Keyboard-এর টাইপ করা অক্ষর জমা থাকে', 'Keystrokes held until the program reads them'), 'b', T('একমাত্র কপি, চলার পথে', 'only copy, in transit')],
      [T('তিনটি program-এর print job disk-এ লাইন ধরে', 'Three programs\' print jobs queued on disk'), 's', T('Printer interleave করতে পারে না', 'a printer cannot interleave')],
      [T('সম্প্রতি পড়া disk block RAM-এ রাখা', 'Recently read disk blocks kept in RAM'), 'c', T('Disk-এও কপি আছে', 'a copy also exists on disk')],
      [T('Network packet জোড়া লাগিয়ে message', 'Network packets reassembled into a message'), 'b', T('Transfer-size mismatch', 'transfer-size mismatch')],
      [T('CPU-র L1-এ memory word', 'A memory word in the CPU\'s L1'), 'c', T('দ্রুত কপি', 'a fast copy')]
    ] }
};

/* System-call tracer on #trace: counts mode switches and context switches */
window.WIDGETS = M => {
  const box = M.$('#trace'); if (!box) return;
  const ACT = {
    getpid: { l: 'getpid()', mode: 2, ctx: 0, sw: false, log: [M.T('trap → mode bit 0 → sys_getpid', 'trap → mode bit 0 → sys_getpid'), M.T('sysret → mode bit 1, একই process', 'sysret → mode bit 1, same process')] },
    write:  { l: 'write()', mode: 2, ctx: 0, sw: false, log: [M.T('trap → buf kernel buffer-এ copy', 'trap → buf copied to a kernel buffer'), M.T('return → mode bit 1, একই process', 'return → mode bit 1, same process')] },
    readb:  { l: M.T('read() block করে', 'read() blocks'), mode: 2, ctx: 1, sw: true, log: [M.T('trap → data নেই → process block', 'trap → no data → process blocks'), M.T('scheduler: context switch', 'scheduler: context switch'), M.T('return to user, অন্য process', 'return to user in the other process')] },
    timer:  { l: M.T('Timer interrupt (slice শেষ)', 'Timer interrupt (slice over)'), mode: 2, ctx: 1, sw: true, log: [M.T('interrupt → mode bit 0', 'interrupt → mode bit 0'), M.T('time slice শেষ → context switch', 'slice expired → context switch'), M.T('return to user, অন্য process', 'return to user in the other process')] }
  };
  let st;
  const reset = () => { st = { mode: 0, ctx: 0, run: 1, bit: 1, log: [], calls: 0 }; draw(); };
  const draw = () => {
    box.innerHTML = `
      <div>
        <div class="tiles" style="margin-bottom:10px">
          ${[1, 2].map(p => `<span class="tile ${st.run === p ? 'hi' : 'dim'}" style="min-width:90px"><b>P${p}</b><small>${st.run === p ? M.T('চলছে', 'running') : M.T('অপেক্ষায়', 'waiting')}</small></span>`).join('')}
          <span class="tile ${st.bit ? 'pl' : 'co'}" style="min-width:150px"><b>${st.bit}</b><small>mode bit · ${st.bit ? 'USER' : 'KERNEL'}</small></span>
        </div>
        <div class="ctl" style="margin-bottom:8px">${Object.entries(ACT).map(([k, a]) => `<button class="sm" data-a="${k}">${a.l}</button>`).join('')}</div>
        <div class="ctl"><button class="sm" data-seq="1">${M.T('open, read, read, write, close চালাও', 'Run open, read, read, write, close')}</button><button class="sm" data-reset="1">${M.T('আবার শুরু', 'Reset')}</button></div>
        <div class="algo" style="margin-top:10px;font-size:14px;min-height:150px;white-space:normal">${st.log.slice(-6).map(x => '<div>' + x + '</div>').join('') || M.T('একটি বোতাম চাপো…', 'Press a button…')}</div>
      </div>
      <div class="card">
        <span class="label"><i></i>${M.T('গণনা', 'Counters')}</span>
        <div class="kv" style="margin-top:8px;font-size:20px">
          <span>${M.T('Mode switch', 'Mode switches')}</span><span class="big2" style="font-size:36px">${st.mode}</span>
          <span>${M.T('Context switch', 'Context switches')}</span><span class="big2" style="font-size:36px;color:var(--hot)">${st.ctx}</span>
          <span>${M.T('Kernel-এ প্রবেশ', 'Kernel entries')}</span><span><b>${st.mode / 2}</b></span>
        </div>
        <p class="mut" style="margin-top:10px">${M.T('প্রতিটি kernel প্রবেশ = 2 mode switch। Context switch হয় শুধু অন্য process চালালে।', 'Each kernel entry = 2 mode switches. A context switch happens only when another process runs.')}</p>
      </div>`;
  };
  const apply = k => {
    const a = ACT[k];
    st.mode += a.mode; st.ctx += a.ctx;
    a.log.forEach(x => st.log.push(`<b>P${st.run}</b> ${a.l}: ${x}`));
    if (a.sw) st.run = st.run === 1 ? 2 : 1;
    st.bit = 0; draw(); setTimeout(() => { st.bit = 1; draw(); }, 450);
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (b) { apply(b.dataset.a); return; }
    if (e.target.closest('[data-reset]')) { reset(); return; }
    if (e.target.closest('[data-seq]')) {
      reset();
      ['open()', 'read()', 'read()', 'write()', 'close()'].forEach(n => { st.mode += 2; st.log.push(`<b>P1</b> ${n}: ${M.T('trap → kernel → return (block করেনি)', 'trap → kernel → return (did not block)')}`); });
      draw();
      M.toast(M.T('10 mode switch, 0 context switch ✓', '10 mode switches, 0 context switches ✓')); M.confetti(30);
    }
  });
  reset();
};
