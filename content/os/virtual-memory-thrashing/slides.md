# Virtual Memory & Thrashing

**Run big programs in small memory, without drowning in page faults**

Operating Systems · Memory Management

Note: Open with: "Your laptop has 8 GB of RAM, yet 40 Chrome tabs, an IDE and a game all run. How?" Then: "And why does it sometimes freeze with the disk light on?" Those two questions are today's topic. About 40 minutes plus a 10-minute exercise.

---

## Today's plan

1. Virtual memory and demand paging
2. Page-fault handling, step by step
3. Effective access time numericals
4. Copy-on-write
5. Frame allocation, global vs local
6. Thrashing, working set, PFF

Note: Link back to the last class on paging and TLB. Today we add the disk to the picture.

---

## Virtual memory

- Logical address space **larger** than physical memory
- Only the **needed pages** are in frames; the rest are in swap
- More processes in memory → higher CPU utilisation
- Faster start, easy sharing, cheap `fork()`

Note: Draw three boxes: virtual space, RAM, swap. Arrows from some pages to frames and others to disk. Ask: "What tells the CPU which pages are in RAM?" Answer: the valid–invalid bit.

---

## Demand paging

| page | frame | bit |
|---|---|---|
| 0 | 4 | v |
| 1 | – | i (on disk) |
| 2 | 6 | v |
| 6 | – | i (illegal) |

- Load a page **only when referenced** (lazy pager)
- **Pure** demand paging: start with zero pages
- Works because of **locality of reference**

Note: Stress that "i" has two meanings: on disk, or not part of the process. The OS checks which one in the PCB.

---

## Page-fault handling

1. Reference → bit = i → **trap**
2. OS checks: illegal → terminate
3. Find a **free frame** (or replace)
4. **Disk read** into the frame (CPU runs others)
5. Update page table: frame, bit = v
6. **Restart the instruction**

Note: Act it out: one student is the CPU, one the OS, one the disk. Ask: "Why restart instead of continue?" Because the instruction was interrupted half-way.

---

## Effective access time

$$\text{EAT} = (1-p)\,t_m + p\,t_{pf}$$

$t_m$ = 200 ns, $t_{pf}$ = 8 ms, $p$ = 1/1000

EAT = 199.8 + 8,000 = **8,199.8 ns ≈ 8.2 µs** → **41× slower**

Note: Convert units first: 8 ms = 8,000,000 ns. Ask the class to guess the slowdown before revealing 41×.

---

## How rare must faults be?

Target: at most **10%** slowdown → EAT ≤ 220 ns

$$200 + 7{,}999{,}800\,p \le 220$$

$$p \le 2.5 \times 10^{-6}$$

≈ **1 fault per 399,990 accesses**

Note: Self-check: 2.5e-6 × 8 ms = 20 ns, exactly the 10% budget. This number shows why locality is essential.

---

## Dirty-page variant

- $t_m$ = 100 ns; clean victim 8 ms, dirty victim 20 ms; 70% dirty
- Average service = 0.3×8 + 0.7×20 = **16.4 ms**
- EAT ≤ 200 ns → $p \le 100 / 16{,}399{,}900 \approx 6.1\times10^{-6}$

The **dirty bit** avoids writing back clean pages

Note: Always average the service time first, then plug into EAT. Students often average EATs instead.

---

## Copy-on-write

```text
fork():  parent ─> [A][B][C] <─ child   (shared, read-only)
child writes B:  child ─> [B'] (private copy)
```

- 100-page parent, child calls `exec()` → **0** pages copied
- Child writes 3 pages → **3** copied (not 100)

Note: Connect to fork() from the process-creation class. Mention vfork() as the extreme version.

---

## Frame allocation

| Scheme | Rule | Example |
|---|---|---|
| Equal | ⌊m/n⌋ | 93 frames, 5 procs → 18 each |
| Proportional | $s_i m / S$ | 62 frames, sizes 10 & 127 → **4 & 57** |
| Priority | by priority (and size) | high takes from low |

Note: Work 10/137 × 62 = 4.53 and 127/137 × 62 = 57.47 on the board. Ask: "What do we do with the spare frame?" Keep it in the free pool.

---

## Global vs local replacement

| | Global | Local |
|---|---|---|
| Victim from | all frames | own frames |
| Throughput | higher | lower |
| Predictable? | no | yes |
| Used by | Linux, Windows | some RT systems |

Note: Ask: "Does local replacement prevent thrashing?" No, it only stops one thrashing process from dragging others down.

---

## Thrashing

```text
CPU util ^      ____
         |    /     \
         |  /         \___  <- thrashing
         +--------------------> degree of multiprogramming
```

More processes → fewer frames each → more faults → CPU idle → OS adds **more** processes

Note: Draw the curve. Walk the vicious circle slowly. Ask: "What would you do as the OS designer?"

---

## Working-set model

Refs: 1 2 3 1 2 4 5 4 5 4 6 7 6 7 6 7 1 2 · Δ = 4

| t | 5 | 7 | 10 | 14 | 18 |
|---|---|---|---|---|---|
| WS | {1,2,3} | {1,2,4,5} | {4,5} | {6,7} | {1,2,6,7} |

$D = \sum WSS_i$; if $D > m$ → **suspend** a process

Note: Show the localities {1,2,3} → {4,5} → {6,7} → {1,2}. Example: WSS 12+25+30+18 = 85 > 80 frames → suspend one.

---

## Page-fault frequency

- Fault rate **> upper bound** → give a frame
- Fault rate **< lower bound** → take a frame
- No free frame? → **suspend** a process

Controls the fault rate directly

Note: Draw the falling curve of fault rate vs frames with two horizontal lines. This is the practical alternative to tracking working sets exactly.

---

## Locality in code

```c
int data[128][128];      // one row = one page
for (j...) for (i...) data[i][j] = 0;  // 16,384 faults
for (i...) for (j...) data[i][j] = 0;  // 128 faults
```

(fewer than 128 frames, LRU)

Note: Ask the class to predict before revealing. Row-major storage in C means the inner loop should run over j.

---

## Exam patterns

- EAT with page faults (units!)
- Max fault rate for a target slowdown
- Dirty-page and TLB variants
- Equal / proportional allocation
- Working set at time t; thrashing if D > m
- Page-fault steps; thrashing graph; COW

Note: Remind them to write the formula first; marks are given for it even if arithmetic slips.

---

## Summary

- Demand paging + valid–invalid bit
- Fault: trap → check → frame → read → update → restart
- EAT = (1−p)t_m + p·t_pf
- COW makes fork() cheap
- Thrashing: D > m; fix with working set, PFF, fewer processes

**Exercise:** t_m = 100 ns, t_pf = 5 ms. Find EAT for p = 0.0002 and the max p for ≤ 20% slowdown.

Note: Answer: EAT = 0.9998 × 100 + 0.0002 × 5,000,000 = 99.98 + 1,000 = 1,099.98 ns ≈ 1.1 µs. For ≤ 120 ns: 100 + 4,999,900p ≤ 120 → p ≤ 20/4,999,900 ≈ 4.0 × 10⁻⁶ (about 1 in 249,995).
