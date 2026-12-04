# Disk Scheduling

**Move the arm less, serve more requests**

Operating Systems · Storage Management

Note: Open with a question: "A disk turns 120 times a second, yet a random read takes about 8 ms. Where does the time go?" Let them guess, then reveal: mostly moving the arm. Plan: 40 minutes plus a 10-minute exercise.

---

## Today's plan

1. Disk structure and access time
2. The request queue and the goal
3. Six algorithms on one queue
4. Conventions, shortcuts, comparison
5. RAID levels and capacity
6. Exam patterns and exercise

Note: Promise one guaranteed exam question: total head movement for all six algorithms. We will solve it together on one queue.

---

## Disk anatomy

```text
 platter → 2 surfaces → many tracks → many sectors
 cylinder = same track on all surfaces
 all heads move together on one arm
```

$$\text{Capacity} = \text{surfaces} \times \text{tracks} \times \text{sectors} \times \text{bytes}$$

8 × 1024 × 256 × 512 B = **1 GiB** → **21-bit** sector address

Note: Draw a platter from the top and from the side. Ask: "Why don't we need a seek to move between surfaces?" Because all heads sit on the same cylinder.

---

## Access time

$$T = T_{seek} + T_{rot} + T_{transfer}$$

| 7,200 RPM, seek 4 ms, 500 sectors/track | |
|---|---|
| One rotation | 8.333 ms |
| Avg latency (½ rotation) | **4.167 ms** |
| Transfer, 1 sector | 0.0167 ms |
| **Total** | **≈ 8.18 ms** |

Note: Point out that transfer is tiny. Seek is what the OS can reduce by reordering. That motivates the rest of the class. About 4 minutes.

---

## The problem

Queue: **98, 183, 37, 122, 14, 124, 65, 67**

Head at **53**, cylinders **0–199**, moving **up**

- Choose the *next* request each time
- Measure: **total head movement** (cylinders)
- Watch: fairness, starvation

Note: Write this queue on the side board and keep it there all class. Ask students to predict which algorithm will win before we compute.

---

## FCFS: 640 cylinders

53 → 98 → 183 → 37 → 122 → 14 → 124 → 65 → 67

45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = **640**

- Fair, no starvation
- Wild swings across the disk

Note: Draw the zig-zag chart. Ask: "Which moves were wasteful?" 183 → 37 and 14 → 124 stand out.

---

## SSTF: 236 cylinders

53 → 65 → 67 → 37 → 14 → 98 → 122 → 124 → 183

12 + 2 + 30 + 23 + 84 + 24 + 2 + 59 = **236**

- Greedy: nearest request next (like SJF)
- **Can starve** far requests
- Not optimal: 53→37→14→65→…→183 = 208

Note: At 67 the choice is 37 (30 away) vs 98 (31 away): close call, so do it carefully. Then show the 208 path to prove greedy is not optimal.

---

## SCAN (elevator): 331

53 → 65 → 67 → 98 → 122 → 124 → 183 → **199** → 37 → 14

(199 − 53) + (199 − 14) = 146 + 185 = **331**

- Goes to the **disk end**, then reverses
- No starvation

Note: Lift analogy: it goes to the top floor even if nobody pressed it. Ask: "What is wasteful here?" The 183 → 199 trip.

---

## C-SCAN: 382 (or 183)

53 → … → 183 → 199 → *return to 0* → 14 → 37

146 + **199** + 37 = **382** (return counted)
146 + 37 = **183** (return not counted)

- Serves **one direction only**
- More **uniform** waiting time

Note: Spend a minute on the convention. Tell students: always write which one you used. Both numbers appear in exam keys.

---

## LOOK and C-LOOK

| | Order | Total |
|---|---|---|
| LOOK | 53→…→183→37→14 | **299** |
| C-LOOK | 53→…→183→*14*→37 | **322** (153 w/o jump) |

Reverse at the **last request**, not the disk edge

Note: LOOK = SCAN without the trip to 199. C-LOOK jumps to the lowest pending request (14), not to 0.

---

## Shortcuts (H=53, L=14, U=183, B=37, M=199)

| Algorithm | Formula | Value |
|---|---|---|
| SCAN ↑ | (M−H)+(M−L) | 331 |
| LOOK ↑ | (U−H)+(U−L) | 299 |
| C-SCAN ↑ | (M−H)+M+B | 382 |
| C-LOOK ↑ | (U−H)+(U−L)+(B−L) | 322 |
| SCAN ↓ | H+U | 236 |

Note: These are for checking, not replacing, the step-by-step answer. Marks go to the order and the distances.

---

## Direction matters

| Algorithm | Up | Down |
|---|---|---|
| SCAN | 331 | **236** |
| LOOK | 299 | **208** |
| C-SCAN | 382 / 183 | 386 / 187 |
| C-LOOK | 322 / 153 | 326 / 157 |

Note: Silberschatz's SCAN goes toward 0 and gets 236. If the question says "previous request was at 40", the head is moving up.

---

## Comparison

| | Starve? | Variance | Use |
|---|---|---|---|
| FCFS | No | High | SSD, light load |
| SSTF | **Yes** | High | Moderate load |
| SCAN/LOOK | No | Medium | Heavy load |
| C-SCAN/C-LOOK | No | **Low** | Heavy load, fairness |

Linux: mq-deadline, BFQ, none (for NVMe)

Note: Ask: "Why does an SSD not care about this whole lecture?" No arm, no rotation.

---

## RAID levels

| Level | Idea | Usable | Survives |
|---|---|---|---|
| 0 | Striping | nC | 0 |
| 1 | Mirroring | nC/2 | 1 per pair |
| 5 | Distributed parity | (n−1)C | 1 |
| 6 | Two parities | (n−2)C | 2 |
| 10 | Stripe of mirrors | nC/2 | 1 per pair |

Note: Draw RAID 5 with rotating parity. Explain XOR recovery: lost block = XOR of all the others. RAID is not a backup.

---

## RAID numerical

Six 2 TB disks:

| RAID 0 | RAID 1 | RAID 5 | RAID 6 | RAID 10 |
|---|---|---|---|---|
| 12 TB | 6 TB | 10 TB | 8 TB | 6 TB |

RAID 5 small write = **4 I/Os** (read data, read parity, write both)

Note: Ask the class to compute RAID 5 and 6 with eight 2 TB disks: 14 TB and 12 TB.

---

## Exam patterns

- Total head movement for each algorithm (state direction + convention)
- Draw the head-movement chart
- Seek time = cylinders × time per cylinder (640 × 0.1 ms = 64 ms)
- Access time from RPM and seek
- RAID capacity / fault tolerance
- Which algorithm starves? Which suits SSDs?

Note: Remind them: start from the head, add differences, and check with the shortcut formulas.

---

## Summary

- Access = seek + ½ rotation + transfer
- FCFS 640 · SSTF 236 · SCAN 331 · C-SCAN 382 · LOOK 299 · C-LOOK 322
- SSTF starves; C-SCAN/C-LOOK most uniform
- RAID 5 = (n−1)C, RAID 6 = (n−2)C

**Exercise:** queue 82, 170, 43, 140, 24, 16, 190; head 50; 0–199; moving up. Find all six totals.

Note: Answers (verified by simulator): FCFS 642; SSTF 208 (50→43→24→16→82→140→170→190); SCAN 332; C-SCAN 391 with return, 192 without; LOOK 314; C-LOOK 341 with jump, 167 without.
