# Paging Math

**Split the address, look up the frame, glue the offset back**

Operating Systems · Memory Management

Note: Open with the analogy of a book index: "page 37, line 12" → the librarian tells you which shelf holds page 37; the line number stays the same. Ask: "What changes and what stays the same?" Duration: about 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. Pages, frames, page table
2. Bits: page number and offset
3. Page-table size
4. Address translation (decimal, binary, hex)
5. Multilevel, hashed, inverted tables
6. TLB EAT and page-fault EAT; segmentation

Note: Tell the class every paging numerical is powers of two plus a weighted average. No new maths, just discipline.

---

## The basic idea

```text
logical:   | page p  | offset d |
               │ page table
               ▼
physical:  | frame f | offset d |
```

- Page size = frame size = 2ⁿ
- No external fragmentation
- PTBR points to the current page table

Note: Emphasise that d is copied unchanged. Ask: "Why must the page size be a power of two?" So the split is just bit fields.

---

## Formula sheet

| Quantity | Formula |
|---|---|
| offset bits | log₂(page size) |
| page bits | address bits − offset bits |
| # pages | 2^(page bits) |
| frame bits | physical bits − offset bits |
| table size | # pages × PTE size |

Note: Write these on the side board and keep them there for the whole class.

---

## Worked: 32-bit, 4 KB, 4 B PTE

- offset = 12 bits
- page number = 32 − 12 = **20 bits**
- 2²⁰ = 1,048,576 entries
- table = 2²⁰ × 4 B = **4 MB** per process

Contiguous 4 MB per process → too big

Note: Ask the follow-up: 40-bit, 16 KB, 4 B? 2²⁶ × 4 = 256 MB. Let students compute before revealing.

---

## Worked: translation

16-bit LA, 1 KB pages, table: 0→3, 1→7, 2→5, 3→12

| LA | p | d | f | PA |
|---|---|---|---|---|
| 2500 | 2 | 452 | 5 | **5572** |
| 1024 | 1 | 0 | 7 | **7168** |
| 3100 | 3 | 28 | 12 | **12316** |

Hex: 0x3A7F, 4 KB pages, page 3 → frame 7 ⇒ **0x7A7F**

Note: Show 2500 in binary: 000010|0111000100. Replace 000010 by the frame bits. With hex and 4 KB pages, the last three hex digits are the offset.

---

## Internal fragmentation

- 72,766 B process, 2 KB pages → **36 pages**
- last page holds 1,086 B → waste **962 B**
- Average waste: ½ page per process
- Optimal size ≈ √(2se): s = 1 MB, e = 8 B → **4 KB**

Note: Ask: "Small pages or big pages?" Small pages waste less inside but need bigger tables and more TLB entries.

---

## Two-level paging (32-bit)

```text
| p1 (10) | p2 (10) | d (12) |
```

- Inner table = 1024 PTEs = one 4 KB page
- Each inner table maps 4 MB
- 8 MB bottom + 4 MB stack → 1 + 2 + 1 = **4 pages = 16 KB**

Note: Contrast 16 KB with the 4 MB flat table. This is why hierarchical paging exists.

---

## How many levels?

$$\text{levels} = \left\lceil \frac{\text{page bits}}{\log_2(\text{PTEs per page})} \right\rceil$$

- 46-bit VA, 8 KB page, 4 B PTE: ⌈33 / 11⌉ = **3**
- x86-64: 48-bit, 4 KB, 8 B: 36 / 9 = **4**
- Inverted table: one entry per **frame** (4 GB / 4 KB = 2²⁰)

Note: Mention hashed page tables for > 32-bit spaces. Inverted tables are sized by physical memory, not by the process.

---

## TLB effective access time

$$\text{EAT} = \alpha(t+m) + (1-\alpha)(t+2m)$$

| t = 20, m = 100 | EAT |
|---|---|
| α = 80% | **140 ns** |
| α = 98% | **122 ns** |
| no TLB | 200 ns |

Target 125 ns → α = **0.95**

Note: Derive 0.95 on the board: 120α + 220(1 − α) = 125. Mention the newer edition's numbers: m = 10 ns, t ignored: 80% → 12 ns, 99% → 10.1 ns.

---

## Multilevel + TLB

- Miss on a k-level table costs **t + (k+1)m**
- 98%, t = 20, m = 100:
  - 2-level → **124 ns**
  - 4-level → **128 ns**

A good TLB hides deep tables

Note: Ask: "Why does x86-64 get away with four levels?" Because the hit ratio is very high.

---

## Page-fault EAT

$$\text{EAT} = (1-p)\,ma + p \cdot \text{fault time}$$

- ma = 200 ns, fault = 8 ms → EAT = 200 + 7,999,800p
- p = 0.001 → **8199.8 ns** (≈ 40× slower)
- < 10% slowdown → p < **2.5 × 10⁻⁶** (1 in 399,990)

Note: Insist on converting ms to ns first. This slide explains why page-replacement quality matters, which is the next class.

---

## Segmentation (brief)

| Seg | Base | Limit |
|---|---|---|
| 0 | 219 | 600 |
| 2 | 90 | 100 |
| 3 | 1327 | 580 |

- ⟨0, 430⟩ → **649** · ⟨3, 400⟩ → **1727** · ⟨2, 500⟩ → **trap**
- Variable size → external fragmentation

Note: Rule: d < limit ? base + d : trap. Compare quickly with paging: fixed size, internal fragmentation, invisible to the programmer.

---

## Exam patterns

- Bits of p and d; # pages, # frames
- Page-table size (find PTE size first)
- Translate LA → PA (decimal / hex)
- Levels of a multilevel table
- EAT with TLB; required hit ratio
- EAT with page faults; maximum fault rate

Note: Tell them to always write units and convert ms to ns before plugging in.

---

## Summary

- d = log₂(page size); PA = f·size + d
- 32-bit/4 KB/4 B → 4 MB table
- Multilevel saves space; levels = ⌈page bits / bits per level⌉
- EAT = α(t+m) + (1−α)(t+2m)
- Fault EAT = (1−p)ma + p·fault

**Exercise:** 32-bit LA, 8 KB pages, 4 B PTE. Find offset bits, page bits, entries and table size. Then EAT for t = 10 ns, m = 50 ns, α = 90%.

Note: Answer: offset 13 bits, page bits 19, 2¹⁹ = 524,288 entries, table 2¹⁹ × 4 = 2 MB. EAT = 0.9 × 60 + 0.1 × 110 = 65 ns. Verified by script.
