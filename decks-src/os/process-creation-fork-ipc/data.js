/* Process creation (fork) & IPC deck data. T(bn, en). Every count verified by a script that enumerates fork return sequences. */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');

window.Q = {
  forkret: { src: PR, a: 2, q: T('Child process-এ <code>fork()</code> কী ফেরত দেয়?', 'In the child process, <code>fork()</code> returns:'),
    opts: [T("Parent-এর PID", "The parent's PID"), T('Child-এর নিজের PID', "The child's own PID"), '0', '−1'],
    h: T('Child চাইলে parent-এর PID পায় getppid() দিয়ে।', 'The child gets its parent\'s PID from getppid().'),
    s: T('Child-এ <b>0</b>, parent-এ child-এর PID, ব্যর্থ হলে −1।', '<b>0</b> in the child, the child\'s PID in the parent, −1 on failure.') },
  seq3: { src: EX, a: 8, q: T('<code>fork(); fork(); fork();</code> এর পর মোট কয়টি process (মূলটিসহ)?', 'After <code>fork(); fork(); fork();</code> how many processes exist in total (including the original)?'),
    h: T('প্রতিটি fork সংখ্যা দ্বিগুণ করে।', 'Each fork doubles the count.'), s: T('2³ = <b>8</b> (নতুন 7)', '2³ = <b>8</b> (7 new)') },
  loop4: { src: EX, a: 15, q: T('<code>for (i = 0; i &lt; 4; i++) fork();</code> কয়টি <b>নতুন</b> process তৈরি করে?', 'How many <b>new</b> processes does <code>for (i = 0; i &lt; 4; i++) fork();</code> create?'),
    h: T('2ⁿ − 1', '2ⁿ − 1'), s: T('2⁴ − 1 = <b>15</b> (মোট 16)', '2⁴ − 1 = <b>15</b> (16 in total)') },
  loopx: { src: EX, a: 14, q: T('<code>for (i = 0; i &lt; 3; i++) { fork(); printf("x\\n"); }</code> — "x" কতবার ছাপা হয়?', 'How many times is "x" printed by <code>for (i = 0; i &lt; 3; i++) { fork(); printf("x\\n"); }</code>?'),
    h: T('প্রতিটি iteration-এ fork-এর পরে 2, 4, 8 টি process', 'After the fork in each iteration: 2, 4, 8 processes'), s: T('2 + 4 + 8 = <b>14</b> = 2ⁿ⁺¹ − 2', '2 + 4 + 8 = <b>14</b> = 2ⁿ⁺¹ − 2') },
  andor: { src: EX, a: 5, q: T('<code>fork() &amp;&amp; fork() || fork();</code> — মোট কয়টি process?', '<code>fork() &amp;&amp; fork() || fork();</code> — how many processes in total?'),
    h: T('(fork() &amp;&amp; fork()) || fork()', '(fork() &amp;&amp; fork()) || fork()'), s: T('P0, C1, C2, C3, C4 = <b>5</b>', 'P0, C1, C2, C3, C4 = <b>5</b>') },
  orand: { src: EX, a: 4, q: T('<code>fork() || fork() &amp;&amp; fork();</code> — মোট কয়টি process?', '<code>fork() || fork() &amp;&amp; fork();</code> — how many processes in total?'),
    h: T('&amp;&amp; আগে বাঁধে: fork() || (fork() &amp;&amp; fork())', '&amp;&amp; binds tighter: fork() || (fork() &amp;&amp; fork())'), s: T('Parent থেমে যায়; শুধু C1 আরও fork করে → <b>4</b>', 'The parent short-circuits; only C1 forks further → <b>4</b>') },
  combo: { src: EX, a: 20, q: T('<code>fork(); fork() &amp;&amp; fork() || fork(); fork();</code> — মোট কয়টি process?', '<code>fork(); fork() &amp;&amp; fork() || fork(); fork();</code> — total processes?'),
    h: T('স্বাধীন ধাপগুলো গুণ হয়।', 'Independent stages multiply.'), s: T('2 × 5 × 2 = <b>20</b>', '2 × 5 × 2 = <b>20</b>') },
  ifA: { src: EX, a: 6, q: T('<code>fork(); if (fork() == 0) fork(); printf("A\\n");</code> — "A" কতবার?', '<code>fork(); if (fork() == 0) fork(); printf("A\\n");</code> — how many times is "A" printed?'),
    h: T('প্রথম fork-এর পর 2 টি process; প্রত্যেকে 3 হয়।', 'Two processes after the first fork; each becomes 3.'), s: T('2 × 3 = <b>6</b> (5 টি তৈরি)', '2 × 3 = <b>6</b> (5 created)') },
  cprint: { src: EX, a: 4, q: T('<code>fork(); fork(); if (fork() == 0) printf("C\\n"); else printf("P\\n");</code> — "C" কতবার?', '<code>fork(); fork(); if (fork() == 0) printf("C\\n"); else printf("P\\n");</code> — how many times is "C" printed?'),
    s: T('4 টি process তৃতীয় fork-এ পৌঁছায়; প্রত্যেকের একটি child → C × <b>4</b>, P × 4', 'Four processes reach the third fork, each makes one child → C × <b>4</b>, P × 4') },
  fan5: { src: PR, a: 6, q: T('<code>for (i = 0; i &lt; 5; i++) if (fork() == 0) break;</code> — মোট কয়টি process?', '<code>for (i = 0; i &lt; 5; i++) if (fork() == 0) break;</code> — total processes?'),
    h: T('প্রতিটি child সাথে সাথে বের হয়ে যায় (fan)।', 'Every child leaves at once (a fan).'), s: T('n + 1 = <b>6</b>', 'n + 1 = <b>6</b>') },
  dash: { src: EX, a: 8, q: T('Terminal-এ <code>for (i = 0; i &lt; 2; i++) { fork(); printf("-"); }</code> — কয়টি "-"?', 'On a terminal, how many "-" does <code>for (i = 0; i &lt; 2; i++) { fork(); printf("-"); }</code> print?'),
    h: T('"\\n" নেই, তাই buffer flush হয়নি; fork buffer কপি করে।', 'No "\\n", so the buffer is not flushed; fork copies it.'), s: T('4 টি process × "--" = <b>8</b>', '4 processes × "--" = <b>8</b>') },
  xval: { src: EX, a: 1, q: T('<code>int x = 10; if (fork() == 0) { x += 5; printf("%d ", x); exit(0); } wait(NULL); printf("%d\\n", x);</code> আউটপুট?', 'Output of <code>int x = 10; if (fork() == 0) { x += 5; printf("%d ", x); exit(0); } wait(NULL); printf("%d\\n", x);</code>?'),
    opts: ['15 15', '15 10', '10 15', '15 5'], s: T('Child নিজের কপি বদলায় (15); parent-এর x = 10 থাকে।', 'The child changes its own copy (15); the parent\'s x stays 10.') },
  zombie: { src: PR, a: 1, q: T('যে process শেষ হয়েছে কিন্তু parent এখনো <code>wait()</code> করেনি, তাকে বলে…', 'A terminated process whose parent has not yet called <code>wait()</code> is a…'),
    opts: ['Orphan', 'Zombie', 'Daemon', T('Idle process', 'Idle process')], s: T('<b>Zombie</b> (defunct): শুধু process-table entry থাকে।', '<b>Zombie</b> (defunct): only its process-table entry remains.') },
  msgsys: { src: PR, a: 1, q: T('কোন IPC model-এ <b>প্রতিটি</b> data transfer-এ system call লাগে?', 'Which IPC model needs a system call for <b>every</b> data transfer?'),
    opts: ['Shared memory', 'Message passing', T('দুটোই', 'Both'), T('কোনোটিই না', 'Neither')], s: T('Message passing: প্রতিটি send/receive kernel দিয়ে যায়।', 'Message passing: every send/receive goes through the kernel.') },
  bufmax: { src: EX, a: 9, q: T('<code>in</code>/<code>out</code> bounded buffer, BUFFER_SIZE = 10। সর্বোচ্চ কয়টি item রাখা যায়?', 'In the <code>in</code>/<code>out</code> bounded buffer with BUFFER_SIZE = 10, the maximum number of items is?'),
    h: T('Full: (in + 1) % N == out', 'Full: (in + 1) % N == out'), s: T('N − 1 = <b>9</b>', 'N − 1 = <b>9</b>') },
  bufcnt: { src: EX, a: 6, q: T('N = 10, in = 3, out = 7। Buffer-এ কয়টি item?', 'N = 10, in = 3, out = 7. How many items are in the buffer?'),
    h: T('(in − out + N) % N', '(in − out + N) % N'), s: T('(3 − 7 + 10) % 10 = <b>6</b>', '(3 − 7 + 10) % 10 = <b>6</b>') },
  pipeend: { src: PR, a: 1, q: T('<code>int fd[2]; pipe(fd);</code> — কোনটি সঠিক?', '<code>int fd[2]; pipe(fd);</code> — which is correct?'),
    opts: [T('fd[0] লেখার, fd[1] পড়ার প্রান্ত', 'fd[0] is the write end, fd[1] the read end'), T('fd[0] পড়ার, fd[1] লেখার প্রান্ত', 'fd[0] is the read end, fd[1] the write end'), T('দুই প্রান্তই দুই-দিকে', 'Both ends are bidirectional'), T('Ordinary pipe সম্পর্কহীন process জোড়ে', 'Ordinary pipes connect unrelated processes')],
    s: T('fd[0] read, fd[1] write (stdin 0 / stdout 1-এর মতো)।', 'fd[0] read, fd[1] write (like stdin 0 / stdout 1).') },
  zerocap: { src: PR, a: 0, q: T('Zero-capacity link-এ sender…', 'In a zero-capacity link, the sender…'),
    opts: [T('receiver নেওয়া পর্যন্ত block থাকে', 'blocks until the receiver takes the message'), T('কখনো block হয় না', 'never blocks'), T('queue পূর্ণ হলে block হয়', 'blocks only when the queue is full'), T('message ফেলে দেয়', 'drops the message')],
    s: T('কোনো queue নেই → <b>rendezvous</b>', 'No queue → a <b>rendezvous</b>') }
};

window.L = [
  { ic: '⑂', t: T('fork, exec, wait', 'fork, exec, wait'), term: 'Clone, replace, reap',
    learn: [T('fork(): child-এ 0, parent-এ child-এর PID, ব্যর্থ হলে −1।', 'fork(): 0 in the child, the child\'s PID in the parent, −1 on failure.'),
            T('Child memory-র কপি পায় (copy-on-write); variable ভাগ হয় না।', 'The child gets a copy of memory (copy-on-write); variables are not shared.'),
            T('exec() program বদলায়, PID একই; সফল হলে ফেরে না।', 'exec() replaces the program, same PID; it does not return on success.')],
    f: 'fork = clone · exec = replace · wait = reap', qs: ['forkret', 'xval'] },
  { ic: 'Z', t: T('Zombie ও orphan', 'Zombies and orphans'), term: 'wait(), PID 1',
    learn: [T('Zombie: child শেষ, parent wait() করেনি।', 'Zombie: child finished, parent has not called wait().'),
            T('Orphan: parent আগে শেষ; init (PID 1) দত্তক নেয়।', 'Orphan: parent exited first; init (PID 1) adopts it.')],
    f: 'Zombie → wait() · Orphan → PID 1', qs: ['zombie'] },
  { ic: '2ⁿ', t: T('fork() গোনা', 'Counting fork()'), term: 'Tree + short-circuit',
    learn: [T('n টি ক্রমিক fork → 2ⁿ process, 2ⁿ − 1 নতুন।', 'n sequential forks → 2ⁿ processes, 2ⁿ − 1 new.'),
            T('Loop-এর ভেতরে print → 2ⁿ⁺¹ − 2 লাইন।', 'A print inside the loop → 2ⁿ⁺¹ − 2 lines.'),
            T('Child-এ fork() = 0 (false), parent-এ &gt; 0 (true); &amp;&amp; আগে বাঁধে।', 'In the child fork() = 0 (false), in the parent &gt; 0 (true); &amp;&amp; binds tighter.'),
            T('break pattern → n + 1; "\\n" ছাড়া printf → buffer কপি।', 'break patterns → n + 1; printf without "\\n" → buffer copied.')],
    f: '2ⁿ · 2ⁿ⁺¹ − 2 · n + 1', ex: { q: T('fork() &amp;&amp; fork() || fork()', 'fork() &amp;&amp; fork() || fork()'), steps: [T('P0: true &amp;&amp; true → fork#3 বাদ', 'P0: true &amp;&amp; true → skips fork#3'), T('C1 (0) ও C2 (0) → fork#3 চালায় → C4, C3', 'C1 (0) and C2 (0) → run fork#3 → C4, C3'), T('মোট <b>5</b>', 'Total <b>5</b>')] },
    qs: ['seq3', 'loop4', 'loopx', 'andor', 'orand', 'combo', 'ifA', 'cprint', 'fan5', 'dash'] },
  { ic: '⇄', t: T('IPC', 'IPC'), term: 'Shared memory, pipes',
    learn: [T('Shared memory: দ্রুত, kernel শুধু setup-এ; sync প্রোগ্রামারের কাজ।', 'Shared memory: fast, kernel only at setup; sync is the programmer\'s job.'),
            T('Message passing: প্রতিটি message-এ system call; distributed-এ সহজ।', 'Message passing: a system call per message; natural across machines.'),
            T('Bounded buffer: খালি in == out, পূর্ণ (in+1)%N == out।', 'Bounded buffer: empty in == out, full (in+1)%N == out.')],
    f: 'items = (in − out + N) % N ≤ N − 1', ex: { q: T('N = 10, in = 6, out = 7', 'N = 10, in = 6, out = 7'), steps: [T('(6 − 7 + 10) % 10 = 9', '(6 − 7 + 10) % 10 = 9'), T('(6 + 1) % 10 = 7 = out → <b>পূর্ণ</b>', '(6 + 1) % 10 = 7 = out → <b>full</b>')] },
    qs: ['msgsys', 'bufmax', 'bufcnt', 'pipeend', 'zerocap'] }
];

window.SETS = {
  calls: { opts: [['t', T('সত্য', 'True')], ['f', T('মিথ্যা', 'False')]],
    items: [
      [T('fork() child-কে parent-এর PID দেয়', 'fork() gives the child its parent\'s PID'), 'f', T('Child পায় 0; parent-এর PID পেতে getppid()।', 'The child gets 0; it uses getppid() for the parent\'s PID.')],
      [T('দুটি process fork()-এর <b>পরের</b> লাইন থেকে চলে', 'Both processes continue from the line <b>after</b> fork()'), 't', T('main-এর শুরু থেকে নয়।', 'Not from the start of main.')],
      [T('Global variable parent ও child ভাগ করে', 'Global variables are shared by parent and child'), 'f', T('প্রত্যেকের নিজের কপি (COW)।', 'Each has its own copy (COW).')],
      [T('সফল execlp()-এর পরের লাইন চলে না', 'The line after a successful execlp() never runs'), 't', T('exec পুরো program বদলে দেয়।', 'exec replaces the whole program.')],
      [T('exec() নতুন PID দেয়', 'exec() gives a new PID'), 'f', T('PID একই থাকে।', 'The PID stays the same.')]
    ] },
  count: { opts: [['3', '3'], ['4', '4'], ['5', '5'], ['8', '8']],
    items: [
      ['<code>fork() &amp;&amp; fork();</code>', '3', T('Child (0) থেমে যায়; parent আবার fork করে।', 'The child (0) stops; the parent forks again.')],
      ['<code>fork() || fork() &amp;&amp; fork();</code>', '4', T('fork() || (fork() &amp;&amp; fork())', 'fork() || (fork() &amp;&amp; fork())')],
      ['<code>fork() &amp;&amp; fork() || fork();</code>', '5', T('ক্লাসিক: P0, C1, C2, C3, C4', 'The classic: P0, C1, C2, C3, C4')],
      ['<code>fork(); fork(); fork();</code>', '8', '2³'],
      ['<code>if (fork() &amp;&amp; fork()) fork();</code>', '4', T('শুধু মূল parent শর্ত পার হয়।', 'Only the original parent passes the condition.')]
    ] },
  ipc: { opts: [['s', 'Shared memory'], ['m', 'Message passing']],
    items: [
      [T('Setup-এর পরে kernel লাগে না', 'No kernel involvement after setup'), 's', T('সাধারণ memory read/write', 'Ordinary memory reads and writes')],
      [T('দুই কম্পিউটারের মধ্যে চ্যাট', 'A chat between two computers'), 'm', T('Socket, RPC স্বাভাবিক', 'Sockets and RPC are natural')],
      [T('Race condition-এর ঝুঁকি', 'Risk of race conditions'), 's', T('Sync প্রোগ্রামারের দায়িত্ব', 'Synchronisation is the programmer\'s job')],
      [T('দুটি local process-এর মধ্যে 4K video frame', 'A 4K video frame between two local processes'), 's', T('বড় ডেটা, দ্রুত', 'Large data, fast')],
      [T('pipe, mq_send, Mach port', 'pipe, mq_send, Mach ports'), 'm', T('সবই message passing', 'All message passing')]
    ] }
};

/* Fork-tree counter. Each snippet is a JS function with C short-circuit semantics:
   f(stage) returns 1 in the process that continues (parent, true) and 0 in the new child (false). */
const FORK = (() => {
  const SN = [
    { c: 'fork(); fork(); fork();', p: f => { f(1); f(2); f(3); } },
    { c: 'fork() && fork() || fork();', p: f => { f(1) && f(2) || f(3); } },
    { c: 'fork() || fork() && fork();', p: f => { f(1) || f(2) && f(3); } },
    { c: 'fork() && fork();', p: f => { f(1) && f(2); } },
    { c: 'if (fork() == 0) fork();', p: f => { if (f(1) == 0) f(2); } },
    { c: 'fork(); if (fork() == 0) fork();', p: f => { f(1); if (f(2) == 0) f(3); } },
    { c: 'for (i=0;i<3;i++) if (fork()==0) break;', p: f => { for (let i = 0; i < 3; i++) if (f(i + 1) == 0) break; } },
    { c: 'for (i=0;i<3;i++) if (fork()>0) break;', p: f => { for (let i = 0; i < 3; i++) if (f(i + 1) > 0) break; } },
    { c: 'for (i=0;i<3;i++) { fork(); printf("x\\n"); }', p: (f, pr) => { for (let i = 0; i < 3; i++) { f(i + 1); pr(); } } }
  ];
  /* every process is a distinct sequence of fork() return values */
  const run = prog => {
    const procs = [], q = [{ pre: [], parent: null, stage: 0 }];
    let prints = 0;
    while (q.length) {
      const p = q.shift(), me = procs.length; procs.push({ ...p, id: me, kids: [] });
      let i = 0; const seq = [];
      const f = st => { if (i < p.pre.length) { const v = p.pre[i++]; seq.push(v); return v; }
        q.push({ pre: [...seq, 0], parent: me, stage: st }); i++; seq.push(1); return 1; };
      const pr = () => { if (i >= p.pre.length) prints++; };
      prog(f, pr);
    }
    procs.forEach(p => { if (p.parent !== null) procs[p.parent].kids.push(p.id); });
    /* names: P0, then C1, C2… by fork stage, then parent-stays-left order (1 before 0) */
    const key = a => a.pre.map(v => 1 - v);
    const order = procs.slice(1).sort((a, b) => a.stage - b.stage || (() => { const x = key(a), y = key(b);
      for (let k = 0; k < Math.min(x.length, y.length); k++) if (x[k] !== y[k]) return x[k] - y[k]; return x.length - y.length; })());
    procs[0].name = 'P0'; order.forEach((p, k) => { p.name = 'C' + (k + 1); });
    return { procs, prints, stages: [...new Set(order.map(p => p.stage))].sort((a, b) => a - b) };
  };
  /* tidy layout: leaves get columns, parents sit above the middle of their children */
  const layout = procs => {
    let col = 0; const pos = {};
    const walk = (id, d) => { const k = procs[id].kids.slice().sort((a, b) => procs[a].stage - procs[b].stage);
      if (!k.length) { pos[id] = { x: col++, d }; return; }
      k.forEach(c => walk(c, d + 1)); pos[id] = { x: (pos[k[0]].x + pos[k[k.length - 1]].x) / 2, d }; };
    walk(0, 0); return { pos, cols: col };
  };
  return { SN, run, layout };
})();

window.WIDGETS = M => {
  const box = M.$('#forksim'); if (!box) return;
  let cur = 1, upto = Infinity;
  const draw = () => {
    const sn = FORK.SN[cur], r = FORK.run(sn.p), { pos, cols } = FORK.layout(r.procs);
    const vis = r.procs.filter(p => p.stage <= upto), W = 600, maxD = Math.max(...Object.values(pos).map(p => p.d));
    const H = 70 + maxD * 82, X = x => 40 + (cols > 1 ? x * (W - 80) / (cols - 1) : (W - 80) / 2), Y = d => 36 + d * 82;
    const edges = vis.filter(p => p.parent !== null).map(p => { const a = pos[p.parent], b = pos[p.id];
      return `<line x1="${X(a.x)}" y1="${Y(a.d)}" x2="${X(b.x)}" y2="${Y(b.d)}" stroke="var(--line-2)" stroke-width="3"/>
        <text x="${(X(a.x) + X(b.x)) / 2 + 6}" y="${(Y(a.d) + Y(b.d)) / 2}" font-size="13" font-weight="700" fill="var(--hot)">f${p.stage}</text>`; }).join('');
    const nodes = vis.map(p => { const q = pos[p.id], root = p.parent === null;
      return `<circle cx="${X(q.x)}" cy="${Y(q.d)}" r="22" fill="${root ? 'var(--primary)' : 'var(--accent)'}"/>
        <text x="${X(q.x)}" y="${Y(q.d) + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="${root ? '#fff' : 'var(--on-accent)'}">${p.name}</text>`; }).join('');
    const all = upto >= Math.max(...r.stages);
    box.innerHTML = `
      <div class="snips">${FORK.SN.map((s, k) => `<button class="${k === cur ? 'on' : ''}" data-sn="${k}">${M.esc(s.c)}</button>`).join('')}</div>
      <div>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="process tree">${edges}${nodes}</svg>
        <div class="tot">
          <button class="sm" data-act="next">${T('পরের fork ▶', 'Next fork ▶')}</button>
          <button class="sm" data-act="all">${T('পুরো tree', 'Whole tree')}</button>
          <span>${T('Process', 'Processes')}: <b>${vis.length}</b></span>
          <span>${T('নতুন', 'Created')}: <b>${vis.length - 1}</b></span>
          ${all && /printf/.test(sn.c) ? `<span>printf: <b>${r.prints}</b></span>` : ''}
          ${all ? '<span class="pill-ok">' + T('মোট', 'Total') + ' = ' + r.procs.length + '</span>' : '<span class="pill-w">' + T('fork ধাপ', 'up to fork') + ' ' + upto + '</span>'}
        </div>
      </div>`;
  };
  box.addEventListener('click', e => {
    const s = e.target.closest('[data-sn]');
    if (s) { cur = +s.dataset.sn; upto = 0; draw(); return; }
    const a = e.target.closest('[data-act]'); if (!a) return;
    const st = FORK.run(FORK.SN[cur].p).stages;
    if (a.dataset.act === 'all') upto = Infinity;
    else { const nx = st.find(x => x > upto); upto = nx === undefined ? Infinity : nx; }
    draw(); if (upto === Infinity || upto >= Math.max(...st)) M.confetti(20);
  });
  draw();
};
