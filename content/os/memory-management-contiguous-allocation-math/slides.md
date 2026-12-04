# Memory Management & Contiguous Allocation

**Where does a process live in RAM, and what does it waste?**

Operating Systems · Memory Management

Note: Open with a parking-lot analogy: cars (processes) of different lengths, one continuous kerb (memory). Ask: "If cars leave at random, why might a long bus not fit even though there is enough total free kerb?" That is external fragmentation. Duration: about 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. Base and limit registers
2. Address binding; logical vs physical; MMU
3. Swapping time
4. Fixed vs variable partitions
5. First, next, best, worst fit (worked)
6. Fragmentation and compaction

Note: Tell the class the fit-algorithm table is a near-certain exam question; we will do it slowly.

---

## Base & limit registers

```text
legal  ⇔  base ≤ a < base + limit
```

| Base | Limit | Legal range |
|---|---|---|
| 300040 | 120900 | 300040 … **420939** |

- Loaded by the OS (privileged) at every context switch
- Out of range → **trap** (addressing error)

Note: Ask: "Is 420940 legal?" No: the upper bound is strict. Ask why user programs must not load the base register themselves.

---

## Address binding

| Binding time | Logical = physical? | Can the process move? |
|---|---|---|
| Compile time | Yes | No (recompile) |
| Load time | Yes | No |
| **Execution time** | **No** | **Yes** (MMU) |

Note: Define logical (CPU-generated) and physical (seen by memory). Execution-time binding is what all modern systems use and what makes swapping and compaction possible.

---

## The MMU (relocation register)

```text
logical ─▶ [ < limit ? ] ─yes─▶ (+ relocation) ─▶ physical
                 │no
                 ▼ trap
```

- Relocation 14000, logical 346 → **14346**
- Relocation 5000, limit 1200: 1000 → **6000**; 1200 → **trap**

Note: Stress the order: limit check on the logical address, then add. Ask: "What is the largest legal logical address here?" 1199.

---

## Swapping

- Whole process ↔ backing store
- Time = size ÷ transfer rate, **each way**

100 MB at 50 MB/s → 2000 ms out + 2000 ms in = **4000 ms**

- Modern OSs swap **pages**, not whole processes

Note: Mention that a process doing I/O into its own buffer must not be swapped out. Ask why the time is doubled.

---

## Fixed vs variable partitions

| | Fixed (MFT) | Variable (MVT) |
|---|---|---|
| Partition size | Set in advance | Exactly the request |
| Leftover | Wasted inside | Stays a hole |
| Fragmentation | **Internal** | **External** |

Note: Draw both memory maps. In variable partitions, adjacent holes merge when a process ends.

---

## The four fits

| Fit | Picks |
|---|---|
| **First** | first hole big enough |
| **Next** | first big enough, starting where the last search stopped |
| **Best** | smallest hole big enough |
| **Worst** | largest hole |

First & best beat worst; first is fastest

Note: Ask the class to predict which one leaves the tiniest useless holes (best fit) and which keeps big holes (worst fit).

---

## Worked example: data

Holes: **100, 500, 200, 300, 600** KB
Processes: **212, 417, 112, 426** KB (in order)

Variable partitions: leftover stays a hole

Note: Give students three minutes to do first fit on paper before the next slide. Walk around and check.

---

## First fit vs best fit

| Process | First fit | Best fit |
|---|---|---|
| 212 | 500 → 288 | 300 → 88 |
| 417 | 600 → 183 | 500 → 83 |
| 112 | 288 → 176 | 200 → 88 |
| 426 | **waits** | 600 → 174 |

First fit: free = 959 KB, largest hole 300 → 426 waits

Note: The 959 vs 300 contrast is the definition of external fragmentation. Point at it.

---

## Worst fit & next fit

| Process | Worst fit | Next fit |
|---|---|---|
| 212 | 600 → 388 | 500 → 288 |
| 417 | 500 → 83 | 600 → 183 |
| 112 | 388 → 276 | 183 → 71 |
| 426 | **waits** | **waits** |

Only **best fit** places all four

Note: Explain next fit's pointer: after 417 lands in the 600 hole, the search for 112 starts there. Self-check for best fit: 1167 used + 533 left = 1700 total.

---

## Fixed partitions: internal fragmentation

| Fit | Placement (waste) | Total waste |
|---|---|---|
| First | 500(288), 600(183), 200(88), 426 waits | **559** |
| Best | 300(88), 500(83), 200(88), 600(174) | **433** |
| Worst | 600(388), 500(83), 300(188), 426 waits | **659** |

Note: Same data, but one process per partition. Ask: "Is this waste internal or external?" Internal.

---

## Fragmentation

- **Internal:** unused space **inside** an allocation (fixed partitions, paging)
- **External:** total free enough, **not contiguous** (variable partitions, segmentation)
- **50-percent rule:** N blocks → 0.5N lost → **1/3** unusable

Note: Ask which kind paging has: only internal, in the last page.

---

## Compaction

```text
| OS 100 | P1 200 | h100 | P2 150 | h150 | P3 200 | h100 |
```

- Free 350 KB, largest 150 → P4 = 250 KB fails
- Full compaction: move P2 + P3 = **350 KB** copied
- Move only P2 → hole of **250 KB**, only **150 KB** copied
- Needs execution-time binding

Note: Let students find the cheaper plan themselves. Close by saying the real cure is non-contiguous allocation: paging, next class.

---

## Exam patterns

- Legal address? base ≤ a < base + limit
- Translate with relocation + limit
- Swap time (× 2)
- Fit tables for fixed **and** variable partitions
- Total internal fragmentation
- Why does a process wait? (external fragmentation)

Note: Remind them to state the assumption (fixed or variable) at the top of the answer.

---

## Summary

- MMU: physical = relocation + logical, if logical < limit
- Only execution-time binding allows moving processes
- First / next / best / worst fit
- Internal vs external fragmentation; 50-percent rule
- Compaction is costly → paging

**Exercise:** holes 200, 400, 600, 500, 300, 250; requests 357, 210, 468, 491. Apply best fit and worst fit (variable partitions).

Note: Answer. Best fit: 357→400 (43), 210→250 (40), 468→500 (32), 491→600 (109); all placed. Worst fit: 357→600 (243), 210→500 (290), 468 waits, 491 waits (largest hole is 400). Verified by script.
