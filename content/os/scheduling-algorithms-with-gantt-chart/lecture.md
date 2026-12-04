# Scheduling Algorithms with Gantt Chart

> **In one line:** A CPU scheduling algorithm decides which ready process gets the CPU next; drawing its **Gantt chart** and reading off completion times gives the turnaround, waiting and response time of every process, and the averages tell you which algorithm is better for that workload.
>
> **বাংলায়:** Ready queue-তে অনেক process অপেক্ষা করছে, CPU একটাই। কাকে কখন CPU দেওয়া হবে সেটা ঠিক করে scheduling algorithm। Gantt chart এঁকে প্রতিটা process কখন শেষ হলো দেখে আমরা waiting time আর turnaround time বের করি, আর গড় মান দেখে বুঝি কোন algorithm ভালো।

**Learning objectives.** After this lecture you can:

1. Define arrival, burst, completion, turnaround, waiting and response time, and state the formulas linking them.
2. Simulate **FCFS, SJF, SRTF, non-preemptive priority, preemptive priority and Round Robin** by hand and draw a correct Gantt chart, including idle gaps.
3. Compute the average waiting time (WT), turnaround time (TAT) and response time (RT) and verify them with a self-check.
4. Explain the **convoy effect**, **starvation** and **aging**, and the effect of the time quantum on Round Robin.
5. Describe multilevel queue and multilevel feedback queue scheduling, and predict CPU bursts by exponential averaging.
6. Compare all algorithms and pick the right one for a given goal (throughput, response, fairness).

**Where it sits.** This topic follows *process states and the PCB* (a process enters the **ready** state, the **short-term scheduler** picks one, the **dispatcher** gives it the CPU) and *scheduling criteria*. It leads into real-time scheduling, thread scheduling and multiprocessor scheduling. Starvation and aging reappear in *deadlock* and *synchronisation*.

## 1. Vocabulary and formulas

| Term | Symbol | Meaning |
|---|---|---|
| Arrival time | AT | When the process enters the ready queue |
| Burst time | BT | CPU time it needs (the next CPU burst) |
| Completion time | CT | When it finishes its burst |
| Turnaround time | TAT | Total time in the system: from arrival to completion |
| Waiting time | WT | Total time spent **in the ready queue**, not running |
| Response time | RT | From arrival until it **first** gets the CPU |

The three formulas you must write in every answer:

$$\text{TAT} = \text{CT} - \text{AT} \qquad \text{WT} = \text{TAT} - \text{BT} \qquad \text{RT} = \text{(first start)} - \text{AT}$$

Averages are simple means over the $n$ processes: $\overline{WT} = \frac{1}{n}\sum WT_i$. **Throughput** = number of processes completed per unit time; **CPU utilisation** = busy time ÷ total time.

**Preemptive vs non-preemptive.** In *non-preemptive* (cooperative) scheduling a process keeps the CPU until it finishes its burst or blocks for I/O. In *preemptive* scheduling the OS can take the CPU away, for example when a timer interrupt fires (Round Robin) or a "better" process arrives (SRTF, preemptive priority). Silberschatz lists four decision points: a process switches running → waiting, running → ready, waiting → ready, or terminates. If scheduling happens only at the first and last, the scheme is non-preemptive.

**Dispatcher.** The module that actually hands the CPU over: it switches context, switches to user mode and jumps to the right instruction. The time it takes is the **dispatch latency**. Exam problems ignore it unless they give a context-switch cost.

> **Key idea:** For non-preemptive algorithms WT = RT, because a process waits only once before it runs to completion. For preemptive ones RT ≤ WT.
>
> **বাংলায়:** TAT = CT − AT, WT = TAT − BT। Non-preemptive algorithm-এ একবারই অপেক্ষা করে, তাই সেখানে waiting time আর response time সমান।

## 2. Scheduling criteria

| Maximise | Minimise |
|---|---|
| CPU utilisation | Turnaround time |
| Throughput | Waiting time |
| | Response time |

No single algorithm wins on every criterion. Batch systems care about throughput and turnaround; interactive systems care about response time; real-time systems care about deadlines. Scheduling algorithms only change **waiting time**: the burst itself is fixed, so every gain in TAT comes from cutting WT.

## 3. The common process set (used for every algorithm)

Five processes, lower priority number = higher priority. Time quantum for Round Robin = 3.

| Process | AT | BT | Priority |
|---|---|---|---|
| P1 | 0 | 8 | 3 |
| P2 | 1 | 4 | 1 |
| P3 | 2 | 9 | 4 |
| P4 | 3 | 5 | 2 |
| P5 | 4 | 2 | 5 |

Total burst = 8 + 4 + 9 + 5 + 2 = **28**, and there are no idle gaps, so every schedule ends at time 28. That is your first self-check: the last number on the Gantt chart must be 28.

Tie rule used throughout: if two processes tie on the scheduling key, pick the one that **arrived first**; if they also tie on arrival, pick the **lower index**.

## 4. FCFS (First-Come, First-Served)

The ready queue is a FIFO queue. The process that arrives first runs first, to completion. Non-preemptive.

```text
| P1 | P2 | P3 | P4 | P5 |
0    8   12   21   26   28
```

| P | AT | BT | CT | TAT | WT | RT |
|---|---|---|---|---|---|---|
| P1 | 0 | 8 | 8 | 8 | 0 | 0 |
| P2 | 1 | 4 | 12 | 11 | 7 | 7 |
| P3 | 2 | 9 | 21 | 19 | 10 | 10 |
| P4 | 3 | 5 | 26 | 23 | 18 | 18 |
| P5 | 4 | 2 | 28 | 24 | 22 | 22 |
| **Avg** | | | | **17.0** | **11.4** | **11.4** |

Sum of WT = 57, so $\overline{WT} = 57/5 = 11.4$. Sum of TAT = 85, so $\overline{TAT} = 17$.

**Convoy effect.** Silberschatz's classic case: P1 = 24, P2 = 3, P3 = 3, all arriving at 0.

```text
Order P1,P2,P3:  | P1 | P2 | P3 |        Order P2,P3,P1:  | P2 | P3 | P1 |
                 0   24   27   30                         0    3    6   30
avg WT = (0+24+27)/3 = 17                avg WT = (0+3+6)/3 = 3
```

Short processes stuck behind one long CPU-bound process wait a long time, like cars behind a slow truck. In a real system the I/O-bound processes sit idle in the ready queue while their devices also sit idle, so both CPU and device utilisation drop.

**Pros:** simplest, no starvation, fair by arrival. **Cons:** high average WT, convoy effect, bad for time-sharing.

> **বাংলায়:** FCFS-এ যে আগে আসে সে আগে পায়। একটা লম্বা process সামনে থাকলে ছোট process-গুলো পেছনে আটকে থাকে, এটাই convoy effect।

## 5. SJF (Shortest Job First, non-preemptive)

When the CPU becomes free, pick the ready process with the **smallest burst**. Once started, it runs to completion.

For the common set: at t = 0 only P1 is ready, so P1 runs 0–8 even though shorter jobs arrive soon after. At t = 8 the ready bursts are P2 = 4, P3 = 9, P4 = 5, P5 = 2, so the order is P5, P2, P4, P3.

```text
| P1 | P5 | P2 | P4 | P3 |
0    8   10   14   19   28
```

| P | AT | BT | CT | TAT | WT | RT |
|---|---|---|---|---|---|---|
| P1 | 0 | 8 | 8 | 8 | 0 | 0 |
| P2 | 1 | 4 | 14 | 13 | 9 | 9 |
| P3 | 2 | 9 | 28 | 26 | 17 | 17 |
| P4 | 3 | 5 | 19 | 16 | 11 | 11 |
| P5 | 4 | 2 | 10 | 6 | 4 | 4 |
| **Avg** | | | | **13.8** | **8.2** | **8.2** |

**Optimality.** SJF gives the **minimum average waiting time** for a given set of processes that are all available at the same time. Proof sketch: moving a short job ahead of a long one decreases the short job's wait by more than it increases the long job's wait (an exchange argument).

**The catch.** The OS does not know the next burst length. It **predicts** it by exponential averaging (Section 10). Long jobs can **starve** if short jobs keep arriving.

## 6. SRTF (Shortest Remaining Time First, preemptive SJF)

Whenever a new process arrives, compare its burst with the **remaining** time of the running process; if it is shorter, preempt.

Trace for the common set:

| Time | Event | Ready (remaining) | Runs |
|---|---|---|---|
| 0 | P1 arrives | P1(8) | P1 |
| 1 | P2 arrives | P1(7), P2(4) | **P2** (4 < 7, preempt P1) |
| 2 | P3 arrives | P1(7), P2(3), P3(9) | P2 |
| 3 | P4 arrives | P1(7), P2(2), P3(9), P4(5) | P2 |
| 4 | P5 arrives | P1(7), P2(1), P3(9), P4(5), P5(2) | P2 |
| 5 | P2 done | P1(7), P3(9), P4(5), P5(2) | P5 |
| 7 | P5 done | P1(7), P3(9), P4(5) | P4 |
| 12 | P4 done | P1(7), P3(9) | P1 |
| 19 | P1 done | P3(9) | P3 |

```text
| P1 | P2 | P5 | P4 | P1 | P3 |
0    1    5    7   12   19   28
```

| P | AT | BT | CT | TAT | WT | RT |
|---|---|---|---|---|---|---|
| P1 | 0 | 8 | 19 | 19 | 11 | 0 |
| P2 | 1 | 4 | 5 | 4 | 0 | 0 |
| P3 | 2 | 9 | 28 | 26 | 17 | 17 |
| P4 | 3 | 5 | 12 | 9 | 4 | 4 |
| P5 | 4 | 2 | 7 | 3 | 1 | 1 |
| **Avg** | | | | **12.2** | **6.6** | **4.4** |

SRTF is **optimal for average waiting time** among all algorithms when arrivals vary, at the cost of more context switches (5 here vs 4 for SJF) and possible starvation of long jobs (P3 waited 17).

**Silberschatz's SRTF example** (P1 0/8, P2 1/4, P3 2/9, P4 3/5): Gantt `P1 0–1, P2 1–5, P4 5–10, P1 10–17, P3 17–26`, average WT = 26/4 = **6.5**; the same set under non-preemptive SJF gives **7.75**.

> **বাংলায়:** SRTF হলো SJF-এর preemptive রূপ: নতুন process আসলেই দেখি তার burst চলমান process-এর বাকি সময়ের চেয়ে ছোট কিনা; ছোট হলে CPU কেড়ে নেওয়া হয়।

## 7. Priority scheduling

Each process has a priority number; the CPU goes to the **highest-priority** ready process. Always state the convention: here (as in Silberschatz) **a smaller number means higher priority**. SJF is a special case of priority scheduling where priority = predicted next burst.

### 7.1 Non-preemptive priority

P1 runs 0–8 (alone at t = 0). At t = 8 the ready priorities are P2 = 1, P4 = 2, P3 = 4, P5 = 5.

```text
| P1 | P2 | P4 | P3 | P5 |
0    8   12   17   26   28
```

| P | CT | TAT | WT | RT |
|---|---|---|---|---|
| P1 | 8 | 8 | 0 | 0 |
| P2 | 12 | 11 | 7 | 7 |
| P3 | 26 | 24 | 15 | 15 |
| P4 | 17 | 14 | 9 | 9 |
| P5 | 28 | 24 | 22 | 22 |
| **Avg** | | **16.2** | **10.6** | **10.6** |

### 7.2 Preemptive priority

A newly arrived process with higher priority preempts the running one. At t = 1, P2 (1) beats P1 (3) and runs 1–5 (P4's priority 2 cannot beat 1). At t = 5 the best is P4 (2), then P1 (3), P3 (4), P5 (5).

```text
| P1 | P2 | P4 | P1 | P3 | P5 |
0    1    5   10   17   26   28
```

| P | CT | TAT | WT | RT |
|---|---|---|---|---|
| P1 | 17 | 17 | 9 | 0 |
| P2 | 5 | 4 | 0 | 0 |
| P3 | 26 | 24 | 15 | 15 |
| P4 | 10 | 7 | 2 | 2 |
| P5 | 28 | 24 | 22 | 22 |
| **Avg** | | **15.2** | **9.6** | **7.8** |

### 7.3 Starvation and aging

**Starvation (indefinite blocking):** a low-priority process may never run while higher-priority ones keep arriving. P5 above waited 22 of the 28 time units; with a steady stream of new arrivals it might wait forever. (A well-known rumour says that when the IBM 7094 at MIT was shut down in 1973, a low-priority job submitted in 1967 had still not run.)

**Aging** is the cure: gradually raise the priority of a process the longer it waits. For example, if priorities range from 127 (low) to 0 (high), decrement a waiting process's number by 1 every 15 minutes; even a priority-127 process reaches 0 within about 32 hours.

Silberschatz's priority example (all at t = 0; P1 10/3, P2 1/1, P3 2/4, P4 1/5, P5 5/2): order P2, P5, P1, P3, P4, Gantt `0 1 6 16 18 19`, average WT = 41/5 = **8.2**.

> **বাংলায়:** Priority scheduling-এ নিম্ন priority-র process অনন্তকাল অপেক্ষা করতে পারে (starvation)। Aging মানে অপেক্ষার সাথে সাথে তার priority ধীরে ধীরে বাড়ানো, যাতে একসময় সে CPU পায়।

## 8. Round Robin (RR)

RR is FCFS **plus preemption by a timer**. Each process gets at most one **time quantum** $q$; if it is not finished it goes to the **tail** of the ready queue. Designed for time-sharing.

**Queue convention (state it in the exam):** if a new process arrives at the same instant the running process's quantum expires, the **new arrival is put in the queue first**, then the preempted process. (Some textbooks use the opposite rule; either is accepted if stated, but the Gantt chart changes.)

### 8.1 Common set with q = 3

| Time | Runs | Queue after this slice (front → back) |
|---|---|---|
| 0–3 | P1 (8 → 5) | P2, P3, P4, P1 |
| 3–6 | P2 (4 → 1) | P3, P4, P1, P5, P2 |
| 6–9 | P3 (9 → 6) | P4, P1, P5, P2, P3 |
| 9–12 | P4 (5 → 2) | P1, P5, P2, P3, P4 |
| 12–15 | P1 (5 → 2) | P5, P2, P3, P4, P1 |
| 15–17 | P5 (2 → 0) done | P2, P3, P4, P1 |
| 17–18 | P2 (1 → 0) done | P3, P4, P1 |
| 18–21 | P3 (6 → 3) | P4, P1, P3 |
| 21–23 | P4 (2 → 0) done | P1, P3 |
| 23–25 | P1 (2 → 0) done | P3 |
| 25–28 | P3 (3 → 0) done | – |

At t = 3, P4 arrives exactly as P1's quantum ends, so P4 enters the queue ahead of P1 (our convention).

```text
| P1 | P2 | P3 | P4 | P1 | P5 | P2 | P3 | P4 | P1 | P3 |
0    3    6    9   12   15   17   18   21   23   25   28
```

| P | AT | BT | CT | TAT | WT | RT |
|---|---|---|---|---|---|---|
| P1 | 0 | 8 | 25 | 25 | 17 | 0 |
| P2 | 1 | 4 | 18 | 17 | 13 | 2 |
| P3 | 2 | 9 | 28 | 26 | 17 | 4 |
| P4 | 3 | 5 | 23 | 20 | 15 | 6 |
| P5 | 4 | 2 | 17 | 13 | 11 | 11 |
| **Avg** | | | | **20.2** | **14.6** | **4.6** |

RR has the **worst** average WT here (14.6) but a much better average **response** time (4.6) than FCFS (11.4): that is exactly the trade-off it is designed for.

### 8.2 Effect of the quantum

| q | Avg WT | Avg TAT | Avg RT | Context switches |
|---|---|---|---|---|
| 2 | 13.0 | 18.6 | 2.8 | 13 |
| 3 | 14.6 | 20.2 | 4.6 | 10 |
| 4 | 13.0 | 18.6 | 6.0 | 8 |
| ≥ 9 (largest burst) | 11.4 | 17.0 | 11.4 | 4 |

- **q very large** (≥ the longest burst): RR becomes **FCFS** (the last row equals Section 4 exactly).
- **q very small**: "processor sharing"; each of $n$ processes seems to run at $1/n$ speed, but context-switch overhead dominates.
- Average WT/TAT does **not** necessarily fall as q grows (here q = 3 is worse than both 2 and 4).
- Rule of thumb (Silberschatz): about **80% of CPU bursts should be shorter than q**; typical q is 10–100 ms, while a context switch costs under 10 µs.
- With $n$ processes in the queue and quantum $q$, no process waits more than $(n-1)q$ before its next turn.
- With context-switch cost $s$ after every quantum, CPU efficiency ≈ $\dfrac{q}{q+s}$ (q = 4, s = 1 → 80%).

**Silberschatz's RR example** (P1 24, P2 3, P3 3, q = 4): `P1 0–4, P2 4–7, P3 7–10, P1 10–30`; WT = 6, 4, 7; average WT = 17/3 ≈ **5.67**.

> **বাংলায়:** Round Robin-এ প্রত্যেকে একটা নির্দিষ্ট time quantum পায়, শেষ না হলে লাইনের পেছনে চলে যায়। Quantum খুব বড় হলে এটা FCFS হয়ে যায়, খুব ছোট হলে context switch-এই সময় নষ্ট হয়।

## 9. Summary of the common set

| Algorithm | Gantt chart (boundaries) | Avg WT | Avg TAT | Avg RT |
|---|---|---|---|---|
| FCFS | P1 P2 P3 P4 P5 · 0 8 12 21 26 28 | 11.4 | 17.0 | 11.4 |
| SJF | P1 P5 P2 P4 P3 · 0 8 10 14 19 28 | 8.2 | 13.8 | 8.2 |
| **SRTF** | P1 P2 P5 P4 P1 P3 · 0 1 5 7 12 19 28 | **6.6** | **12.2** | 4.4 |
| Priority (NP) | P1 P2 P4 P3 P5 · 0 8 12 17 26 28 | 10.6 | 16.2 | 10.6 |
| Priority (P) | P1 P2 P4 P1 P3 P5 · 0 1 5 10 17 26 28 | 9.6 | 15.2 | 7.8 |
| RR q = 3 | 11 slices, ends at 28 | 14.6 | 20.2 | 4.6 |

**Self-check for every row:** $\overline{TAT} - \overline{WT} = \overline{BT} = 28/5 = 5.6$. (17.0 − 11.4 = 5.6 ✓, 12.2 − 6.6 = 5.6 ✓, 20.2 − 14.6 = 5.6 ✓.) If this difference is wrong, you made an arithmetic slip.

## 10. Predicting the next CPU burst (for SJF)

$$\tau_{n+1} = \alpha\, t_n + (1-\alpha)\,\tau_n, \qquad 0 \le \alpha \le 1$$

$t_n$ = actual length of the $n$-th burst, $\tau_n$ = its prediction. $\alpha = 0$ ignores recent history; $\alpha = 1$ uses only the last burst; $\alpha = \tfrac12$ is common.

Example (α = ½, τ₀ = 10, actual bursts 6, 4, 6, 4, 13, 13, 13): predictions **10, 8, 6, 6, 5, 9, 11, 12**. For instance τ₁ = ½·6 + ½·10 = 8; τ₅ = ½·13 + ½·5 = 9.

## 11. Multilevel queue and multilevel feedback queue

**Multilevel queue.** The ready queue is split into permanent classes, each with its own algorithm, e.g.

```text
highest  ┌──────────────────────────┐
priority │ system processes   (RR)  │
         │ interactive        (RR)  │
         │ interactive editing (RR) │
         │ batch              (FCFS)│
lowest   │ student/background (FCFS)│
         └──────────────────────────┘
```

Scheduling *between* queues is either fixed-priority preemptive (a lower queue runs only if all higher ones are empty, so starvation is possible) or time-sliced (e.g. 80% of CPU to foreground RR, 20% to background FCFS). A process never changes queue.

**Multilevel feedback queue (MLFQ).** Processes **move between queues** based on behaviour:

```text
Q0: RR q = 8   ──(used full quantum)──▶
Q1: RR q = 16  ──(used full quantum)──▶
Q2: FCFS
```

A new process enters Q0. If it uses its whole quantum it is demoted; I/O-bound and interactive processes stay high, CPU-bound ones sink. A process waiting too long in a low queue can be promoted (**aging**). MLFQ is defined by: number of queues, algorithm per queue, when to upgrade, when to demote, and which queue a new process enters. It is the most general scheme and the most complex to tune.

> **বাংলায়:** Multilevel queue-তে process নিজের queue বদলায় না; multilevel feedback queue-তে আচরণ দেখে process উপরে-নিচে সরে। বেশি CPU খেলে নিচে নামে, বেশি অপেক্ষা করলে aging-এর মাধ্যমে উপরে ওঠে।

## 12. Comparison

| Algorithm | Preemptive? | Optimal for | Starvation? | Main weakness |
|---|---|---|---|---|
| FCFS | No | – | No | Convoy effect, high WT |
| SJF | No | Avg WT (all arrive together) | Yes (long jobs) | Burst length unknown |
| SRTF | Yes | Avg WT (any arrivals) | Yes (long jobs) | Overhead, prediction |
| Priority | Either | Importance | Yes (low priority) | Needs aging |
| RR | Yes | Response time, fairness | No | Higher avg TAT; q tuning |
| MLQ | Between queues | Mixed workloads | Yes | Rigid classes |
| MLFQ | Yes | General-purpose | Prevented by aging | Many parameters |

Also worth one line in the viva: **HRRN** (Highest Response Ratio Next) is non-preemptive and picks the largest $\frac{WT + BT}{BT}$, so waiting raises the ratio and long jobs cannot starve.

## 13. Exam variants you must be able to solve

### 13.1 CPU idle gap

P1 (0, 3), P2 (5, 4), P3 (6, 2) under FCFS:

```text
| P1 | idle | P2 | P3 |
0    3      5    9   11
```

WT = 0, 0, 3 → average **1**; TAT = 3, 4, 5 → average **4**. CPU utilisation = 9/11 ≈ **81.8%**. Never start P2 at 3: it has not arrived.

### 13.2 SJF vs SRTF on the same data

P1 (0, 7), P2 (2, 4), P3 (4, 1), P4 (5, 4):

```text
SJF : | P1 | P3 | P2 | P4 |            SRTF: | P1 | P2 | P3 | P2 | P4 | P1 |
      0    7    8   12   16                  0    2    4    5    7   11   16
avg WT = 16/4 = 4                      avg WT = 12/4 = 3
```

In SRTF at t = 5, P2 (remaining 2) and P4 (4) compete; P2 wins. At t = 7, P4 (4) beats P1 (remaining 5).

### 13.3 Typical question patterns

| Asked | What to do |
|---|---|
| "Draw the Gantt chart and find average WT/TAT" | Chart → CT column → TAT = CT − AT → WT = TAT − BT |
| "Which algorithm gives minimum average WT?" | SRTF (preemptive) / SJF (non-preemptive) |
| "Find response time" | First start − AT (differs from WT only for preemptive) |
| "Effect of time quantum" | Section 8.2 table and the two extremes |
| "How many context switches?" | Count boundaries between different processes in the chart |
| "Predict the next burst" | Exponential averaging |
| "Which suffers from convoy effect / starvation?" | FCFS / SJF, SRTF, priority |

## 14. Common mistakes

- Starting a process **before its arrival time** (always check AT when the CPU frees up).
- Using WT = CT − BT (wrong when AT ≠ 0); it is **WT = CT − AT − BT**.
- In SRTF, comparing the newcomer's burst with the running process's **original** burst instead of its **remaining** time.
- In RR, putting the preempted process back in front of processes that arrived during its quantum.
- Forgetting idle time in the Gantt chart.
- Not stating the priority convention (is 1 high or low?).
- Treating SJF as preemptive (SJF alone means non-preemptive unless the question says "preemptive SJF").

## 15. Viva quick answers

- **Which algorithm is optimal for average waiting time?** SJF (non-preemptive, simultaneous arrivals); SRTF in general.
- **What is the convoy effect?** Short processes waiting behind a long CPU-bound one in FCFS.
- **Starvation vs deadlock?** Starvation: a process waits indefinitely while others progress. Deadlock: a set of processes all wait for each other and none progresses.
- **What is aging?** Raising the priority of a process as it waits, to prevent starvation.
- **RR with a huge quantum becomes?** FCFS.
- **Why is SJF hard to implement?** The next burst length is unknown; it is predicted by exponential averaging.
- **Which scheduler picks from the ready queue?** The short-term (CPU) scheduler; the dispatcher performs the switch.
- **Does a scheduling algorithm change the burst time?** No, only the waiting time.
- **Best for time-sharing?** Round Robin (or MLFQ).
- **For non-preemptive algorithms, WT vs RT?** Equal.

## Summary

- **TAT = CT − AT**, **WT = TAT − BT**, **RT = first start − AT**; check $\overline{TAT} - \overline{WT} = \overline{BT}$.
- Common set results: FCFS 11.4, SJF 8.2, **SRTF 6.6**, priority NP 10.6, priority P 9.6, RR(3) 14.6 (average WT).
- FCFS → convoy effect; SJF/SRTF → optimal WT but starvation and unknown bursts; priority → starvation, fixed by aging; RR → good response, depends on q.
- RR with a very large q is FCFS; very small q wastes time on context switches.
- MLFQ moves processes between queues and is the most flexible general-purpose scheme.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "CPU Scheduling"; Tanenbaum & Bos, *Modern Operating Systems*, "Scheduling"; Stallings, *Operating Systems: Internals and Design Principles*, "Uniprocessor Scheduling".
