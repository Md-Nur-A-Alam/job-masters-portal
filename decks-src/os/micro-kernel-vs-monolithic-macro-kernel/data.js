/* Microkernel vs monolithic deck data. T(bn, en). Numbers verified by script (scratchpad k3/verify.js). */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');

window.Q = {
  drivers:{ src: PR, a: 1, q: T('<b>Monolithic</b> kernel-এ device driver ও file system কোথায় চলে?', 'In a <b>monolithic</b> kernel, device drivers and file systems run in…'),
            opts: [T('User mode-এ আলাদা server হিসেবে', 'user mode as separate servers'), T('Kernel mode-এ, বাকি kernel-এর একই address space-এ', 'kernel mode, in the same address space as the rest of the kernel'), T('Virtual machine-এ', 'a virtual machine'), T('Firmware-এ', 'firmware')],
            s: T('সব এক address space-এ kernel mode-এ, function call দিয়ে যোগাযোগ।', 'All in one address space in kernel mode, talking by function calls.') },
  qnx:    { src: PR, a: 2, q: T('কোনটি <b>microkernel</b>-ভিত্তিক OS?', 'Which is a <b>microkernel</b>-based OS?'),
            opts: ['Linux', 'MS-DOS', 'QNX', T('Traditional UNIX', 'Traditional UNIX')], s: T('<b>QNX</b> (গাড়ি, medical device)। বাকিগুলো monolithic/simple।', '<b>QNX</b> (cars, medical devices). The others are monolithic or simple.') },
  inmicro:{ src: EX, a: 2, q: T('কোন service সাধারণত microkernel-এর <b>ভেতরে</b> থাকে?', 'Which service is normally kept <b>inside</b> a microkernel?'),
            opts: [T('File system', 'File system'), T('Device drivers', 'Device drivers'), T('IPC (message passing)', 'Inter-process communication (message passing)'), T('Network stack', 'Network protocol stack')],
            s: T('ভেতরে: IPC, address space, thread, low-level scheduling, interrupt dispatch।', 'Inside: IPC, address spaces, threads, low-level scheduling, interrupt dispatch.') },
  perf:   { src: PR, a: 1, q: T('Microkernel-এর প্রধান performance সমস্যার কারণ…', "A microkernel's main performance cost comes from…"),
            opts: [T('Kernel space-এ অনেক driver', 'too many drivers in kernel space'), T('Message passing: বাড়তি mode switch, context switch, copy', 'message passing: extra mode switches, context switches and copies'), T('Virtual memory নেই', 'no virtual memory'), T('খুব বড় kernel binary', 'a very large kernel binary')],
            s: T('প্রতিটি অনুরোধে kernel হয়ে server-এ message।', 'Every request travels as messages through the kernel to a server.') },
  linux:  { src: EX, a: 1, q: T('Linux loadable kernel module সমর্থন করে। তাই Linux…', 'Linux supports loadable kernel modules. Linux is therefore…'),
            opts: [T('Microkernel', 'a microkernel'), T('Modular component সহ monolithic kernel', 'a monolithic kernel with loadable modules'), T('Exokernel', 'an exokernel'), T('THE-এর মতো layered', 'a layered kernel like THE')],
            s: T('Module kernel mode-এ চলে → এখনও <b>monolithic</b>।', 'Modules run in kernel mode → still <b>monolithic</b>.') },
  nt:     { src: PR, a: 2, q: T('Windows NT পরিবার (Windows 10/11)-এর kernel সাধারণত…', 'The Windows NT family (10/11) kernel is usually described as…'),
            opts: [T('Pure microkernel', 'pure microkernel'), T('Pure monolithic', 'pure monolithic'), T('Hybrid kernel', 'hybrid kernel'), T('Exokernel', 'exokernel')], s: T('<b>Hybrid</b>: microkernel নকশা, service kernel space-এ।', '<b>Hybrid</b>: microkernel design, services in kernel space.') },
  xnu:    { src: PR, a: 1, q: T('macOS-এর XNU kernel কী মিলিয়ে তৈরি?', "macOS's XNU kernel combines…"),
            opts: ['Linux + Mach', 'Mach + BSD', 'MINIX + BSD', 'L4 + Windows NT'], s: T('<b>Mach + BSD</b> (+ I/O Kit) এক kernel address space-এ।', '<b>Mach + BSD</b> (+ I/O Kit) in one kernel address space.') },
  layer:  { src: EX, a: 1, q: T('Layered approach-এর প্রধান সমস্যা…', 'The main difficulty of the layered approach is…'),
            opts: [T('Layer আলাদা debug করা যায় না', 'layers cannot be debugged separately'), T('Layer ঠিক করা কঠিন (শুধু নিচেরটা ব্যবহার), আর অনেক layer পার হওয়ার overhead', 'defining the layers (each uses only lower ones) and the overhead of many layers'), T('Layer user mode-এ চলে', 'layers run in user mode'), T('Multiprogramming হয় না', 'no multiprogramming')],
            s: T('Backing-store driver বনাম scheduler: কে নিচে? দুজনেই দুজনকে চায়।', 'Backing-store driver vs scheduler: which goes lower? Each needs the other.') },
  exo:    { src: EX, a: 1, q: T('<b>Exokernel</b> microkernel থেকে আলাদা কারণ এটি…', 'An <b>exokernel</b> differs from a microkernel because it…'),
            opts: [T('সব driver kernel mode-এ রাখে', 'puts all drivers in kernel mode'), T('কোনো abstraction দেয় না; শুধু hardware নিরাপদে ভাগ করে, app নিজের library OS আনে', 'provides no abstractions; it only multiplexes hardware, and apps link a library OS'), T('কোনো protection নেই', 'has no protection'), T('শুধু batch system-এ', 'is only for batch systems')],
            s: T('Exokernel = শুধু multiplexing + library OS।', 'Exokernel = multiplexing only + library OS.') },
  micro9: { src: EX, a: 9, q: T('Mode switch 0.5 µs, context switch 2 µs, কাজ 3 µs। এক server-এ যাওয়া-আসা করা microkernel read() কত µs?', 'Mode switch 0.5 µs, context switch 2 µs, work 3 µs. Microkernel read() via one server: µs?'),
            h: T('4 mode + 2 context + কাজ', '4 mode + 2 context + work'), s: T('4(0.5) + 2(2) + 3 = <b>9 µs</b> (monolithic 4 µs)', '4(0.5) + 2(2) + 3 = <b>9 µs</b> (monolithic 4 µs)') },
  hop15:  { src: EX, a: 15, q: T('একই খরচ, কিন্তু file server আবার আলাদা disk-driver server-কে ডাকে। মোট µs?', 'Same costs, but the file server also calls a separate disk-driver server. Total µs?'),
            s: T('8(0.5) + 4(2) + 3 = <b>15 µs</b> (অনুপাত 3.75)', '8(0.5) + 4(2) + 3 = <b>15 µs</b> (ratio 3.75)') },
  extra6: { src: PR, a: 6, q: T('Mode 0.5 µs, context 2 µs। প্রতিটি বাড়তি server hop কত µs বাড়ায়?', 'Mode 0.5 µs, context 2 µs. How many µs does each extra server hop add?'),
            s: T('4 × 0.5 + 2 × 2 = <b>6 µs</b>', '4 × 0.5 + 2 × 2 = <b>6 µs</b>') },
  m7:     { src: EX, a: 7, q: T('Mode switch 1 µs, context switch 3 µs, কাজ 5 µs। Monolithic-এ একটি request কত µs?', 'Mode switch 1 µs, context switch 3 µs, work 5 µs. One request in a monolithic kernel: µs?'),
            s: T('2(1) + 5 = <b>7 µs</b>', '2(1) + 5 = <b>7 µs</b>') },
  mi15:   { src: EX, a: 15, q: T('একই খরচে microkernel, এক server-এ যাওয়া-আসা। কত µs?', 'Same costs, microkernel, one server round trip: µs?'),
            s: T('4(1) + 2(3) + 5 = <b>15 µs</b>; slowdown ≈ 2.14×', '4(1) + 2(3) + 5 = <b>15 µs</b>; slowdown ≈ 2.14×') },
  chain21:{ src: EX, a: 21, q: T('Mode 0.5, context 2, কাজ 3 µs। Request 3 টি server-এর chain পার হয় (প্রতিটি একটি round trip)। কত µs?', 'Mode 0.5, context 2, work 3 µs. The request passes a chain of 3 servers (one round trip each). µs?'),
            s: T('12(0.5) + 6(2) + 3 = <b>21 µs</b>; 21/4 = 5.25×', '12(0.5) + 6(2) + 3 = <b>21 µs</b>; 21/4 = 5.25×') },
  cpu045: { src: PR, a: 0.45, q: T('প্রতি সেকেন্ডে 50,000 request, প্রতিটি 9 µs (microkernel)। প্রতি সেকেন্ডে কত s CPU?', '50,000 requests per second at 9 µs each (microkernel). CPU seconds per second?'),
            s: T('50,000 × 9 µs = <b>0.45 s</b> (monolithic 0.2 s)', '50,000 × 9 µs = <b>0.45 s</b> (monolithic 0.2 s)') },
  bugs:   { src: PR, a: 40000, q: T('প্রতি 1,000 লাইনে 2 bug ধরলে 20 million লাইনের monolithic kernel-এর privileged code-এ কত bug?', 'At 2 bugs per 1,000 lines, how many bugs in a 20-million-line monolithic kernel\'s privileged code?'),
            s: T('20,000,000 / 1,000 × 2 = <b>40,000</b>', '20,000,000 / 1,000 × 2 = <b>40,000</b>') },
  bugs20: { src: PR, a: 20, q: T('একই হারে 10,000 লাইনের microkernel-এ কত bug?', 'Same rate, a 10,000-line microkernel: how many bugs?'),
            s: T('10 × 2 = <b>20</b>; বাকি bug user-mode server-এ', '10 × 2 = <b>20</b>; the rest live in user-mode servers') }
};

window.L = [
  { ic: 'M', t: T('Monolithic', 'Monolithic'), term: 'One address space',
    learn: [T('সব service kernel mode-এ, function call দিয়ে।', 'All services in kernel mode, talking by function calls.'),
            T('দ্রুত, কিন্তু একটি driver bug পুরো সিস্টেম ফেলে দিতে পারে।', 'Fast, but one driver bug can crash everything.')],
    f: 'Linux, UNIX, BSD', qs: ['drivers', 'linux'] },
  { ic: '≡', t: T('Layered', 'Layered'), term: 'THE',
    learn: [T('Layer i শুধু নিচের layer ব্যবহার করে।', 'Layer i uses only the layers below it.')],
    f: 'easy debug · hard to define · slow', qs: ['layer'] },
  { ic: 'μ', t: T('Microkernel', 'Microkernel'), term: 'Message passing',
    learn: [T('Kernel-এ শুধু IPC, address space, thread, interrupt।', 'Only IPC, address spaces, threads and interrupts in the kernel.'),
            T('Driver ও file system user-mode server।', 'Drivers and file systems are user-mode servers.')],
    f: 'Mach, QNX, L4, seL4, MINIX 3', qs: ['inmicro', 'qnx', 'perf'] },
  { ic: 'H', t: T('Modular, hybrid, exokernel', 'Modular, hybrid, exokernel'), term: 'NT, XNU',
    learn: [T('Module kernel mode-এ চলে; hybrid = microkernel নকশা + kernel-space service।', 'Modules run in kernel mode; hybrid = microkernel design + kernel-space services.'),
            T('Exokernel শুধু hardware ভাগ করে; app-এর library OS।', 'An exokernel only multiplexes hardware; apps bring a library OS.')],
    f: 'Windows NT · macOS XNU', qs: ['nt', 'xnu', 'exo'] },
  { ic: 'µs', t: T('খরচের অংক', 'Cost maths'), term: 'Overhead',
    learn: [T('Monolithic: 2 mode switch + কাজ।', 'Monolithic: 2 mode switches + work.'),
            T('প্রতিটি server round trip: 4 mode + 2 context switch।', 'Each server round trip: 4 mode + 2 context switches.')],
    f: 'T = 4h·ms + 2h·cs + W', ex: { q: T('ms 1, cs 2, W 6, h = 1', 'ms 1, cs 2, W 6, h = 1'), steps: [T('Monolithic 2 + 6 = 8', 'Monolithic 2 + 6 = 8'), T('Micro 4 + 4 + 6 = <b>14</b>, 1.75×', 'Micro 4 + 4 + 6 = <b>14</b>, 1.75×')] },
    qs: ['micro9', 'hop15', 'extra6', 'm7', 'mi15', 'chain21', 'cpu045', 'bugs', 'bugs20'] }
];

window.SETS = {
  where: { opts: [['k', T('Kernel mode', 'Kernel mode')], ['u', T('User-mode server', 'User-mode server')]],
    items: [
      [T('IPC (message passing)', 'IPC (message passing)'), 'k', T('Microkernel-এর মূল কাজ', 'the microkernel\'s core job')],
      [T('File system', 'File system'), 'u', T('File server', 'a file server')],
      [T('Disk driver', 'Disk driver'), 'u', T('Crash করলে restart করা যায়', 'restartable if it crashes')],
      [T('Low-level interrupt dispatch', 'Low-level interrupt dispatch'), 'k', T('Hardware-এর একদম কাছে', 'right next to the hardware')],
      [T('TCP/IP stack', 'TCP/IP stack'), 'u', T('Network server', 'a network server')]
    ] },
  struct: { opts: [['m', T('Monolithic', 'Monolithic')], ['u', T('Microkernel', 'Microkernel')], ['h', T('Hybrid', 'Hybrid')], ['l', T('Layered', 'Layered')]],
    items: [
      ['Linux', 'm', T('Module থাকলেও monolithic', 'monolithic even with modules')],
      ['QNX Neutrino', 'u', T('গাড়ি, medical', 'cars, medical')],
      ['Windows 11', 'h', T('NT: kernel + Executive kernel mode-এ', 'NT: kernel + Executive in kernel mode')],
      ['THE (Dijkstra)', 'l', T('ছয় layer', 'six layers')],
      ['macOS XNU', 'h', T('Mach + BSD এক space-এ', 'Mach + BSD in one space')]
    ] }
};

/* Request-cost tracer on #cost: monolithic vs microkernel overhead */
window.WIDGETS = M => {
  const box = M.$('#cost'); if (!box) return;
  const PRE = [{ ms: 0.5, cs: 2, w: 3 }, { ms: 1, cs: 3, w: 5 }, { ms: 1, cs: 2, w: 6 }];
  let pi = 0, h = 1, rate = 100000;
  const r2 = x => Math.round(x * 100) / 100;
  const mono = c => 2 * c.ms + c.w;
  const micro = (c, h) => 4 * h * c.ms + 2 * h * c.cs + c.w;
  const draw = () => {
    const c = PRE[pi], tm = mono(c), tu = micro(c, h), mx = Math.max(tu, 1);
    const bar = (lbl, parts, col) => {
      let x = 120; const seg = parts.map(([v, f, t]) => { const w = v / mx * 380; const s = `<rect x="${x}" y="0" width="${w}" height="34" fill="${f}"/>${w > 26 ? `<text x="${x + w / 2}" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="${t}">${r2(v)}</text>` : ''}`; x += w; return s; }).join('');
      return `<g>${seg}<text x="0" y="22" font-size="13" font-weight="800" fill="${col}">${lbl}</text></g>`;
    };
    box.innerHTML = `
      <div>
        <div class="ctl" style="margin-bottom:8px"><b>${M.T('খরচ', 'Costs')}</b>${PRE.map((p, i) => `<button class="sm ${i === pi ? 'on' : ''}" data-pi="${i}">ms ${p.ms} · cs ${p.cs} · W ${p.w}</button>`).join('')}</div>
        <div class="ctl" style="margin-bottom:8px"><b>${M.T('Server hop', 'Server hops')}</b>${[1, 2, 3].map(k => `<button class="sm ${k === h ? 'on' : ''}" data-h="${k}">${k}</button>`).join('')}
          <b style="margin-left:10px">${M.T('Request/s', 'Requests/s')}</b>${[50000, 100000].map(k => `<button class="sm ${k === rate ? 'on' : ''}" data-r="${k}">${k.toLocaleString('en-US')}</button>`).join('')}</div>
        <svg class="fig" viewBox="0 0 510 110" role="img" aria-label="Request time bars">
          <g transform="translate(0,6)">${bar('Monolithic', [[2 * c.ms, 'var(--accent)', 'var(--on-accent)'], [c.w, 'var(--ok)', '#fff']], 'var(--primary)')}</g>
          <g transform="translate(0,60)">${bar('Microkernel', [[4 * h * c.ms, 'var(--accent)', 'var(--on-accent)'], [2 * h * c.cs, 'var(--hot)', '#fff'], [c.w, 'var(--ok)', '#fff']], 'var(--hot)')}</g>
        </svg>
        <p class="mut" style="margin-top:4px"><span class="pill-w">mode</span> <span class="pill-no">context</span> <span class="pill-ok">work</span> · µs</p>
      </div>
      <div class="card">
        <span class="label"><i></i>${M.T('একটি read()', 'One read()')}</span>
        <div class="kv" style="margin-top:8px">
          <span>Monolithic</span><span>2 × ${c.ms} + ${c.w} = <b>${r2(tm)} µs</b></span>
          <span>Microkernel</span><span>${4 * h} × ${c.ms} + ${2 * h} × ${c.cs} + ${c.w} = <b>${r2(tu)} µs</b></span>
          <span>${M.T('অনুপাত', 'Ratio')}</span><span><b>${r2(tu / tm)}×</b></span>
          <span>${M.T('প্রতি hop বাড়তি', 'Extra per hop')}</span><span>${r2(4 * c.ms + 2 * c.cs)} µs</span>
          <span>CPU s/s (mono)</span><span>${r2(rate * tm / 1e6)} s</span>
          <span>CPU s/s (micro)</span><span>${r2(rate * tu / 1e6)} s ${rate * tu / 1e6 > 1 ? '<span class="pill-no">&gt; 1 CPU!</span>' : ''}</span>
        </div>
        <p class="mut" style="margin-top:8px">${M.T('কাজ (W) একই; বদলায় শুধু overhead।', 'The work W is identical; only the overhead changes.')}</p>
      </div>`;
  };
  box.addEventListener('click', e => {
    const a = e.target.closest('[data-pi]'); if (a) { pi = +a.dataset.pi; draw(); return; }
    const b = e.target.closest('[data-h]'); if (b) { h = +b.dataset.h; draw(); if (h === 3) M.toast(M.T('৩ hop: overhead অনেক বেড়ে গেল', '3 hops: the overhead piles up')); return; }
    const c = e.target.closest('[data-r]'); if (c) { rate = +c.dataset.r; draw(); const cc = PRE[pi]; if (rate * micro(cc, h) / 1e6 > 1) { M.shake(c); M.toast(M.T('এক CPU-তে কুলাবে না!', 'More than one CPU needed!')); } }
  });
  draw();
};
