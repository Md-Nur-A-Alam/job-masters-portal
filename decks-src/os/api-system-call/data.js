/* API & System Call deck data. T(bn, en). Counts verified by script (copy-loop simulation). */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');

window.Q = {
  def:    { src: PR, a: 1, q: T('System call-এর সবচেয়ে ভালো বর্ণনা কোনটি?', 'A system call is best described as:'),
            opts: [T('C standard library-র যেকোনো function call', 'A call to any function in the C standard library'), T('Kernel-এর কাছে privileged service-এর জন্য process-এর অনুরোধ', 'A programmatic request from a process to the kernel for a privileged service'), T('I/O device-এর hardware interrupt', 'A hardware interrupt raised by an I/O device'), T('এক user process থেকে আরেকটিতে call', 'A call from one user process to another')],
            s: T('Trap দিয়ে <b>kernel</b>-এর কাছে অনুরোধ।', 'A request to the <b>kernel</b>, entered through a trap.') },
  notsys: { src: EX, a: 2, q: T('UNIX/Linux-এ কোনটি system call <b>নয়</b>?', 'Which is <b>not</b> a system call on UNIX/Linux?'),
            opts: ['fork()', 'read()', 'printf()', 'exec()'],
            s: T('<b>printf()</b> C library (API) function; শেষে write() system call করে।', '<b>printf()</b> is a C library (API) function; it eventually calls write().') },
  notapi: { src: PR, a: 3, q: T('Silberschatz-এ নাম আসা API কোনটি <b>নয়</b>?', 'Which is <b>not</b> an API named in Silberschatz?'),
            opts: ['Windows API', 'POSIX API', 'Java API', 'BIOS API'],
            s: T('তিনটি API: Windows, POSIX, Java।', 'The three are Windows, POSIX and Java.') },
  lookup: { src: PR, a: 1, q: T('Kernel কী দিয়ে সঠিক routine খুঁজে পায়?', 'How does the kernel locate the routine for a system call?'),
            opts: [T('API function-এর নাম', 'The API function name'), T('System-call number, system-call table-এর index হিসেবে', 'A system-call number used as an index into the system-call table'), T('Caller-এর program counter', 'The caller’s program counter'), T('Caller-এর process ID', 'The caller’s process ID')],
            s: T('নম্বর → table-এর index। Kernel API নাম জানে না (open() আসলে openat করে)।', 'Number → table index. The kernel never sees the API name (open() issues openat).') },
  forkwin:{ src: EX, a: 1, q: T('Silberschatz-এর টেবিলে UNIX fork()-এর Windows জোড়া কোনটি?', 'In the Silberschatz table, the Windows pair of fork() is:'),
            opts: ['CreateThread()', 'CreateProcess()', 'WaitForSingleObject()', 'CreateFile()'],
            s: T('<b>CreateProcess()</b>: তৈরি <b>ও</b> নতুন program load, অর্থাৎ fork + exec একসাথে।', '<b>CreateProcess()</b>: creates <b>and</b> loads a program, fork + exec in one.') },
  ioctl:  { src: PR, a: 2, q: T('ioctl() কোন ধরনের system call?', 'ioctl() belongs to which category?'),
            opts: ['Process control', 'File management', 'Device management', 'Protection'],
            s: T('Device attribute get/set → <b>Device management</b> (Windows: SetConsoleMode)', 'Gets/sets device attributes → <b>Device management</b> (Windows: SetConsoleMode)') },
  chmod:  { src: EX, a: 1, q: T('chmod(), umask(), chown() কোন ধরনের?', 'chmod(), umask() and chown() are which type?'),
            opts: ['Information maintenance', 'Protection', 'Communications', 'File management'],
            s: T('Permission ও ownership → <b>Protection</b>। File management বেছে নেওয়া সাধারণ ফাঁদ।', 'Permissions and ownership → <b>Protection</b>. File management is the trap.') },
  block:  { src: PR, a: 1, q: T('Register-এর চেয়ে parameter বেশি হলে সাধারণ উপায়?', 'More parameters than registers: the common method is to…'),
            opts: [T('system call বাতিল', 'abort the call'), T('Memory-র block-এ রেখে block-এর address register-এ দেওয়া', 'store them in a memory block and pass its address in a register'), T('একটি file দিয়ে পাঠানো', 'pass them through a file'), T('প্রতি parameter-এ একটি hardware interrupt', 'one hardware interrupt per parameter')],
            s: T('<b>Block/table</b> পদ্ধতি (Linux, Solaris); বিকল্প stack।', 'The <b>block/table</b> method (Linux, Solaris); the stack is the alternative.') },
  pzero:  { src: EX, a: 0, q: T('Terminal-এ printf("hi") (newline ছাড়া) সঙ্গে সঙ্গে কয়টি system call করে?', 'printf("hi") (no newline, to a terminal) makes how many system calls immediately?'),
            opts: [T('শূন্য, buffer flush না হওয়া পর্যন্ত', 'Zero, until the buffer is flushed'), T('ঠিক একটি write()', 'Exactly one write()'), T('দুটি: open() ও write()', 'Two: open() and write()'), T('প্রতি অক্ষরে একটি trap', 'One trap per character')],
            s: T('Terminal-এ stdout <b>line-buffered</b>: newline, পূর্ণ buffer, fflush বা exit-এ flush।', 'stdout to a terminal is <b>line-buffered</b>: flushed on newline, full buffer, fflush or exit.') },
  reads:  { src: EX, a: 4, q: T('10,000 byte file, 4,096 byte buffer, loop read() 0 পেলে থামে। কয়টি read()?', '10,000-byte file, 4,096-byte buffer, loop stops when read() returns 0. How many read() calls?'),
            h: T('শেষের EOF read ভুলো না।', 'Do not forget the EOF read.'), s: T('4096, 4096, 1808, 0 → ⌈10000/4096⌉ + 1 = <b>4</b>', '4096, 4096, 1808, 0 → ⌈10000/4096⌉ + 1 = <b>4</b>') },
  total:  { src: EX, a: 11, q: T('একই copy-তে open থেকে close পর্যন্ত মোট system call?', 'Same copy: total system calls from open to close?'),
            h: T('reads + writes + 2 open + 2 close', 'reads + writes + 2 opens + 2 closes'), s: T('4 + 3 + 4 = <b>11</b>', '4 + 3 + 4 = <b>11</b>') },
  cp1m:   { src: EX, a: 495, q: T('1,000,000 byte file, 4,096 byte buffer। মোট system call (open–close)?', '1,000,000-byte file, 4,096-byte buffer. Total system calls (open to close)?'),
            h: T('⌈1000000/4096⌉ = 245', '⌈1000000/4096⌉ = 245'), s: T('246 read + 245 write + 4 = <b>495</b>', '246 reads + 245 writes + 4 = <b>495</b>') },
  mib1k:  { src: EX, a: 2053, q: T('1 MiB (1,048,576 byte) file, 1,024 byte buffer। মোট system call?', '1 MiB (1,048,576-byte) file, 1,024-byte buffer. Total system calls?'),
            s: T('1025 read + 1024 write + 4 = <b>2053</b>', '1025 reads + 1024 writes + 4 = <b>2053</b>') },
  mib4k:  { src: EX, a: 517, q: T('একই 1 MiB file, 4,096 byte buffer। মোট system call?', 'The same 1 MiB file with a 4,096-byte buffer. Total?'),
            s: T('257 read + 256 write + 4 = <b>517</b>; buffer 4× → call প্রায় 4× কম', '257 reads + 256 writes + 4 = <b>517</b>; 4× buffer ≈ 4× fewer calls') },
  empty:  { src: PR, a: 5, q: T('0 byte (খালি) file একই loop দিয়ে copy। মোট system call?', 'Copy an empty (0-byte) file with the same loop. Total system calls?'),
            h: T('প্রথম read-ই 0 ফেরত দেয়।', 'The very first read returns 0.'), s: T('2 open + 1 read + 0 write + 2 close = <b>5</b>', '2 opens + 1 read + 0 writes + 2 closes = <b>5</b>') },
  onebyte:{ src: PR, a: 20005, q: T('10,000 byte file, 1 byte buffer। মোট system call?', '10,000-byte file, 1-byte buffer. Total system calls?'),
            s: T('10,001 + 10,000 + 4 = <b>20005</b>', '10,001 + 10,000 + 4 = <b>20005</b>') },
  bacw:   { src: EX, a: 2, q: T('printf("A"); write(1,"B",1); printf("C\\n"); — terminal-এ কয়টি write system call?', 'printf("A"); write(1,"B",1); printf("C\\n"); on a terminal: how many write system calls?'),
            s: T('write(1,"B",1) আর write(1,"AC\\n",3) → <b>2</b>; output BAC', 'write(1,"B",1) and write(1,"AC\\n",3) → <b>2</b>; output BAC') },
  wret:   { src: EX, a: 10, q: T('write(1, "Hello, OS\\n", 10) সফল হলে কী ফেরত দেয়?', 'What does write(1, "Hello, OS\\n", 10) return on success?'),
            s: T('লেখা byte-এর সংখ্যা: <b>10</b>', 'The number of bytes written: <b>10</b>') },
  errret: { src: EX, a: -1, neg: 1, q: T('write(-1, "x", 1) কী ফেরত দেয়?', 'What does write(-1, "x", 1) return?'),
            s: T('<b>−1</b>, errno = EBADF ("Bad file descriptor")', '<b>−1</b>, with errno = EBADF ("Bad file descriptor")') },
  nwrite: { src: PR, a: 1, q: T('Linux x86-64-এ write-এর system-call number কত?', 'On Linux x86-64, what is the system-call number of write?'),
            s: T('read = 0, <b>write = 1</b>, open = 2, close = 3', 'read = 0, <b>write = 1</b>, open = 2, close = 3') },
  nopenat:{ src: PR, a: 257, q: T('Linux x86-64-এ openat-এর নম্বর কত?', 'On Linux x86-64, what is the number of openat?'),
            s: T('<b>257</b> (glibc-এর open() এটাই করে)', '<b>257</b> (what glibc’s open() really issues)') },
  regs:   { src: PR, a: 6, q: T('Linux x86-64-এ সর্বোচ্চ কয়টি argument register-এ যায়?', 'On Linux x86-64, up to how many arguments go in registers?'),
            s: T('rdi, rsi, rdx, r10, r8, r9 → <b>6</b> (নম্বর rax-এ)', 'rdi, rsi, rdx, r10, r8, r9 → <b>6</b> (number in rax)') },
  ncat:   { src: PR, a: 6, q: T('Silberschatz system call-কে কয়টি প্রধান ধরনে ভাগ করেন?', 'Into how many major categories does Silberschatz group system calls?'),
            s: T('Process, file, device, information, communications, protection → <b>6</b>', 'Process, file, device, information, communications, protection → <b>6</b>') }
};

window.L = [
  { ic: '⇅', t: T('Dual mode ও system call', 'Dual mode & the system call'), term: 'Trap',
    learn: [T('User mode (bit 1) আর kernel mode (bit 0); privileged instruction শুধু kernel mode-এ।', 'User mode (bit 1) and kernel mode (bit 0); privileged instructions only in kernel mode.'),
            T('System call = trap instruction (syscall / int 0x80 / svc) দিয়ে kernel-ঠিক-করা দরজায় ঢোকা।', 'System call = a trap instruction (syscall / int 0x80 / svc) to a kernel-fixed entry point.')],
    f: 'user (1) → trap → kernel (0) → return → user (1)', qs: ['def', 'nwrite'] },
  { ic: '{ }', t: T('API', 'The API'), term: 'POSIX · Win32 · Java',
    learn: [T('API = function-এর তালিকা, parameter ও return value সহ।', 'API = a set of functions with defined parameters and return values.'),
            T('কেন API: portability, সহজ, stable, buffering-এর মতো বাড়তি সুবিধা।', 'Why the API: portability, ease, stability, extras such as buffering.'),
            T('এক API call → 0, 1 বা অনেক system call।', 'One API call → 0, 1 or many system calls.')],
    f: 'printf() → buffer → write()', qs: ['notsys', 'notapi', 'pzero', 'bacw'] },
  { ic: '#', t: T('Figure ও parameter', 'Figure & parameters'), term: 'System-call table',
    learn: [T('Wrapper: নম্বর rax-এ, argument register-এ, তারপর trap।', 'Wrapper: number in rax, arguments in registers, then the trap.'),
            T('System-call interface নম্বর দিয়ে table index করে routine বের করে।', 'The system-call interface indexes the table with the number.'),
            T('Parameter: register, memory block (address register-এ), stack।', 'Parameters: registers, a memory block (address in a register), the stack.')],
    f: 'table[rax] → sys_open', qs: ['lookup', 'block', 'nopenat', 'regs'] },
  { ic: '6', t: T('ছয় ধরনের system call', 'Six types'), term: 'Windows ↔ UNIX',
    learn: [T('Process, file, device, information, communications, protection।', 'Process, file, device, information, communications, protection.'),
            T('CreateProcess ↔ fork, CreateFile ↔ open, SetConsoleMode ↔ ioctl, CreatePipe ↔ pipe, SetFileSecurity ↔ chmod।', 'CreateProcess ↔ fork, CreateFile ↔ open, SetConsoleMode ↔ ioctl, CreatePipe ↔ pipe, SetFileSecurity ↔ chmod.')],
    f: 'P · F · D · I · C · Pr', qs: ['ncat', 'forkwin', 'ioctl', 'chmod'] },
  { ic: 'Σ', t: T('System call গোনা', 'Counting system calls'), term: '⌈S/B⌉',
    learn: [T('প্রতিটি read/write একটি system call; শেষে একটি read 0 ফেরত দেয় (EOF)।', 'Each read/write is one call; one final read returns 0 (EOF).'),
            T('সফল হলে ≥ 0, ব্যর্থ হলে −1 আর errno।', 'Success returns ≥ 0; failure returns −1 and sets errno.')],
    f: 'calls = (⌈S/B⌉ + 1) + ⌈S/B⌉ + 4',
    ex: { q: T('5,000 byte, buffer 1,024', '5,000 bytes, buffer 1,024'), steps: [T('⌈5000/1024⌉ = 5 (শেষটি 904 byte)', '⌈5000/1024⌉ = 5 (last chunk 904 bytes)'), T('reads 6, writes 5, open/close 4', 'reads 6, writes 5, open/close 4'), T('= <b>15</b>', '= <b>15</b>')] },
    qs: ['reads', 'total', 'cp1m', 'mib1k', 'mib4k', 'empty', 'onebyte', 'wret', 'errret'] }
];

window.SETS = {
  count: { opts: [['0', T('শূন্য', 'Zero')], ['1', T('একটি', 'One')], ['m', T('অনেক', 'Many')]],
    items: [
      ['strlen(s)', '0', T('শুধু user-mode হিসাব।', 'Pure user-mode computation.')],
      ['getpid()', '1', T('একটি পাতলা wrapper → একটি call।', 'A thin wrapper → one call.')],
      ['system("ls")', 'm', T('clone/fork, execve, wait4, …', 'clone/fork, execve, wait4, …')],
      ['printf("hi")', '0', T('Newline নেই → শুধু buffer-এ।', 'No newline → stays in the buffer.')],
      ['sqrt(2.0)', '0', T('গণিত, kernel লাগে না।', 'Maths, no kernel needed.')]
    ] },
  cat: { opts: [['p', 'Proc'], ['f', 'File'], ['d', 'Dev'], ['i', 'Info'], ['c', 'Comm'], ['r', 'Prot']],
    items: [
      ['ioctl()', 'd', T('Device attribute → device management', 'Device attributes → device management')],
      ['umask()', 'r', T('Permission → protection', 'Permissions → protection')],
      ['alarm()', 'i', T('Timer/time → information maintenance (SetTimer)', 'Time/timer → information maintenance (SetTimer)')],
      ['pipe()', 'c', T('Message passing → communications (CreatePipe)', 'Message passing → communications (CreatePipe)')],
      ['lseek()', 'f', T('Reposition → file management', 'Reposition → file management')]
    ] }
};

/* Copy-loop strace simulator on #tracer. Logic tested in node against the lecture: 10,000 B / 4,096 B → 11 calls. */
window.WIDGETS = M => {
  const box = M.$('#tracer'); if (!box) return;
  const T = M.T;
  const PRE = [[10000, 4096], [8192, 4096], [5000, 1024], [0, 4096]];
  let S = 10000, B = 4096, lines = [], k = 0;
  const trace = () => {
    const L = [['open', 'openat(src, O_RDONLY) = 3'], ['open', 'openat(dst, O_WRONLY|O_CREAT|O_TRUNC) = 4']]; let pos = 0;
    for (;;) { const n = Math.max(0, Math.min(B, S - pos)); L.push(['read', 'read(3, buf, ' + B + ') = ' + n]); if (n === 0) break;
      L.push(['write', 'write(4, buf, ' + n + ') = ' + n]); pos += n; if (L.length > 300000) break; }
    L.push(['close', 'close(3) = 0'], ['close', 'close(4) = 0']); return L;
  };
  const draw = () => {
    const shown = lines.slice(0, k), c = { open: 0, read: 0, write: 0, close: 0 };
    shown.forEach(x => c[x[0]]++);
    const tail = shown.slice(-40).map(x => x[0] === 'read' && / = 0$/.test(x[1]) ? '<span class="eof">' + x[1] + '   ← EOF</span>' : x[0] === 'read' ? '<span class="rd">' + x[1] + '</span>' : x[1]).join('\n');
    const ce = Math.ceil(S / B), done = k >= lines.length;
    box.innerHTML = `
      <div>
        <div class="row" style="gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap">
          <label>S <input id="trS" type="number" min="0" value="${S}"></label>
          <label>B <input id="trB" type="number" min="1" value="${B}"></label>
          ${PRE.map(p => `<button class="sm ${p[0] === S && p[1] === B ? 'on' : ''}" data-pre="${p[0]},${p[1]}">${p[0]} / ${p[1]}</button>`).join('')}
        </div>
        <div class="log">${tail || T('<span class="rd">// "পরের call" চাপো</span>', '<span class="rd">// press "Next call"</span>')}</div>
      </div>
      <div style="display:grid;gap:12px">
        <div class="row" style="gap:8px"><button class="btn b-sun" data-act="next">${T('পরের call', 'Next call')}</button><button class="btn b-plum" data-act="all">${T('সব চালাও', 'Run all')}</button><button class="btn b-ghost" data-act="reset">${T('রিসেট', 'Reset')}</button></div>
        <div class="cnt"><div><b>${c.open}</b><small>open</small></div><div><b>${c.read}</b><small>read</small></div><div><b>${c.write}</b><small>write</small></div><div><b>${c.close}</b><small>close</small></div><div><b>${k}</b><small>${T('মোট', 'total')}</small></div></div>
        <div class="card"><p class="eqline" style="margin:0">(⌈${S}/${B}⌉ + 1) + ⌈${S}/${B}⌉ + 4 = (${ce} + 1) + ${ce} + 4 = <b>${2 * ce + 5}</b></p>
          <p class="mut" style="margin:6px 0 0">${done ? '<span class="pill-ok">' + T('Trace শেষ: সূত্রের সাথে মিলেছে ✓', 'Trace finished: matches the formula ✓') + '</span>' : T('শেষ read সবসময় 0 ফেরত দেয়, তাই reads = writes + 1।', 'The last read always returns 0, so reads = writes + 1.')}</p></div>
      </div>`;
  };
  const load = () => { lines = trace(); k = 0; draw(); };
  box.addEventListener('click', e => {
    const p = e.target.closest('[data-pre]');
    if (p) { [S, B] = p.dataset.pre.split(',').map(Number); load(); return; }
    const a = e.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    if (act === 'reset') { k = 0; draw(); return; }
    if (act === 'next') { if (k < lines.length) { k++; draw(); if (k === lines.length) M.confetti(30); } else M.toast(T('Trace শেষ। রিসেট করো।', 'Trace finished. Reset to replay.')); return; }
    if (act === 'all') { k = lines.length; draw(); M.confetti(30); }
  });
  box.addEventListener('change', e => {
    if (e.target.id !== 'trS' && e.target.id !== 'trB') return;
    const s = Math.floor(+M.$('#trS').value), b = Math.floor(+M.$('#trB').value);
    if (!(s >= 0) || !(b >= 1) || s > 50000000) { M.shake(e.target); M.toast(T('S ≥ 0 আর B ≥ 1 দাও', 'Use S ≥ 0 and B ≥ 1')); return; }
    if (Math.ceil(s / b) > 100000) { M.shake(e.target); M.toast(T('খুব বেশি call; বড় B দাও', 'Too many calls; use a bigger B')); return; }
    S = s; B = b; load();
  });
  load();
};
