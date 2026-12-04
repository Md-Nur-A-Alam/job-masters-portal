# Page Replacement Hit/Miss Math

**Who leaves when memory is full?**

Operating Systems · Virtual Memory

Note: Open with a hostel room with 3 beds and many visiting friends: when a fourth friend arrives, who must leave? The one who came first? The one who has been idle longest? The one who will not be back for the longest time? Those are FIFO, LRU and Optimal. Duration: about 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. Page fault and why we replace
2. How to draw the frame table
3. FIFO, Optimal, LRU (worked)
4. LIFO, clock, LFU/MFU
5. Belady's anomaly and stack algorithms
6. Exam patterns

Note: Tell students that a fault-count question appears in almost every OS written test; neat tables earn the marks.

---

## Page fault service

1. Trap; check the reference is legal
2. Free frame? If not → **replacement algorithm** picks a victim
3. Victim dirty → write it back
4. Read the page in; set valid bit; restart instruction

Lower bound: faults ≥ **distinct pages** (frames start empty)

Note: Recall from paging math: one fault costs milliseconds, so the fault rate dominates EAT. The dirty bit saves the write-back for clean victims.

---

## The reference string

7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1

- 20 references, 6 distinct pages, **3 frames**
- Table: columns = references, rows = frames
- Page stays in its slot; mark **F** or **H**

Note: Draw the empty grid on the board now and keep it for the next three slides. Self-check rule: faults + hits = 20.

---

## FIFO: evict the oldest load

| Victims | 7, 0, 1, 2, 3, 0, 4, 2, 3, 0, 1, 2 |
|---|---|

**15 faults, 5 hits** (hit ratio 25%)

- A hit does **not** change the queue
- Evicted 0 at ref 6 right after it was used at ref 5

Note: Fill the table with the class, one column at a time. Ask before each fault: "Who is the oldest?" Point out FIFO's blindness to use.

---

## Optimal: evict the page used farthest ahead

| Fault | In memory | Victim |
|---|---|---|
| 2 | 7, 0, 1 | 7 (next at ref 18) |
| 3 | 2, 0, 1 | 1 |
| 4 | 2, 0, 3 | 0 |
| 0 | 2, 4, 3 | 4 (never again) |
| 1 | 2, 0, 3 | 3 (never again) |
| 7 | 2, 0, 1 | 2 (never again) |

**9 faults**: the minimum possible

Note: Ask: "Why can't the OS implement this?" It needs the future. It is the yardstick for the others.

---

## LRU: evict the least recently used

- Look **backwards** for the oldest last use
- Victims: 7, 1, 2, 3, 0, 4, 0, 3, 2

**12 faults, 8 hits** (hit ratio 40%)

Implementation: counters or a stack; in practice approximated with reference bits

Note: Contrast with OPT: same idea, mirror direction in time. Ask: "Why would the past predict the future?" Locality.

---

## LIFO and second chance (clock)

- **LIFO:** evict the most recent load → **12** faults here (7 and 0 never leave)
- **Clock:** bit = 1 on load and hit; hand clears 1s, evicts first 0
- Clock on our string: **14** faults
- All bits 1 → clock = FIFO

Note: Insist that students write the clock convention at the top of their answer; books differ.

---

## LFU and MFU (brief)

String 1 2 1 3 2 1 4 2 5 1, 3 frames

| Algorithm | Faults |
|---|---|
| LFU (evict smallest count) | 5 |
| MFU (evict largest count) | 6 |
| FIFO / LRU / OPT | 6 / 6 / 5 |

Note: Convention: counts reset when a page leaves; ties go to the oldest load. These are rarely used in practice.

---

## Comparison (main string)

| Algorithm | 3 frames | 4 frames |
|---|---|---|
| FIFO | 15 | 10 |
| LRU | 12 | 8 |
| Optimal | 9 | 8 |
| LIFO | 12 | 9 |
| Clock | 14 | 9 |

Note: Ask the class to verify the lower bound: 6 distinct pages, so no algorithm can go below 6.

---

## Belady's anomaly: the data

String: **1 2 3 4 1 2 5 1 2 3 4 5**, FIFO

| Frames | Faults |
|---|---|
| 3 | **9** |
| 4 | **10** |

More memory → more faults!

Note: Have half the class do 3 frames and the other half 4 frames, then compare. The surprise works better if they discover it.

---

## Why it happens

- 3 frames, after 5 arrives: {5, 1, 2} → 1 and 2 **hit**
- 4 frames, after 5 arrives: {5, 2, 3, 4} → 1 evicted → chain of faults
- {5, 1, 2} ⊄ {5, 2, 3, 4}: FIFO breaks **inclusion**

| Frames | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| FIFO | 12 | 12 | 9 | 10 | 5 |
| LRU | 12 | 12 | 10 | 8 | 5 |
| OPT | 12 | 9 | 7 | 6 | 5 |

Note: Define stack algorithm: memory with n frames ⊆ memory with n+1 frames. LRU and OPT have it, so they never show the anomaly.

---

## Exam patterns

- Faults for FIFO / LRU / OPT with k frames
- Hit ratio, fault rate
- Demonstrate Belady's anomaly
- Which algorithms suffer from it? (FIFO, clock; not LRU/OPT)
- Clock with reference bits
- Use the fault count in an EAT formula

Note: Self-checks: faults + hits = length; faults ≥ distinct pages; OPT is lowest; no duplicate page in a column.

---

## Summary

- FIFO: oldest load · LRU: oldest use · OPT: farthest next use
- Main string, 3 frames: **15 / 12 / 9**
- Belady: FIFO 9 → 10 when frames go 3 → 4
- Stack algorithms (LRU, OPT) never show it

**Exercise:** string 1 2 3 4 2 1 5 6 2 1 2 3 7 6 3 2 1 2 3 6, 4 frames. Faults for FIFO, LRU, OPT?

Note: Answer: FIFO 14, LRU 10, OPT 8 (with 3 frames: 16, 15, 11). Verified by the simulator script.
