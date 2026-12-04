/* Banker's algorithm deck data. T(bn, en). All numbers verified by script. */
const PR = T('অনুশীলন', 'Practice');
const EX = T('পরীক্ষার ধরন', 'Exam style');

window.Q = {
  kind:   { src: PR, a: 1, q: T("Banker's algorithm deadlock-এর কোন কৌশল?", "Banker's algorithm is a deadlock … technique"),
            opts: [T('Prevention', 'Prevention'), T('Avoidance', 'Avoidance'), T('Detection', 'Detection'), T('Recovery', 'Recovery')],
            h: T('প্রতিটি request-এর আগে safe কিনা দেখে।', 'It checks safety before every grant.'), s: T('Unsafe state-এ ঢুকতেই দেয় না → <b>Avoidance</b>', 'Never enters an unsafe state → <b>Avoidance</b>') },
  unsafe: { src: PR, a: 1, q: T('Unsafe state মানে…', 'An unsafe state means…'),
            opts: [T('deadlock নিশ্চিত', 'deadlock is certain'), T('deadlock হতে পারে', 'deadlock is possible'), T('deadlock অসম্ভব', 'deadlock is impossible'), T('process error', 'a process error')],
            s: T('Unsafe ≠ deadlock; শুধু guarantee হারিয়েছে।', 'Unsafe ≠ deadlock: only the guarantee is lost.') },
  needA:  { src: PR, a: 7, q: T('P0: Max (7,5,3), Allocation (0,1,0)। A-এর Need কত?', 'P0: Max (7,5,3), Allocation (0,1,0). What is Need for A?'),
            h: T('Need = Max − Allocation', 'Need = Max − Allocation'), s: T('7 − 0 = <b>7</b>', '7 − 0 = <b>7</b>') },
  availB: { src: EX, a: 3, q: T('Total (10,5,7), সব Allocation-এর যোগফল (7,2,5)। Available-এর B কত?', 'Total (10,5,7); the Allocations sum to (7,2,5). Available for B?'),
            s: T('5 − 2 = <b>3</b>', '5 − 2 = <b>3</b>') },
  cmplx:  { src: PR, a: 2, q: T('n process, m resource type হলে safety algorithm-এর time complexity?', 'Time complexity of the safety algorithm (n processes, m types)?'),
            opts: [T('O(n)', 'O(n)'), T('O(m·n)', 'O(m·n)'), T('O(m·n²)', 'O(m·n²)'), T('O(n³)', 'O(n³)')], a: 2,
            s: T('n টি pass × n process × m তুলনা → <b>O(m·n²)</b>', 'n passes × n processes × m comparisons → <b>O(m·n²)</b>') },
  reqneed:{ src: PR, a: 2, q: T('Request > Need হলে কী হয়?', 'What happens if Request > Need?'),
            opts: [T('wait', 'the process waits'), T('grant', 'it is granted'), T('error: maximum claim ছাড়িয়েছে', 'error: maximum claim exceeded'), T('সব rollback', 'everything rolls back')],
            s: T('Max-এর বেশি চাওয়া মানে bug → <b>error</b>', 'Asking beyond Max is a bug → <b>error</b>') },
  p4req:  { src: EX, a: 3, q: T('P1-কে (1,0,2) দেওয়ার পর Available (2,3,0)। P4 চাইল (3,3,0)। ফল?', 'After P1 got (1,0,2), Available = (2,3,0). P4 asks (3,3,0). Result?'),
            opts: [T('grant', 'grant'), T('wait: unsafe', 'wait: unsafe'), T('error', 'error'), T('wait: যথেষ্ট resource নেই', 'wait: not enough available')],
            s: T('A: 3 > 2 → Available-এর বেশি → <b>wait</b>, safety চালাতেই হয় না', 'A: 3 > 2 → more than Available → <b>wait</b>; no safety run needed') },
  p0req:  { src: EX, a: 1, q: T('একই অবস্থায় P0 চাইল (0,2,0)। ফল?', 'Same state, P0 asks (0,2,0). Result?'),
            opts: [T('grant', 'grant'), T('wait: unsafe', 'wait: unsafe'), T('error', 'error'), T('wait: যথেষ্ট resource নেই', 'wait: not enough available')],
            s: T('নতুন Available (2,1,0): কেউ শেষ করতে পারে না → <b>unsafe → wait</b>', 'New Available (2,1,0): nobody can finish → <b>unsafe → wait</b>') },
  detect: { src: PR, a: 1, q: T('Detection algorithm, safety algorithm-এর Need-এর জায়গায় কী ব্যবহার করে?', 'The detection algorithm uses … instead of Need'),
            opts: [T('Max', 'Max'), T('Request', 'Request'), T('Total', 'Total'), T('Available', 'Available')],
            s: T('বর্তমান <b>Request</b> মেটানো যায় কিনা দেখে।', 'It asks whether current <b>Requests</b> can be met.') },
  rmin3:  { src: EX, a: 4, q: T('3 টি process, প্রত্যেকের সর্বোচ্চ 2 টি instance লাগে। deadlock এড়াতে ন্যূনতম কত instance?', '3 processes each need at most 2 instances. Minimum instances for no deadlock?'),
            h: T('n(k−1)+1', 'n(k−1)+1'), s: T('3 × 1 + 1 = <b>4</b>', '3 × 1 + 1 = <b>4</b>') },
  rmin4:  { src: EX, a: 9, q: T('4 টি process, প্রত্যেকের সর্বোচ্চ 3 টি। ন্যূনতম instance?', '4 processes each need at most 3. Minimum instances?'),
            s: T('4 × 2 + 1 = <b>9</b>', '4 × 2 + 1 = <b>9</b>') },
  tapes:  { src: EX, a: 5, q: T('6 টি tape drive, প্রতিটি process-এর সর্বোচ্চ 2 টি লাগে। সর্বোচ্চ কয়টি process হলে deadlock হবে না?', '6 tape drives; each process needs at most 2. Largest number of processes that is deadlock-free?'),
            h: T('n(2−1)+1 ≤ 6', 'n(2−1)+1 ≤ 6'), s: T('n + 1 ≤ 6 → <b>5</b>', 'n + 1 ≤ 6 → <b>5</b>') },
  minx:   { src: EX, a: 2, q: T('ক্লাসিক টেবিলে Available = (x,3,2)। state safe হতে ন্যূনতম x?', 'Classic table with Available = (x,3,2). Minimum x for a safe state?'),
            h: T('P2-র A লাগে 6।', 'P2 needs 6 of A.'), s: T('x = 0,1 → unsafe; x = <b>2</b> → ⟨P1,P3,P4,P2,P0⟩', 'x = 0,1 unsafe; x = <b>2</b> gives ⟨P1,P3,P4,P2,P0⟩') },
  totalA: { src: EX, a: 9, q: T('Available (0,1,1); Allocation P0 (1,0,0), P1 (6,1,2), P2 (2,1,1), P3 (0,0,2)। Total A কত?', 'Available (0,1,1); Allocation P0 (1,0,0), P1 (6,1,2), P2 (2,1,1), P3 (0,0,2). Total of A?'),
            s: T('0 + 1 + 6 + 2 + 0 = <b>9</b>', '0 + 1 + 6 + 2 + 0 = <b>9</b>') },
  single: { src: EX, a: 3, q: T('একটি resource-এর 10 instance। Allocation (3,2,2), Max (7,4,6)। Available কত?', 'One resource with 10 instances. Allocation (3,2,2), Max (7,4,6). Available?'),
            s: T('10 − 7 = <b>3</b>; safe ⟨P1,P2,P0⟩', '10 − 7 = <b>3</b>; safe ⟨P1,P2,P0⟩') }
};

window.L = [
  { ic: '✓', t: T('Safe state', 'Safe states'), term: 'Safe state',
    learn: [T('Safe: এমন একটি ক্রম আছে যাতে সব process শেষ করতে পারে।', 'Safe: some order lets every process finish.'),
            T('Unsafe মানে deadlock হতে পারে, নিশ্চিত নয়।', 'Unsafe means deadlock is possible, not certain.')],
    f: 'Deadlocked ⊂ Unsafe', qs: ['kind', 'unsafe'] },
  { ic: '▦', t: T('ডেটা স্ট্রাকচার', 'Data structures'), term: 'Need, Available',
    learn: [T('চারটি: Available, Max, Allocation, Need।', 'Four of them: Available, Max, Allocation, Need.'),
            T('তুলনা component অনুযায়ী: প্রতিটি ঘর ≤ হতে হবে।', 'Compare component-wise: every entry must be ≤.')],
    f: 'Need = Max − Allocation', ex: { q: T('Max (3,2,2), Allocation (2,0,0) → Need?', 'Max (3,2,2), Allocation (2,0,0) → Need?'), steps: [T('3−2, 2−0, 2−0', '3−2, 2−0, 2−0'), T('= <b>(1,2,2)</b>', '= <b>(1,2,2)</b>')] },
    qs: ['needA', 'availB', 'totalA', 'single'] },
  { ic: '⚙', t: T('দুটি অ্যালগরিদম', 'The two algorithms'), term: 'Safety & request',
    learn: [T('Safety: Need ≤ Work হলে Work += Allocation।', 'Safety: if Need ≤ Work then Work += Allocation.'),
            T('Request: ≤ Need → ≤ Available → pretend → safe?', 'Request: ≤ Need → ≤ Available → pretend → safe?')],
    f: 'O(m·n²)', qs: ['cmplx', 'reqneed', 'p4req', 'p0req', 'detect'] },
  { ic: 'Σ', t: T('পরীক্ষার অংক', 'Exam maths'), term: 'n(k−1)+1',
    learn: [T('সবাই k−1 ধরে অপেক্ষা করলে আরও 1 টি হলেই একজন শেষ করতে পারে।', 'If everyone holds k−1 and waits, one more unit lets one finish.')],
    f: 'R = n(k−1) + 1', ex: { q: T('5 process, প্রত্যেকের 3 লাগে', '5 processes, each needs 3'), steps: [T('5 × 2 + 1', '5 × 2 + 1'), T('= <b>11</b>', '= <b>11</b>')] },
    qs: ['rmin3', 'rmin4', 'tapes', 'minx'] }
];

window.SETS = {
  state: { opts: [['t', T('সত্য', 'True')], ['f', T('মিথ্যা', 'False')]],
    items: [
      [T('Safe state-এ deadlock হতে পারে না', 'A safe state cannot deadlock'), 't', T('OS সবসময় একটি safe sequence চালাতে পারে।', 'The OS can always run a safe sequence.')],
      [T('প্রতিটি unsafe state deadlock', 'Every unsafe state is a deadlock'), 'f', T('Unsafe = সম্ভাবনা, নিশ্চয়তা নয়।', 'Unsafe = possible, not certain.')],
      [T('প্রতিটি deadlock state unsafe', 'Every deadlock state is unsafe'), 't', T('Deadlocked ⊂ Unsafe', 'Deadlocked ⊂ Unsafe')],
      [T('Safe sequence একটাই হয়', 'A safe sequence is unique'), 'f', T('একাধিক থাকতে পারে।', 'There can be several.')]
    ] },
  vec: { opts: [['y', T('হ্যাঁ ≤', 'Yes ≤')], ['n', T('না', 'No')]],
    items: [
      ['(1,2,2) ≤ (3,3,2)', 'y', T('1≤3, 2≤3, 2≤2', '1≤3, 2≤3, 2≤2')],
      ['(6,0,0) ≤ (5,3,2)', 'n', T('6 > 5: যোগফল ছোট হলেও চলবে না', '6 > 5: a smaller sum does not count')],
      ['(0,1,1) ≤ (0,1,0)', 'n', T('C: 1 > 0', 'C: 1 > 0')],
      ['(4,3,1) ≤ (7,4,5)', 'y', T('সব ঘর ≤', 'every entry ≤')],
      ['(7,4,3) ≤ (7,4,5)', 'y', T('সমান চলবে', 'equal is fine')]
    ] }
};

/* Interactive safety-run simulator on #sim */
window.WIDGETS = M => {
  const box = M.$('#sim'); if (!box) return;
  const ST = {
    orig: { t: T('মূল অবস্থা', 'Original state'), avail: [3,3,2],
      alloc: [[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]], need: [[7,4,3],[1,2,2],[6,0,0],[0,1,1],[4,3,1]] },
    p0: { t: T('P0-কে (0,2,0) দিলে', 'If P0 gets (0,2,0)'), avail: [2,1,0],
      alloc: [[0,3,0],[3,0,2],[3,0,2],[2,1,1],[0,0,2]], need: [[7,2,3],[0,2,0],[6,0,0],[0,1,1],[4,3,1]] }
  };
  const v = a => '(' + a.join(', ') + ')';
  const le = (a, b) => a.every((x, j) => x <= b[j]);
  let cur = 'orig', work, done, seq;
  const draw = () => {
    const s = ST[cur], all = done.every(Boolean), stuck = !all && !s.need.some((n, i) => !done[i] && le(n, work));
    box.innerHTML = `
      <div>
        <div class="row" style="margin-bottom:10px">
          <button class="sm ${cur==='orig'?'on':''}" data-st="orig">${ST.orig.t}</button>
          <button class="sm ${cur==='p0'?'on':''}" data-st="p0">${ST.p0.t}</button>
          <button class="sm" data-st="reset">${T('আবার শুরু', 'Reset')}</button>
        </div>
        <div class="hd"><span>${T('প্রসেস','Process')}</span><span>Allocation</span><span>Need</span><span>${T('অবস্থা','Status')}</span></div>
        <div class="procs">${s.need.map((n, i) => `<button class="pr ${done[i]?'done':(le(n,work)?'can':'')}" data-p="${i}">
          <b>P${i}</b><span>${v(s.alloc[i])}</span><span>${v(n)}</span>
          <span>${done[i] ? '<span class="pill-ok">' + T('শেষ','done') + '</span>' : (le(n, work) ? '<span class="pill-w">' + T('চালানো যায়','can run') + '</span>' : '<span class="pill-no">Need &gt; Work</span>')}</span></button>`).join('')}</div>
      </div>
      <div class="card">
        <span class="label"><i></i>Work</span>
        <div class="work">${v(work)}</div>
        <p class="mut" style="margin:6px 0 10px">${T('একটি process-এ চাপ দাও: Need ≤ Work হলে সেটি শেষ হয়ে Allocation ফেরত দেয়।', 'Tap a process: if Need ≤ Work it finishes and returns its Allocation.')}</p>
        <span class="label"><i></i>${T('ক্রম', 'Sequence')}</span>
        <div class="seq">${seq.map(i => '<span>P' + i + '</span>').join('')}</div>
        <p class="verdict" style="margin-top:12px">${all ? '<span class="pill-ok">' + T('SAFE ✓ Work = Total (10, 5, 7)', 'SAFE ✓ Work = Total (10, 5, 7)') + '</span>' : stuck ? '<span class="pill-no">' + T('আটকে গেছে → UNSAFE', 'Stuck → UNSAFE') + '</span>' : ''}</p>
      </div>`;
  };
  const reset = () => { const s = ST[cur]; work = [...s.avail]; done = s.need.map(() => false); seq = []; draw(); };
  box.addEventListener('click', e => {
    const st = e.target.closest('[data-st]');
    if (st) { if (st.dataset.st !== 'reset') cur = st.dataset.st; reset(); return; }
    const b = e.target.closest('[data-p]'); if (!b) return;
    const i = +b.dataset.p, s = ST[cur];
    if (done[i]) return;
    if (!le(s.need[i], work)) { M.shake(b); M.toast(T(`P${i}: Need ${v(s.need[i])} &gt; Work ${v(work)}`, `P${i}: Need ${v(s.need[i])} &gt; Work ${v(work)}`)); return; }
    work = work.map((w, j) => w + s.alloc[i][j]); done[i] = true; seq.push(i); draw();
    if (done.every(Boolean)) M.confetti(40);
  });
  reset();
};
