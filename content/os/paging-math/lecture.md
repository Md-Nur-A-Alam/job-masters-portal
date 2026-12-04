# Paging Math

> **In one line:** Paging splits the logical address into a **page number** $p$ and an **offset** $d$, looks $p$ up in the **page table** to get a **frame number** $f$, and forms the physical address $f \times \text{page size} + d$; every exam number (bits, page-table size, levels, TLB effective access time, page-fault EAT) follows from powers of two and a weighted average.
>
> **বাংলায়:** Logical address-কে দুই ভাগ করা হয়: page number আর offset। Page table থেকে page-এর frame number বের করে offset জুড়ে দিলেই physical address। Paging-এর সব অঙ্ক আসলে 2-এর ঘাত আর গড় সময়ের (weighted average) হিসাব।

**Learning objectives.** After this lecture you can:

1. Split any address into page number and offset given the address size and page size (decimal, binary or hex).
2. Translate a logical address to a physical address through a page table, and detect invalid accesses.
3. Compute the **number of pages and frames**, **page-table entry (PTE) size** and **page-table size**.
4. Explain **multilevel (hierarchical), hashed and inverted** page tables, and compute the number of levels and the memory a multilevel table really uses.
5. Compute **TLB effective access time (EAT)**, including multilevel tables, and the hit ratio needed for a target EAT.
6. Compute **EAT with a page-fault rate**, and the maximum fault rate for a given slowdown.
7. Translate a (segment, offset) pair with a segment table.

**Where it sits.** Paging is the cure for the external fragmentation we met in *Memory management & contiguous allocation*. It is the foundation of **virtual memory** and *demand paging*, which leads to *Page replacement hit/miss math*. In Silberschatz it is in the chapters "Main Memory" (paging, TLB, page-table structure) and "Virtual Memory" (EAT with page faults).

## 1. Basic method

- Physical memory is divided into fixed-size blocks called **frames**.
- Logical memory is divided into blocks of the **same size** called **pages**.
- Page size is a **power of 2** (typically 4 KB; between 512 bytes and 1 GB on real hardware).
- A process of $n$ pages needs $n$ free frames, **anywhere** in memory: **no external fragmentation**.
- The **page table** (one per process) stores, for every page, the frame that holds it.

If the logical address space is $2^m$ bytes and the page size is $2^n$ bytes:

```text
 logical address (m bits)
 +-----------------------+-----------------+
 |  page number  p       |   offset  d     |
 |    (m − n bits)       |    (n bits)     |
 +-----------------------+-----------------+

 physical address
 +-----------------------+-----------------+
 |  frame number f       |   offset  d     |   (offset copied unchanged)
 +-----------------------+-----------------+
```

$$p = \left\lfloor \frac{\text{LA}}{\text{page size}} \right\rfloor, \qquad d = \text{LA} \bmod \text{page size}, \qquad \text{PA} = f \times \text{page size} + d$$

The paging hardware:

```text
          +-----+---+                         +-----+---+
 CPU ───▶ |  p  | d |                         |  f  | d | ───▶ physical memory
          +-----+---+                         +-----+---+
             │                                   ▲
             │      page table                   │
             │     +--------+                    │
             └───▶ |  ...   |                    │
                   |   f    | ───────────────────┘
                   |  ...   |
                   +--------+
                   (base in PTBR)
```

The **page-table base register (PTBR)** points to the current process's page table; a context switch only changes the PTBR.

> **বাংলায়:** Page আর frame একই সাইজের। Offset কখনো বদলায় না; শুধু page number-এর জায়গায় frame number বসে।

## 2. The formula sheet

| Quantity | Formula |
|---|---|
| Offset bits $d$ | $\log_2(\text{page size})$ |
| Page-number bits | logical-address bits − $d$ |
| Number of pages | $2^{\text{page bits}}$ = logical space / page size |
| Frame-number bits | physical-address bits − $d$ |
| Number of frames | physical memory / page size |
| PTE size | frame bits + control bits (valid, dirty, reference, protection), rounded up to whole bytes |
| Page-table size | number of pages × PTE size |
| Average internal fragmentation | half a page per process |

**Powers you must know:** $2^{10}$ = 1 K, $2^{20}$ = 1 M, $2^{30}$ = 1 G, $2^{40}$ = 1 T, $2^{50}$ = 1 P.

> **বাংলায়:** Offset bit = log₂(page size); বাকি bit-গুলো page number। Page table size = page সংখ্যা × প্রতিটা entry-র সাইজ।

## 3. Worked example: the standard 32-bit case

**32-bit logical address, page size 4 KB, PTE = 4 bytes.**

1. Offset bits: $4 \text{ KB} = 2^{12}$ → **12 bits**.
2. Page-number bits: $32 - 12$ = **20 bits** → $2^{20}$ = **1,048,576 pages**.
3. Page-table size: $2^{20} \times 4 \text{ B} = 2^{22}$ B = **4 MB** per process.

That 4 MB must be **contiguous** in memory, for every process. This is why multilevel tables exist (Section 6).

**Variant with an explicit PTE size.** 32-bit virtual address, page size 2 KB, 24-bit physical address. Offset = 11 bits; page bits = 32 − 11 = **21** ($2^{21}$ entries); frame bits = 24 − 11 = **13**. With 3 control bits a PTE has 16 bits = **2 B**, so the page table is $2^{21} \times 2 = 2^{22}$ B = **4 MB**.

**Another:** 40-bit virtual address, 16 KB pages, 4 B PTE → $2^{40-14} = 2^{26}$ entries × 4 B = **256 MB** per process (clearly impractical as a single table).

**64-bit flat table:** 4 KB pages, 8 B PTE → $2^{52}$ entries × $2^3$ B = $2^{55}$ B = **32 PB**. Impossible, so 64-bit systems use 4- or 5-level tables (x86-64) or hashed/inverted tables.

## 4. Worked example: address translation

### 4.1 Decimal

Logical address space 64 KB (16-bit addresses), page size 1 KB, physical memory 32 KB.

- Offset = 10 bits; page number = 6 bits (64 pages); frame number = 15 − 10 = 5 bits (32 frames).
- Page table (part): page 0 → frame 3, page 1 → frame 7, page 2 → frame 5, page 3 → frame 12.

| Logical address | p = ⌊LA/1024⌋ | d = LA mod 1024 | f | PA = f·1024 + d |
|---|---|---|---|---|
| 2500 | 2 | 452 | 5 | **5572** |
| 1023 | 0 | 1023 | 3 | **4095** |
| 1024 | 1 | 0 | 7 | **7168** |
| 3100 | 3 | 28 | 12 | **12316** |

**In binary** (2500): `000010 0111000100` → p = `000010` = 2, d = `0111000100` = 452. Replace p by f = 5 = `00101`: PA = `00101 0111000100` = 5572 ✓.

### 4.2 The textbook toy example

Page size 4 bytes, physical memory 32 bytes (8 frames), page table [5, 6, 1, 2].

| LA | p | d | f | PA |
|---|---|---|---|---|
| 0 | 0 | 0 | 5 | 20 |
| 3 | 0 | 3 | 5 | 23 |
| 4 | 1 | 0 | 6 | 24 |
| 13 | 3 | 1 | 2 | 9 |
| 15 | 3 | 3 | 2 | 11 |

### 4.3 Hex (the fastest method)

16-bit address 0x3A7F, page size 4 KB (12-bit offset = **3 hex digits**). p = **0x3**, d = **0xA7F**. If page 3 is in frame 7, PA = **0x7A7F** (= 31359). With a hex address and a page size of $16^k$, just split the digits.

### 4.4 Invalid accesses

Each PTE has a **valid–invalid bit**. If a process has 6 pages (0–5) in an 8-entry table, pages 6 and 7 are marked invalid and any access traps. Many systems also keep a **page-table length register (PTLR)**; a page number ≥ PTLR traps. In demand paging, "invalid" can also mean "valid but not in memory", which causes a **page fault** (Section 9).

> **বাংলায়:** Hex address হলে offset-এর hex digit আলাদা করে ফেললেই page number পাওয়া যায়। Valid bit 0 হলে trap বা page fault হয়।

## 5. Internal fragmentation and page size

A process of 72,766 bytes with 2,048-byte pages needs 35 full pages + 1,086 bytes, i.e. **36 pages**, wasting 2,048 − 1,086 = **962 bytes** in the last page. Worst case almost a full page; on average **half a page** per process.

Page size trade-off:

| Smaller pages | Larger pages |
|---|---|
| Less internal fragmentation | Smaller page tables |
| Better locality match | More efficient disk I/O per transfer |
| Larger page tables, more TLB misses | More internal fragmentation |

Tanenbaum's estimate of the optimal page size is $p = \sqrt{2se}$ for average process size $s$ and PTE size $e$. With $s$ = 1 MB and $e$ = 8 B: $p = \sqrt{2 \cdot 2^{20} \cdot 8} = 4096$ bytes = **4 KB**.

## 6. Structure of the page table

### 6.1 Hierarchical (multilevel) paging

Page the page table itself. **Two-level, 32-bit, 4 KB pages, 4 B PTE:**

```text
 +------------+------------+--------------+
 |  p1 (10)   |  p2 (10)   |  d (12)      |
 +------------+------------+--------------+
   index into   index into    offset in page
   outer table  inner table
```

An inner table fills exactly one page: 4096 / 4 = 1024 entries = 10 bits. Translation: outer[p1] → address of an inner table; inner[p2] → frame; append d. Also called a **forward-mapped** page table.

**Why it saves memory.** Each inner table maps 1024 × 4 KB = 4 MB. A process that uses 8 MB of code/data at the bottom and a 4 MB stack at the top needs 1 outer page + 2 inner pages + 1 inner page = **4 pages = 16 KB** of page tables instead of a 4 MB flat table.

**Number of levels.** Levels = $\lceil \text{page-number bits} / \log_2(\text{PTEs per page}) \rceil$.

- 46-bit virtual address, 8 KB pages, 4 B PTE: offset 13 bits, page-number bits 33; entries per page = 8192 / 4 = 2048 = 11 bits → $\lceil 33/11 \rceil$ = **3 levels**.
- x86-64: 48-bit virtual address, 4 KB pages, 8 B PTE: 36 page bits, 512 entries per page = 9 bits → 36 / 9 = **4 levels**.

Cost: each level adds a memory access on a TLB miss.

### 6.2 Hashed page table

For address spaces > 32 bits: hash the virtual page number into a table; each bucket holds a chain of (VPN, frame, next). **Clustered** variants map several pages per entry.

### 6.3 Inverted page table

**One entry per physical frame** (not per page), holding (process-id, page number). Size depends on physical memory: 4 GB RAM with 4 KB frames → $2^{32}/2^{12} = 2^{20}$ entries for the **whole system**. Lookup must search (use a hash table); shared memory is awkward. Used in PowerPC, UltraSPARC, IA-64.

> **বাংলায়:** Multilevel table-এ শুধু ব্যবহৃত অংশের inner table রাখতে হয়, তাই memory বাঁচে; কিন্তু প্রতিটা level-এ একটা বাড়তি memory access লাগে। Inverted table-এ entry সংখ্যা = frame সংখ্যা।

## 7. The TLB and effective access time

With the page table in memory, **every access needs two memory accesses** (PTE, then data). The **translation look-aside buffer (TLB)** is a small, fast associative cache of recent (page → frame) pairs, often with **ASIDs** so it need not be flushed on every context switch.

```text
 CPU ─(p,d)─▶ TLB ──hit──▶ f ─▶ (f,d) ─▶ memory
               │
              miss
               ▼
          page table in memory ──▶ f  (and load (p,f) into the TLB)
```

Let $\alpha$ = hit ratio, $t$ = TLB lookup time, $m$ = memory access time. With the TLB searched first (sequential model):

$$\text{EAT} = \alpha\,(t + m) + (1 - \alpha)\,(t + 2m)$$

**Worked example** ($t$ = 20 ns, $m$ = 100 ns):

| Hit ratio | Calculation | EAT | Slowdown vs 100 ns |
|---|---|---|---|
| 80% | 0.80 × 120 + 0.20 × 220 | **140 ns** | 40% |
| 98% | 0.98 × 120 + 0.02 × 220 | **122 ns** | 22% |
| no TLB | 2 × 100 | **200 ns** | 100% |

**Newer Silberschatz edition** ignores the TLB time ($t$ = 0), $m$ = 10 ns: 80% → 0.8 × 10 + 0.2 × 20 = **12 ns**; 99% → **10.1 ns**. Read the question to see whether TLB time is given.

**Hit ratio for a target.** With $t$ = 20, $m$ = 100, what $\alpha$ gives EAT = 125 ns? $120\alpha + 220(1-\alpha) = 125 \Rightarrow 220 - 100\alpha = 125 \Rightarrow \alpha$ = **0.95**.

**Another:** $t$ = 10 ns, $m$ = 50 ns, 90% → 0.9 × 60 + 0.1 × 110 = **65 ns**.

**Multilevel tables.** A miss on a $k$-level table costs $t + (k+1)m$. With 98%, $t$ = 20, $m$ = 100: two-level → 0.98 × 120 + 0.02 × 320 = **124 ns**; four-level → 0.98 × 120 + 0.02 × 520 = **128 ns**. A good TLB hides most of the cost of deep tables.

> **Key idea:** some books start the page-table lookup in **parallel** with the TLB search, so a miss costs only 2m: EAT = α·(t + m) + (1−α)·(2m). With t = 20, m = 100, α = 0.8 that gives 0.8 × 120 + 0.2 × 200 = **136 ns**. State your model in one line; examiners accept either if it is stated.
>
> **বাংলায়:** TLB hit হলে একবার memory access, miss হলে দুবার (আর k-level table হলে k+1 বার)। EAT = দুই ক্ষেত্রের সময়ের weighted average।

## 8. Memory protection and sharing

Protection bits per PTE (read/write/execute) and the valid–invalid bit. **Shared pages:** reentrant (pure) code such as a C library can be mapped into many page tables at the same frames: e.g. 40 users of a 150 KB editor with 50 KB private data need 150 + 40 × 50 = 2150 KB instead of 40 × 200 = 8000 KB.

## 9. Effective access time with page faults (demand paging)

With demand paging, a page may be on disk. Let $p$ = page-fault rate (0 ≤ p ≤ 1), $ma$ = memory access time, and *fault time* = total page-fault service time.

$$\text{EAT} = (1 - p) \times ma + p \times \text{page-fault time}$$

**Worked example** ($ma$ = 200 ns, fault service = 8 ms = 8,000,000 ns):

$$\text{EAT} = (1-p)\cdot 200 + p \cdot 8{,}000{,}000 = 200 + 7{,}999{,}800\,p \ \text{ns}$$

- If $p$ = 1/1000: EAT = 200 + 7999.8 = **8199.8 ns ≈ 8.2 µs**: the computer is slowed by a factor of about **40**.
- For less than **10%** degradation: $220 > 200 + 7{,}999{,}800p \Rightarrow p < 2.5 \times 10^{-6}$, i.e. fewer than **one fault per 399,990 accesses**.

**Dirty pages.** If a clean fault costs 8 ms, a dirty fault (write-back first) costs 20 ms, and 70% of victims are dirty, the average service time is 0.3 × 8 + 0.7 × 20 = **16.4 ms**. With $ma$ = 100 ns and target EAT ≤ 200 ns: $p \le 100 / (16{,}400{,}000 - 100) \approx 6.1 \times 10^{-6}$ (about 1 in 164,000).

**TLB + page faults together.** $t$ = 20 ns, $m$ = 100 ns, TLB hit 98%, $p$ = 0.0001, fault service 10 ms: the no-fault EAT is 122 ns, so EAT = 0.9999 × 122 + 0.0001 × 10,000,000 ≈ **1122 ns**. One fault in ten thousand already makes memory nine times slower.

> **বাংলায়:** Page fault-এ millisecond লাগে, আর memory access-এ nanosecond; তাই fault rate খুব ছোট না হলে EAT লাফিয়ে বেড়ে যায়। হাজারে একটা fault মানেই প্রায় ৪০ গুণ ধীর।

## 10. Segmentation (brief)

Segmentation matches the **programmer's view**: a program is a set of variable-size segments (main, stack, symbol table, library). A logical address is **⟨segment number s, offset d⟩**. The **segment table** gives a **base** and a **limit** for each segment: if $d < \text{limit}[s]$ then PA = base[s] + d, else **trap**.

**Exercise table** (base, limit): S0 (219, 600), S1 (2300, 14), S2 (90, 100), S3 (1327, 580), S4 (1952, 96).

| ⟨s, d⟩ | Check | Physical |
|---|---|---|
| ⟨0, 430⟩ | 430 < 600 | **649** |
| ⟨1, 10⟩ | 10 < 14 | **2310** |
| ⟨2, 500⟩ | 500 ≥ 100 | **trap** |
| ⟨3, 400⟩ | 400 < 580 | **1727** |
| ⟨4, 112⟩ | 112 ≥ 96 | **trap** |

Textbook figure: S2 base 4300 limit 400: ⟨2, 53⟩ → **4353**; S3 base 3200 limit 1100: ⟨3, 852⟩ → **4052**; ⟨0, 1222⟩ with limit 1000 → **trap**.

| | Paging | Segmentation |
|---|---|---|
| Unit size | Fixed (page) | Variable (segment) |
| User-visible? | No | Yes (logical units) |
| Fragmentation | Internal | External |
| Address | single number, split by hardware | ⟨s, d⟩ explicitly |

Real systems combine them (segmentation with paging, e.g. IA-32), where each segment is itself paged.

> **বাংলায়:** Segmentation-এ offset-কে limit-এর সাথে তুলনা করতে হয়; বড় বা সমান হলে trap। Paging-এ internal, segmentation-এ external fragmentation।

## 11. Exam variants you must be able to solve

| Asked | What to do |
|---|---|
| "How many bits for page number and offset?" | offset = log₂(page size); rest = page number |
| "Number of pages / frames" | 2^(page bits); physical size / page size |
| "Size of the page table" | entries × PTE size (find PTE size from frame bits + flags if needed) |
| "Translate LA (decimal/hex)" | p = LA div size, d = LA mod size; PA = f·size + d |
| "How many levels?" | ⌈page bits / log₂(PTEs per page)⌉ |
| "Memory used by a 2-level table for this process" | count outer + inner tables actually needed |
| "EAT with TLB" | α(t+m) + (1−α)(t+(k+1)m) |
| "Required hit ratio" | solve the linear equation for α |
| "EAT with page faults / max fault rate" | (1−p)·ma + p·fault time; solve for p |
| "Segment address" | d < limit ? base + d : trap |

## 12. Common mistakes

- Using decimal 1000 instead of 1024 for KB (or $10^6$ for MB) in paging problems.
- Forgetting that the offset is **copied unchanged**.
- Page-table size: multiplying the number of **frames** instead of **pages** by the PTE size (except for inverted tables).
- Writing EAT on a miss as $t + m$ (forgetting the page-table access) or forgetting the extra levels.
- Mixing units: page-fault time in ms with memory time in ns; convert both to ns.
- In segmentation, allowing $d = $ limit (must be strictly less).
- Claiming paging has external fragmentation.

## 13. Viva quick answers

- **Why is page size a power of 2?** So the split into p and d is just taking bit fields, with no division.
- **Does paging have fragmentation?** Internal only, on average half a page per process.
- **What is the PTBR?** Register pointing to the current page table; changed on a context switch.
- **What is a TLB?** A small associative cache of page→frame translations.
- **Why multilevel paging?** To avoid one huge contiguous page table; only used parts are allocated.
- **What does an inverted page table index by?** Physical frame; one table for the whole system.
- **EAT with 80% hit, 20 ns TLB, 100 ns memory?** 140 ns.
- **What is the ASID?** Address-space identifier in TLB entries, so the TLB need not be flushed on context switch.
- **Page fault vs TLB miss?** TLB miss: translation not cached (cost ns); page fault: page not in memory (cost ms).
- **What is a shared page?** A frame mapped in several page tables, typically reentrant code.

## Summary

- **d = log₂(page size)**; **page bits = address bits − d**; **PA = f × page size + d**.
- 32-bit, 4 KB, 4 B PTE → 20/12 split, $2^{20}$ entries, **4 MB** table.
- Multilevel: 10/10/12 for 32-bit; levels = ⌈page bits / bits per level⌉; x86-64 uses 4 levels.
- Inverted table: one entry per frame.
- **EAT (TLB)** = α(t + m) + (1−α)(t + 2m): 80% → 140 ns, 98% → 122 ns (t = 20, m = 100).
- **EAT (faults)** = (1 − p)·ma + p·fault time: 200 ns, 8 ms, p = 0.001 → 8.2 µs; < 10% slowdown needs p < 2.5 × 10⁻⁶.
- Segmentation: d < limit ? base + d : trap.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapters "Main Memory" (paging, TLB, structure of the page table, segmentation) and "Virtual Memory" (performance of demand paging); Tanenbaum & Bos, *Modern Operating Systems*, "Paging" and "Page tables for large memories"; Stallings, *Operating Systems*, "Paging".
