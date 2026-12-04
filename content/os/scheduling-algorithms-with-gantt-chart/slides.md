# Scheduling Algorithms with Gantt Chart

**One process set, six algorithms, every number checked**

Operating Systems · CPU Scheduling

Note: Open with a question: "Five students queue at one photocopier. Who should go first: the one who came first, the one with one page, or the teacher?" Each answer is a scheduling algorithm. Duration: about 40 minutes plus a 10-minute exercise.

---

## Today's plan

1. Vocabulary: AT, BT, CT, TAT, WT, RT
2. FCFS and the convoy effect
3. SJF and SRTF
4. Priority, starvation and aging
5. Round Robin and the quantum
6. MLQ / MLFQ, comparison, exam patterns

Note: Promise the outcome: by the end every student can draw a Gantt chart and compute averages without error. This is the most-asked numerical in OS.

---

## Three formulas

$$\text{TAT} = \text{CT} - \text{AT}$$
$$\text{WT} = \text{TAT} - \text{BT}$$
$$\text{RT} = \text{first start} - \text{AT}$$

- Non-preemptive: **WT = RT**
- Self-check: avg TAT − avg WT = avg BT

Note: Write these in a box on the corner of the board and leave them there for the whole class. Ask: "Can WT ever be negative?" (No: if it is, you started a process before it arrived.)

---

## The process set

| P | AT | BT | Pri |
|---|---|---|---|
| P1 | 0 | 8 | 3 |
| P2 | 1 | 4 | 1 |
| P3 | 2 | 9 | 4 |
| P4 | 3 | 5 | 2 |
| P5 | 4 | 2 | 5 |

Total burst = **28**; smaller number = higher priority; RR q = 3

Note: Tell students every chart today must end at 28 because there is no idle time. Tie rule: earlier arrival, then lower index.

---

## FCFS

```text
| P1 | P2 | P3 | P4 | P5 |
0    8   12   21   26   28
```

WT = 0, 7, 10, 18, 22 → **avg 11.4** · avg TAT **17.0**

Convoy: 24, 3, 3 → avg WT **17**; reorder 3, 3, 24 → **3**

Note: Draw the slow-truck picture. Ask the class to compute the reordered case themselves before revealing 3.

---

## SJF (non-preemptive)

```text
| P1 | P5 | P2 | P4 | P3 |
0    8   10   14   19   28
```

WT = 0, 9, 17, 11, 4 → **avg 8.2** · avg TAT **13.8**

- P1 runs first: it is **alone** at t = 0
- Optimal avg WT when all arrive together

Note: Common error: students start P5 at 0 because it is shortest. Stress "shortest among those that have arrived".

---

## SRTF (preemptive SJF)

```text
| P1 | P2 | P5 | P4 | P1 | P3 |
0    1    5    7   12   19   28
```

WT = 11, 0, 17, 4, 1 → **avg 6.6** · TAT **12.2** · RT **4.4**

Compare newcomer with **remaining** time

Note: Walk the timeline 0, 1, 2, 3, 4 on the board with remaining times. At t = 4, P2 has 1 left and P5 has 2: P2 keeps the CPU. Ask why SRTF is called optimal.

---

## Priority scheduling

**Non-preemptive:** `P1 P2 P4 P3 P5 · 0 8 12 17 26 28` → avg WT **10.6**

**Preemptive:** `P1 P2 P4 P1 P3 P5 · 0 1 5 10 17 26 28` → avg WT **9.6**, RT **7.8**

P5 waits **22** of 28 units → starvation risk

Note: Ask: "What happens to P5 if high-priority jobs keep arriving?" Lead to starvation, then aging.

---

## Starvation and aging

- **Starvation:** low-priority process may wait forever
- **Aging:** raise priority as waiting time grows
- e.g. priority 127 → 0, one step every 15 min → ≤ 32 h
- SJF/SRTF also starve long jobs

Note: Tell the MIT IBM 7094 story (a job from 1967 found waiting in 1973) as a memorable hook. Mention HRRN as a built-in aging rule.

---

## Round Robin, q = 3

```text
| P1 | P2 | P3 | P4 | P1 | P5 | P2 | P3 | P4 | P1 | P3 |
0    3    6    9   12   15   17   18   21   23   25   28
```

WT = 17, 13, 17, 15, 11 → **avg 14.6** · TAT **20.2** · RT **4.6**

Rule: new arrival enters queue **before** the preempted process

Note: Draw the ready queue as a strip of boxes and update it after every slice. At t = 3, P4 arrives as P1 is preempted: P4 goes in first. Say that the opposite convention is also accepted if stated.

---

## Effect of the quantum

| q | Avg WT | Avg RT | Switches |
|---|---|---|---|
| 2 | 13.0 | 2.8 | 13 |
| 3 | 14.6 | 4.6 | 10 |
| 4 | 13.0 | 6.0 | 8 |
| ≥ 9 | 11.4 | 11.4 | 4 (= FCFS) |

80% of bursts < q · efficiency ≈ q/(q+s)

Note: Point out that WT is not monotonic in q. Ask: "What does RR become when q is infinite?" Answer: FCFS.

---

## Results side by side

| Algorithm | Avg WT | Avg TAT | Avg RT |
|---|---|---|---|
| FCFS | 11.4 | 17.0 | 11.4 |
| SJF | 8.2 | 13.8 | 8.2 |
| **SRTF** | **6.6** | **12.2** | 4.4 |
| Priority NP | 10.6 | 16.2 | 10.6 |
| Priority P | 9.6 | 15.2 | 7.8 |
| RR q=3 | 14.6 | 20.2 | 4.6 |

Note: Check together: every row has TAT − WT = 5.6 = 28/5. RR loses on WT but wins on response time.

---

## Multilevel queues

- **MLQ:** fixed classes (system, interactive, batch), each with its own algorithm; no movement
- **MLFQ:** Q0 RR 8 → Q1 RR 16 → Q2 FCFS
- Uses full quantum → **demote**; waits too long → **promote** (aging)
- Favours I/O-bound and interactive processes

Note: Five parameters define MLFQ: number of queues, algorithm per queue, upgrade rule, demote rule, entry queue. Ask which process type sinks to the bottom (CPU-bound).

---

## Predicting bursts

$$\tau_{n+1} = \alpha t_n + (1-\alpha)\tau_n$$

α = ½, τ₀ = 10, bursts 6, 4, 6, 4, 13, 13, 13

→ predictions **10, 8, 6, 6, 5, 9, 11, 12**

Note: This answers "how does SJF know the burst?" Compute τ₁ = 8 aloud, let students do τ₂.

---

## Comparison

| | Preempt | Starvation | Weakness |
|---|---|---|---|
| FCFS | No | No | Convoy |
| SJF | No | Yes | Burst unknown |
| SRTF | Yes | Yes | Overhead |
| Priority | Either | Yes | Needs aging |
| RR | Yes | No | q tuning |

Note: Quick oral quiz: point at a row and ask for one advantage.

---

## Exam patterns

- Gantt chart + average WT/TAT (with **idle** gaps)
- Minimum average WT? → SJF / SRTF
- Response time vs waiting time
- Context switches = boundaries in the chart
- Effect of q; RR → FCFS
- Convoy, starvation, aging definitions

Note: Idle example: P1(0,3), P2(5,4), P3(6,2) FCFS → idle 3–5, avg WT 1, utilisation 9/11. Remind: never start a process before it arrives.

---

## Summary

- TAT = CT − AT, WT = TAT − BT, RT = start − AT
- SRTF best avg WT (6.6), RR best response style
- FCFS convoy; SJF/priority starvation → aging
- RR: large q → FCFS, small q → overhead
- MLFQ = flexible, general-purpose

**Exercise:** P1(0,7), P2(2,4), P3(4,1), P4(5,4): average WT under SJF and SRTF?

Note: Answer: SJF `P1 0–7, P3 7–8, P2 8–12, P4 12–16`, WT 0, 6, 3, 7 → avg 4. SRTF `P1 0–2, P2 2–4, P3 4–5, P2 5–7, P4 7–11, P1 11–16`, WT 9, 1, 0, 2 → avg 3.
