/* OS definition, goals & architecture deck data. T(bn, en). Numbers verified by script (scratchpad k3/verify.js). */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');

window.Q = {
  def:   { src: PR, a: 1, q: T('Operating system প্রধানত কী হিসেবে কাজ করে?', 'An operating system acts primarily as…'),
           opts: [T('user program-এর compiler', 'a compiler for user programs'), T('user ও hardware-এর মাঝে intermediary', 'an intermediary between the user and the hardware'), T('system file-এর database', 'a database of system files'), T('CPU-এর একটি hardware অংশ', 'a hardware part of the CPU')],
           s: T('Silberschatz: hardware manage করে এবং <b>intermediary</b> হিসেবে কাজ করে। Compiler একটি system program।', 'Silberschatz: it manages hardware and acts as an <b>intermediary</b>. A compiler is a system program.') },
  comp4: { src: PR, a: 2, q: T('Computer system-এর abstract view-এর চারটি component-এর মধ্যে কোনটি <b>নয়</b>?', 'Which is <b>not</b> one of the four components in the abstract view of a computer system?'),
           opts: [T('Hardware', 'Hardware'), T('Operating system', 'Operating system'), T('Compiler vendor', 'Compiler vendor'), T('Users', 'Users')],
           s: T('চারটি: hardware, OS, application/system programs, users। Vendor কোনো component নয়।', 'The four: hardware, OS, application/system programs, users. A vendor is not a component.') },
  kernel:{ src: PR, a: 1, q: T('যে program কম্পিউটারে সবসময় চলে তাকে বলে…', 'The one program running at all times on the computer is the…'),
           opts: [T('Shell', 'Shell'), T('Kernel', 'Kernel'), T('Bootstrap loader', 'Bootstrap loader'), T('Command interpreter', 'Command interpreter')],
           s: T('<b>Kernel</b>। Bootstrap শুধু power-on-এ চলে; shell user mode-এর system program।', 'The <b>kernel</b>. The bootstrap runs only at power-on; the shell is a user-mode system program.') },
  stall: { src: EX, a: 1, q: T('Stallings-এর তিনটি OS objective কোনগুলো?', "Stallings' three OS objectives are…"),
           opts: [T('Speed, cost, size', 'Speed, cost, size'), T('Convenience, efficiency, ability to evolve', 'Convenience, efficiency, ability to evolve'), T('Security, portability, throughput', 'Security, portability, throughput'), T('Multitasking, multiprocessing, multithreading', 'Multitasking, multiprocessing, multithreading')],
           s: T('<b>Convenience, efficiency, ability to evolve</b>। বাকিগুলোও goal, কিন্তু Stallings-এর তিনটি নয়।', '<b>Convenience, efficiency, ability to evolve</b>. The others are goals too, but not his named three.') },
  ctrl:  { src: PR, a: 1, q: T('OS-কে <b>control program</b> বলা হয় কারণ এটি…', 'Calling the OS a <b>control program</b> stresses that it…'),
           opts: [T('high-level code-কে machine code করে', 'translates high-level code'), T('ভুল ও অপব্যবহার ঠেকাতে user program-এর execution নিয়ন্ত্রণ করে', 'manages execution of user programs to prevent errors and improper use'), T('GUI দেয়', 'provides a GUI'), T('file স্থায়ীভাবে রাখে', 'stores files permanently')],
           s: T('Execution ও I/O তদারকি করে, যাতে কেউ সিস্টেমের ক্ষতি করতে না পারে।', 'It supervises execution and I/O so programs cannot misuse the system.') },
  space: { src: PR, a: 1, q: T('একই মুহূর্তে main memory কয়েকটি process-এর মধ্যে ভাগ করা কীসের উদাহরণ?', 'Main memory divided among several processes at the same moment is…'),
           opts: [T('Time multiplexing', 'Time multiplexing'), T('Space multiplexing', 'Space multiplexing'), T('Spooling', 'Spooling'), T('Thrashing', 'Thrashing')],
           s: T('Memory ভাগ হয় <b>space</b>-এ; CPU ভাগ হয় time-এ।', 'Memory is shared in <b>space</b>; the CPU is shared in time.') },
  topdown:{ src: PR, a: 1, q: T('Tanenbaum-এর <b>top-down</b> view-এ OS হলো…', "In Tanenbaum's <b>top-down</b> view the OS is…"),
           opts: [T('Resource manager', 'A resource manager'), T('Extended (abstract) machine', 'An extended (abstract) machine'), T('Control program', 'A control program'), T('Bootstrap program', 'A bootstrap program')],
           s: T('Top-down = hardware লুকিয়ে সহজ abstraction। Bottom-up = resource manager।', 'Top-down = hide hardware behind abstractions. Bottom-up = resource manager.') },
  prog:  { src: PR, a: 2, q: T('Program ও process সম্পর্কে কোনটি সঠিক?', 'Which is correct about a program and a process?'),
           opts: [T('দুটোই passive', 'Both are passive'), T('Program active, process passive', 'A program is active; a process is passive'), T('Program passive; process হলো চলমান program (active)', 'A program is passive; a process is a program in execution (active)'), T('দুটো একই', 'They are identical')],
           s: T('Program = disk-এর file; process-এর PC, register, stack, resource আছে।', 'A program is a file on disk; a process has a PC, registers, stack and resources.') },
  svc:   { src: EX, a: 2, q: T('কোনটি সরাসরি <b>user</b>-কে সাহায্য করার OS service নয়?', 'Which is <b>not</b> an OS service that helps the <i>user</i> directly?'),
           opts: [T('Program execution', 'Program execution'), T('File-system manipulation', 'File-system manipulation'), T('Accounting', 'Accounting of resource usage'), T('Error detection', 'Error detection')],
           s: T('Accounting (resource allocation ও protection-এর সাথে) <b>system</b>-কে efficient রাখে।', 'Accounting (with allocation and protection) keeps the <b>system</b> efficient.') },
  u4:    { src: EX, a: 59.04, q: T('প্রতিটি program 80% সময় I/O-র অপেক্ষায়। Memory-তে 4 টি program থাকলে CPU utilisation কত %?', 'Each program waits for I/O 80% of the time. CPU utilisation (%) with 4 programs?'),
           h: T('U = 1 − pⁿ', 'U = 1 − pⁿ'), s: T('1 − 0.8⁴ = 1 − 0.4096 = <b>59.04%</b> (40.96% হলো idle, ফাঁদ)', '1 − 0.8⁴ = 1 − 0.4096 = <b>59.04%</b> (40.96% is the idle trap)') },
  ser50: { src: PR, a: 50, q: T('A ও B দুটো job: CPU 5 → I/O 15 → CPU 5 ms। পরপর (serial) চালালে মোট সময় (ms)?', 'Jobs A and B: CPU 5 → I/O 15 → CPU 5 ms each. Total time (ms) when run one after another?'),
           s: T('প্রতিটি 25 ms → মোট <b>50 ms</b>; CPU busy 20 → U = 40%', 'Each 25 ms → <b>50 ms</b>; CPU busy 20 → U = 40%') },
  ov30:  { src: PR, a: 30, q: T('একই দুটো job, OS overlap করলে (একজনের I/O-র সময় অন্যজন CPU পায়)। মোট সময় (ms)?', 'Same two jobs, with the OS overlapping one job\'s I/O with the other\'s CPU. Total time (ms)?'),
           s: T('A 0–5, B 5–10, idle 10–20, A 20–25, B 25–30 → <b>30 ms</b>, U = 66.7%', 'A 0–5, B 5–10, idle 10–20, A 20–25, B 25–30 → <b>30 ms</b>, U = 66.7%') },
  o18:   { src: EX, a: 18, q: T('A ও B: CPU 4 → I/O 6 → CPU 4 ms, আলাদা device। Overlap করলে মোট সময় (ms)?', 'A and B: CPU 4 → I/O 6 → CPU 4 ms, own devices. Total time (ms) with overlap?'),
           h: T('A-এর I/O 4–10, B-এর I/O 8–14', "A's I/O 4–10, B's I/O 8–14"), s: T('A 0–4, B 4–8, idle 8–10, A 10–14, B 14–18 → <b>18 ms</b>; U = 16/18 = 88.89%', 'A 0–4, B 4–8, idle 8–10, A 10–14, B 14–18 → <b>18 ms</b>; U = 16/18 = 88.89%') },
  u10:   { src: EX, a: 89.26, q: T('p = 0.8, n = 10 হলে CPU utilisation কত % (দুই দশমিক)?', 'p = 0.8, n = 10: CPU utilisation in % (2 decimals)?'),
           s: T('1 − 0.8¹⁰ = 1 − 0.1074 = <b>89.26%</b>', '1 − 0.8¹⁰ = 1 − 0.1074 = <b>89.26%</b>') },
  n11:   { src: EX, a: 11, q: T('p = 0.8। কমপক্ষে 90% utilisation-এর জন্য ন্যূনতম কতগুলো process?', 'p = 0.8. Minimum number of processes for at least 90% utilisation?'),
           h: T('0.8ⁿ ≤ 0.1', '0.8ⁿ ≤ 0.1'), s: T('n ≥ ln0.1/ln0.8 = 10.32 → <b>11</b> (n = 10 দেয় মাত্র 89.26%)', 'n ≥ ln 0.1 / ln 0.8 = 10.32 → <b>11</b> (n = 10 gives only 89.26%)') },
  uni20: { src: PR, a: 20, q: T('একটি program 10 ms compute করে, 40 ms I/O-র অপেক্ষা করে। Uniprogramming-এ CPU utilisation কত %?', 'A program computes 10 ms then waits 40 ms for I/O. CPU utilisation (%) under uniprogramming?'),
           s: T('10/(10+40) = <b>20%</b>, তাই p = 0.8', '10/(10+40) = <b>20%</b>, so p = 0.8') },
  u3:    { src: EX, a: 48.8, q: T('ওই program-এর মতো 3 টি program (p = 0.8)। 1 − pⁿ model অনুযায়ী utilisation কত %?', 'Three such programs (p = 0.8). Utilisation (%) predicted by 1 − pⁿ?'),
           s: T('1 − 0.512 = <b>48.8%</b>', '1 − 0.512 = <b>48.8%</b>') },
  n7:    { src: PR, a: 7, q: T('p = 0.9। কমপক্ষে 50% utilisation-এর জন্য ন্যূনতম n?', 'p = 0.9. Minimum n for at least 50% utilisation?'),
           h: T('0.9ⁿ ≤ 0.5', '0.9ⁿ ≤ 0.5'), s: T('n = 6 → 46.86%, n = 7 → 52.17% → <b>7</b>', 'n = 6 → 46.86%, n = 7 → 52.17% → <b>7</b>') }
};

window.L = [
  { ic: '?', t: T('সংজ্ঞা ও ভূমিকা', 'Definition & roles'), term: 'Resource manager',
    learn: [T('তিনটি শব্দ: manages, serves, intermediary।', 'Three key words: manages, serves, intermediary.'),
            T('Bottom-up: resource manager; top-down: extended machine।', 'Bottom-up: resource manager; top-down: extended machine.'),
            T('CPU ভাগ time-এ, memory ভাগ space-এ।', 'CPU is shared in time, memory in space.')],
    f: 'OS = manage + serve + intermediary', qs: ['def', 'topdown', 'space'] },
  { ic: '★', t: T('লক্ষ্য', 'Goals'), term: 'Objectives',
    learn: [T('Stallings: convenience, efficiency, ability to evolve।', 'Stallings: convenience, efficiency, ability to evolve.'),
            T('Control program ভুল ও অপব্যবহার ঠেকায়।', 'The control program prevents errors and misuse.')],
    f: 'convenience ⇄ efficiency', qs: ['stall', 'ctrl'] },
  { ic: '▤', t: T('Figure ও component', 'Figures & components'), term: 'Architecture',
    learn: [T('চার স্তর: users → programs → OS → hardware।', 'Four layers: users → programs → OS → hardware.'),
            T('System-call interface user mode ও kernel mode আলাদা করে।', 'The system-call interface separates user mode and kernel mode.')],
    f: 'users / programs / OS / hardware', qs: ['comp4', 'kernel', 'prog', 'svc'] },
  { ic: '%', t: T('Efficiency অংক', 'Efficiency maths'), term: '1 − pⁿ',
    learn: [T('Overlap করলে CPU কম বসে থাকে।', 'Overlapping CPU and I/O keeps the CPU busy.'),
            T('pⁿ = সব process অপেক্ষায় = CPU idle।', 'pⁿ = all processes waiting = CPU idle.')],
    f: 'U = 1 − pⁿ', ex: { q: T('p = 0.8, n = 2', 'p = 0.8, n = 2'), steps: [T('0.8² = 0.64', '0.8² = 0.64'), T('U = 1 − 0.64 = <b>36%</b>', 'U = 1 − 0.64 = <b>36%</b>')] },
    qs: ['uni20', 'ser50', 'ov30', 'o18', 'u3', 'u4', 'u10', 'n11', 'n7'] }
];

window.SETS = {
  roles: { opts: [['a', T('Resource allocator', 'Resource allocator')], ['c', T('Control program', 'Control program')], ['x', T('Extended machine', 'Extended machine')]],
    items: [
      [T('Ready process-গুলোকে CPU time slice দেওয়া', 'Giving CPU time slices to ready processes'), 'a', T('কে কখন কতক্ষণ পাবে: allocation', 'who gets what and when: allocation')],
      [T('Timer interrupt দিয়ে infinite loop থামানো', 'A timer interrupt stops an infinite loop'), 'c', T('অপব্যবহার ঠেকানো: control', 'preventing misuse: control')],
      [T('Disk sector-কে file ও folder হিসেবে দেখানো', 'Showing disk sectors as files and folders'), 'x', T('hardware লুকানো abstraction', 'an abstraction that hides hardware')],
      [T('একটি program-কে অন্যের memory-তে লিখতে না দেওয়া', 'Stopping a program from writing another one\'s memory'), 'c', T('protection: control program', 'protection: control program')],
      [T('Network card-এর frame-কে socket হিসেবে দেওয়া', 'Offering network-card frames as sockets'), 'x', T('abstraction: extended machine', 'abstraction: extended machine')]
    ] },
  svc: { opts: [['u', T('User-এর জন্য', 'Helps the user')], ['s', T('System-এর জন্য', 'Keeps the system efficient')]],
    items: [
      [T('Program execution', 'Program execution'), 'u', T('program load ও run', 'load and run programs')],
      [T('Accounting (logging)', 'Accounting (logging)'), 's', T('কে কত resource নিল তার হিসাব', 'who used how much')],
      [T('File-system manipulation', 'File-system manipulation'), 'u', T('file তৈরি, পড়া, মোছা', 'create, read, delete files')],
      [T('Resource allocation', 'Resource allocation'), 's', T('সিস্টেমকে efficient রাখে', 'keeps the system efficient')],
      [T('Error detection', 'Error detection'), 'u', T('user-এর কাজ রক্ষা করে', 'protects the user\'s work')]
    ] }
};

/* Multiprogramming utilisation explorer on #util: U = 1 − pⁿ */
window.WIDGETS = M => {
  const box = M.$('#util'); if (!box) return;
  const PS = [0.5, 0.6, 0.7, 0.8, 0.9], NMAX = 12;
  let p = 0.8, n = 4;
  const U = (p, n) => 1 - Math.pow(p, n);
  const pct = x => (Math.round(x * 10000) / 100).toFixed(2);
  const minN = (p, t) => { let k = 1; while (U(p, k) < t - 1e-12) k++; return k; };
  const draw = () => {
    const W = 560, H = 230, bw = 36, gap = 10, x0 = 34;
    const bars = Array.from({ length: NMAX }, (_, i) => {
      const k = i + 1, u = U(p, k), h = Math.round(u * 180), x = x0 + i * (bw + gap);
      return `<g data-n="${k}" style="cursor:pointer"><rect x="${x}" y="${200 - h}" width="${bw}" height="${h}" rx="6" fill="${k === n ? 'var(--hot)' : 'var(--primary)'}" opacity="${k === n ? 1 : .55}"/>
        <text x="${x + bw / 2}" y="218" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${k}</text></g>`;
    }).join('');
    const y90 = 200 - 0.9 * 180;
    box.innerHTML = `
      <div>
        <div class="ctl" style="margin-bottom:8px"><b>p (I/O wait)</b>${PS.map(v => `<button class="sm ${v === p ? 'on' : ''}" data-p="${v}">${v}</button>`).join('')}</div>
        <svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="CPU utilisation for n = 1 to 12">
          <line x1="28" y1="200" x2="${W - 6}" y2="200" stroke="var(--line-2)" stroke-width="2"/>
          <line x1="28" y1="${y90}" x2="${W - 6}" y2="${y90}" stroke="var(--ok)" stroke-dasharray="6 5" stroke-width="2"/>
          <text x="${W - 8}" y="${y90 - 6}" text-anchor="end" font-size="12" font-weight="800" fill="var(--ok)">90%</text>
          <text x="2" y="24" font-size="12" fill="var(--mut)">100%</text><line x1="28" y1="20" x2="${W - 6}" y2="20" stroke="var(--line)" />
          ${bars}
        </svg>
        <p class="mut" style="margin-top:4px">${M.T('একটি বারে চাপ দাও: n বদলাবে।', 'Tap a bar to choose n.')}</p>
      </div>
      <div class="card">
        <span class="label"><i></i>n = ${n}, p = ${p}</span>
        <div class="big2" style="margin-top:6px">U = ${pct(U(p, n))}%</div>
        <div class="kv" style="margin-top:10px">
          <span>pⁿ (${M.T('CPU idle', 'CPU idle')})</span><span>${pct(Math.pow(p, n))}%</span>
          <span>${M.T('Uniprogramming', 'Uniprogramming')} (n = 1)</span><span>${pct(1 - p)}%</span>
          <span>${M.T('≥ 90%-এর জন্য ন্যূনতম n', 'Minimum n for ≥ 90%')}</span><span><b>${minN(p, 0.9)}</b></span>
        </div>
        <div class="row" style="margin-top:12px"><button class="sm" data-d="-1">n − 1</button><button class="sm" data-d="1">n + 1</button></div>
      </div>`;
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (b) { p = +b.dataset.p; draw(); return; }
    const g = e.target.closest('[data-n]'); if (g) { n = +g.dataset.n; draw(); if (U(p, n) >= 0.9) M.toast(M.T('৯০% ছাড়িয়েছে!', 'Past 90%!')); return; }
    const d = e.target.closest('[data-d]'); if (d) {
      const nn = n + +d.dataset.d;
      if (nn < 1 || nn > NMAX) { M.shake(d); return; }
      n = nn; draw(); if (n === minN(p, 0.9)) M.confetti(30);
    }
  });
  draw();
};
