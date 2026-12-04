# CPU Scheduling Basics

> **In one line:** The short-term (CPU) scheduler chooses which ready process runs next, the dispatcher gives it the CPU (the time this takes is the dispatch latency), scheduling is non-preemptive or preemptive depending on when decisions are made, and every algorithm is judged by five criteria: maximise CPU utilisation and throughput, minimise turnaround, waiting and response time.
>
> **বাংলায়:** CPU scheduler ঠিক করে Ready queue থেকে কে পরের বার CPU পাবে, আর dispatcher তাকে আসলে CPU-তে বসায়; এতে যে সময় লাগে সেটাই dispatch latency। Scheduling preemptive বা non-preemptive হতে পারে, আর ভালো scheduling মানে CPU utilisation ও throughput বেশি, turnaround, waiting ও response time কম।

**Learning objectives.** After this lecture you can:

1. Explain the **CPU–I/O burst cycle** and why it makes scheduling worthwhile.
2. List the **four situations** in which a scheduling decision can occur and use them to define **non-preemptive** and **preemptive** scheduling.
3. Describe the **dispatcher**, its three functions, and **dispatch latency**; distinguish the scheduler from the dispatcher.
4. State the five **scheduling criteria** with their goal (maximise or minimise) and their formulas: $TAT = CT - AT$, $WT = TAT - BT$, $RT = \text{first run} - AT$.
5. Compute completion, turnaround, waiting and response times, averages, throughput and CPU utilisation for a small process set, including idle time and dispatch latency.
6. Match criteria to system types (batch, interactive, real-time).

**Where it sits.** It follows *Process state diagram* (the Ready → Running arrow) and *Context switch & scheduling queues* (the short-term scheduler and the context switch). It is the foundation for *Scheduling algorithms with Gantt chart* (FCFS, SJF, SRTF, priority, RR, multilevel queues), where the formulas here are used in every numerical.

## 1. Why schedule? The CPU–I/O burst cycle

Process execution alternates between **CPU bursts** (computing) and **I/O bursts** (waiting for I/O). A process starts with a CPU burst, then an I/O burst, then another CPU burst, and so on, ending with a CPU burst that calls `exit()`.

```text
  load, add, store      read from file       store, increment     write to file     ...
 [==== CPU burst ====][--- I/O burst ---][=== CPU burst ===][--- I/O burst ---][= CPU =] exit
```

Measured CPU-burst durations follow an exponential-like (hyper-exponential) distribution: **many short bursts and a few long ones**. An I/O-bound program has many very short bursts; a CPU-bound program has a few long bursts. This distribution is important when choosing an algorithm (it is the reason SJF-like policies help).

In a uniprogrammed system the CPU sits idle during every I/O burst. With **multiprogramming**, whenever one process waits, the OS gives the CPU to another: the purpose of CPU scheduling is to keep the CPU productive.

> **বাংলায়:** প্রতিটা process পালা করে CPU burst আর I/O burst-এ চলে। একটা process I/O-এর জন্য অপেক্ষা করলে CPU যেন বসে না থাকে, সেজন্য scheduler আরেকটা process-কে CPU দেয়।

## 2. The CPU scheduler (short-term scheduler)

Whenever the CPU becomes idle, the OS must select one of the processes in the **ready queue** to run. This selection is made by the **short-term scheduler (CPU scheduler)**. The ready queue is not necessarily FIFO: it can be a FIFO queue, a priority queue, a tree or an unordered list, depending on the algorithm; its records are PCBs.

### 2.1 When are scheduling decisions made?

Silberschatz lists four circumstances:

| # | Event | Transition | Is a choice forced? |
|---|---|---|---|
| 1 | Process switches from running to **waiting** (I/O request, `wait()` for a child) | Running → Waiting | **Yes**: a new process must be chosen |
| 2 | Process switches from running to **ready** (interrupt, time-quantum expiry) | Running → Ready | No, optional |
| 3 | Process switches from **waiting to ready** (I/O completion) | Waiting → Ready | No, optional |
| 4 | Process **terminates** | Running → Terminated | **Yes** |

- If scheduling happens **only in cases 1 and 4**, the scheme is **non-preemptive** (cooperative).
- If it can also happen in cases **2 and 3**, the scheme is **preemptive**.

> **Key idea:** Non-preemptive = the running process keeps the CPU until it **blocks or ends**. Preemptive = the OS can **take** the CPU away (timer, or a more deserving process becoming ready).
>
> **বাংলায়:** শুধু process নিজে block হলে বা শেষ হলে scheduling হলে সেটা non-preemptive। Timer interrupt বা নতুন process ready হওয়ার সময়ও যদি CPU কেড়ে নেওয়া যায়, তাহলে preemptive।

## 3. Preemptive versus non-preemptive scheduling

| Aspect | Non-preemptive | Preemptive |
|---|---|---|
| CPU released | Only when the process blocks or terminates (or yields) | Also on timer interrupt or when a higher-priority process becomes ready |
| Decision points | Cases 1 and 4 | Cases 1, 2, 3, 4 |
| Hardware needed | No timer required | Needs a **timer** interrupt |
| Response time | Can be poor (a long job blocks everybody) | Good for interactive users |
| Overhead | Fewer context switches | More context switches |
| Shared-data issues | Fewer race conditions | **Race conditions** if preempted while updating shared data; needs synchronisation |
| Starvation risk | A long job can delay all others (convoy) | Low-priority jobs may starve under priority preemption |
| Examples | FCFS, non-preemptive SJF, non-preemptive priority; Windows 3.x, classic Mac OS | Round Robin, SRTF, preemptive priority, multilevel feedback; all modern OSs (Windows, Linux, macOS) |

**Kernel preemption.** A preemptive *user-level* scheduler does not imply a preemptive *kernel*. Older UNIX kernels waited for a system call to complete or block before switching (simple, but bad for real-time). Modern Linux (since 2.6) is a **preemptive kernel**: a task can be preempted even while running kernel code, unless it holds a lock. Interrupts can occur at any time, so the code sections they affect must disable interrupts briefly.

> **বাংলায়:** Preemptive scheduling-এ interactive response ভালো, কিন্তু shared data আপডেট করার মাঝখানে CPU কেড়ে নিলে race condition হতে পারে, আর context switch বেশি হয়। Non-preemptive সহজ, কিন্তু একটা লম্বা job সবাইকে আটকে রাখতে পারে।

## 4. The dispatcher and dispatch latency

The **dispatcher** is the module that gives control of the CPU to the process selected by the short-term scheduler. Its functions:

1. **Switching context** from one process to another (save old state, load new state).
2. **Switching to user mode.**
3. **Jumping to the proper location** in the user program to resume it (load its PC).

It is invoked during **every** process switch, so it should be as fast as possible. The time it takes to stop one process and start another is the **dispatch latency**.

```text
            |<------------------ dispatch latency ------------------>|
 P0 running | interrupt / | save state | scheduler | load P1 state,  | P1 running
            | syscall     | of P0      | picks P1  | user mode, jump |
 -----------+-------------+------------+-----------+-----------------+-----------
```

In real-time systems the dispatch latency has two parts (Silberschatz): a **conflict phase** (preempting a process running in the kernel and making a low-priority process release resources a high-priority process needs) and the **dispatch phase** (actually switching).

### 4.1 Scheduler versus dispatcher

| | Scheduler (short-term) | Dispatcher |
|---|---|---|
| Job | **Decides** which process runs next | **Hands over** the CPU to that process |
| Nature | Policy (FCFS, SJF, RR…) | Mechanism (context switch, mode switch, jump) |
| Output | A chosen PCB | The chosen process actually running |
| Cost | Algorithm time | Dispatch latency |

On Linux, `vmstat 1` shows the system-wide context-switch rate (column `cs`), and `/proc/<pid>/status` shows each task's `voluntary_ctxt_switches` (it blocked) and `nonvoluntary_ctxt_switches` (it was preempted).

> **বাংলায়:** Scheduler শুধু সিদ্ধান্ত নেয় কে চলবে; dispatcher সেই সিদ্ধান্ত বাস্তবায়ন করে: context switch, user mode-এ ফেরা আর সঠিক জায়গায় jump। এক process থামিয়ে আরেকটা চালু করতে যে সময় লাগে সেটা dispatch latency।

## 5. Scheduling criteria

| Criterion | Definition | Goal |
|---|---|---|
| **CPU utilisation** | Percentage of time the CPU is busy (real systems: 40% lightly loaded to 90% heavily loaded) | **Maximise** |
| **Throughput** | Number of processes completed per unit time | **Maximise** |
| **Turnaround time (TAT)** | Interval from submission (arrival) to completion: waiting to get into memory + waiting in the ready queue + executing + doing I/O | **Minimise** |
| **Waiting time (WT)** | Total time spent **waiting in the ready queue** (the scheduling algorithm affects only this) | **Minimise** |
| **Response time (RT)** | Time from submission until the **first response** is produced (first time it gets the CPU, in exam problems) | **Minimise** |

Memorise as "**max** utilisation and throughput, **min** the three times".

### 5.1 The time definitions used in numericals

| Symbol | Meaning |
|---|---|
| **AT** | Arrival time: when the process enters the ready queue |
| **BT** | Burst time: CPU time it needs (service time) |
| **CT** | Completion time: when it finishes |
| **ST** | Start time: when it first gets the CPU |

$$TAT = CT - AT$$

$$WT = TAT - BT \qquad (\text{for CPU-only processes with no I/O})$$

$$RT = ST - AT$$

$$\text{Throughput} = \frac{\text{number of processes completed}}{\text{total time}} \qquad \text{CPU utilisation} = \frac{\text{busy time}}{\text{total time}} \times 100\%$$

Useful checks:

- $\sum WT = \sum TAT - \sum BT$, so $\overline{WT} = \overline{TAT} - \overline{BT}$.
- For **non-preemptive** algorithms $RT = WT$ (a process waits only once, before its single run).
- For preemptive algorithms $RT \le WT$.
- $WT \ge 0$, $RT \ge 0$; a negative value means an arithmetic or Gantt-chart error.

**Normalised turnaround time** (Stallings) $= TAT / BT$: 1 is ideal; large values mean short jobs waited long.

**Why the scheduler affects only waiting time.** Execution time and I/O time are fixed by the program; the algorithm can only change how long the process sits in the ready queue. That is why waiting time is the usual comparison metric.

Interactive systems also care about the **variance** of response time: a predictable 1 s response is better than an average of 0.5 s with occasional 10 s delays.

> **বাংলায়:** TAT = CT − AT, WT = TAT − BT, RT = প্রথমবার CPU পাওয়ার সময় − AT। Non-preemptive algorithm-এ RT আর WT সমান। সব WT যোগ করলে ΣTAT − ΣBT পাওয়া উচিত: এটা দিয়ে উত্তর যাচাই করো।

## 6. Worked example: one process set, two schedules

| Process | AT | BT |
|---|---|---|
| P1 | 0 | 5 |
| P2 | 1 | 3 |
| P3 | 2 | 8 |
| P4 | 3 | 6 |

All numbers below were computed by a simulation script and checked with $\sum WT = \sum TAT - \sum BT$. $\sum BT = 22$.

### 6.1 Non-preemptive: FCFS

```text
Gantt:  | P1 | P2 |    P3    |   P4   |
        0    5    8          16       22
```

| Process | AT | BT | CT | TAT = CT − AT | WT = TAT − BT | RT |
|---|---|---|---|---|---|---|
| P1 | 0 | 5 | 5 | 5 | 0 | 0 |
| P2 | 1 | 3 | 8 | 7 | 4 | 4 |
| P3 | 2 | 8 | 16 | 14 | 6 | 6 |
| P4 | 3 | 6 | 22 | 19 | 13 | 13 |
| **Average** | | | | **11.25** | **5.75** | **5.75** |

Check: $\sum TAT = 45$, $45 - 22 = 23 = \sum WT$, and $23/4 = 5.75$ ✓. RT = WT because FCFS is non-preemptive.

### 6.2 Non-preemptive SJF (for comparison)

At t = 5 the ready processes are P2 (3), P3 (8), P4 (6): choose P2; at t = 8 choose P4 (6) before P3 (8).

```text
Gantt:  | P1 | P2 |   P4   |    P3    |
        0    5    8        14         22
```

CT: P1 5, P2 8, P3 22, P4 14 → TAT 5, 7, 20, 11 (avg **10.75**) → WT 0, 4, 12, 5 (avg **5.25**).

### 6.3 Preemptive: SRTF (shortest remaining time first)

At t = 1, P2 arrives with burst 3 < P1's remaining 4, so **P1 is preempted**.

```text
Gantt:  | P1 | P2 |  P1  |   P4   |    P3    |
        0    1    4      8        14         22
```

| Process | AT | BT | CT | TAT | WT | RT |
|---|---|---|---|---|---|---|
| P1 | 0 | 5 | 8 | 8 | 3 | 0 |
| P2 | 1 | 3 | 4 | 3 | 0 | 0 |
| P3 | 2 | 8 | 22 | 20 | 12 | 12 |
| P4 | 3 | 6 | 14 | 11 | 5 | 5 |
| **Average** | | | | **10.5** | **5** | **4.25** |

Here P1 has **RT = 0 but WT = 3**: it started at once but later waited 3 units after preemption. That is the difference between response and waiting time.

### 6.4 Throughput and utilisation

All three schedules finish at t = 22 with no idle time: utilisation **100%**, throughput $4/22 \approx 0.1818$ processes per unit.

| Schedule | Avg TAT | Avg WT | Avg RT |
|---|---|---|---|
| FCFS (non-preemptive) | 11.25 | 5.75 | 5.75 |
| SJF (non-preemptive) | 10.75 | 5.25 | 5.25 |
| SRTF (preemptive) | 10.5 | 5 | 4.25 |

*Self-check:* every WT is ≥ 0; each process's CT ≥ AT + BT; the Gantt chart's total busy time equals ΣBT = 22.

> **বাংলায়:** একই process set-এ FCFS-এ গড় waiting 5.75, SRTF-এ 5। Preemption-এ P1 সাথে সাথে শুরু করলেও (RT = 0) পরে 3 একক অপেক্ষা করেছে (WT = 3): response আর waiting এক জিনিস নয়।

## 7. Including idle time and dispatch latency

### 7.1 CPU idle time

| Process | AT | BT |
|---|---|---|
| P1 | 0 | 4 |
| P2 | 6 | 3 |
| P3 | 7 | 2 |

FCFS: `| P1 0–4 | idle 4–6 | P2 6–9 | P3 9–11 |`

| Process | CT | TAT | WT |
|---|---|---|---|
| P1 | 4 | 4 | 0 |
| P2 | 9 | 3 | 0 |
| P3 | 11 | 4 | 2 |

Averages: TAT $11/3 = 3.67$, WT $2/3 = 0.67$. Busy time 9 out of 11 → utilisation $9/11 = 81.82\%$; throughput $3/11 \approx 0.2727$ per unit. The idle gap is **not** waiting time for anyone: nobody was in the ready queue.

### 7.2 Dispatch latency of 1 unit

Take the set from Section 6 under FCFS, adding **1 unit of dispatch latency every time the CPU switches from one process to another** (none before the very first process):

```text
| P1 | d | P2 | d |    P3    | d |   P4   |
0    5   6    9   10         18  19       25
```

| Process | CT | TAT | WT |
|---|---|---|---|
| P1 | 5 | 5 | 0 |
| P2 | 9 | 8 | 5 |
| P3 | 18 | 16 | 8 |
| P4 | 25 | 22 | 16 |
| **Average** | | **12.75** | **7.25** |

Utilisation $= 22/25 = 88\%$ (3 units of 25 lost to dispatching); throughput $4/25 = 0.16$ per unit. Compared with 100% and 0.1818 without latency, this shows why the dispatcher must be fast.

### 7.3 Order matters: the convoy effect

Three processes arrive at time 0: P1 (BT 24), P2 (3), P3 (3).

- Order P1, P2, P3 (FCFS): WT(P1, P2, P3) = 0, 24, 27 → average **17**.
- Order P2, P3, P1: WT(P1, P2, P3) = 6, 0, 3 → average **3**.

Short processes stuck behind a long one is the **convoy effect**; it hurts non-preemptive FCFS and motivates SJF and preemption.

> **বাংলায়:** CPU idle থাকলে সেটা কারও waiting time নয়, কিন্তু utilisation কমায়। প্রতিবার switch-এ 1 একক dispatch latency যোগ করলে utilisation 100% থেকে 88%-এ নেমে আসে। লম্বা job আগে চললে ছোটরা আটকে যায়: convoy effect।

## 8. Which criteria matter for which system?

Tanenbaum groups the goals by environment:

| System | Goals |
|---|---|
| **All systems** | Fairness (comparable processes get comparable service), policy enforcement, balance (keep all parts busy) |
| **Batch** | Throughput, turnaround time, CPU utilisation |
| **Interactive** | Response time, proportionality (meet users' expectations) |
| **Real-time** | Meeting deadlines (avoid losing data), predictability (avoid quality degradation, e.g. in multimedia) |

Criteria can conflict: maximising throughput favours short jobs and can starve long ones; minimising response time with a tiny quantum increases context-switch overhead and lowers utilisation.

## 9. Exam variants you must be able to solve

| Asked | How to answer |
|---|---|
| "Define dispatcher and dispatch latency" | Three functions + definition; the figure in Section 4 |
| "Scheduler vs dispatcher" | Table in Section 4.1 |
| "Preemptive vs non-preemptive; when does scheduling occur?" | Four cases; 1 and 4 only → non-preemptive |
| "List scheduling criteria; which to maximise / minimise?" | Section 5 table |
| "Compute CT, TAT, WT, RT, averages" | Gantt chart, then the formulas; check $\sum WT = \sum TAT - \sum BT$ |
| "Compute throughput and CPU utilisation (with idle/latency)" | Busy ÷ total; processes ÷ total; Section 7 |
| "Why does the algorithm affect only waiting time?" | Section 5.1 |
| "Response time vs waiting time vs turnaround time" | Definitions + SRTF P1 example |

## 10. Common mistakes

- Using $WT = CT - BT$ (forgets arrival time) instead of $WT = CT - AT - BT$.
- Counting CPU idle gaps as waiting time.
- Treating response time as completion time or as "time until output finishes"; in numericals it is first-run time minus arrival.
- Saying the dispatcher *chooses* the process (the scheduler chooses).
- Saying non-preemptive scheduling needs a timer.
- Calling scheduling at case 3 (waiting → ready) non-preemptive.
- Dividing throughput by the sum of burst times instead of the total elapsed time when there is idle time or dispatch latency.
- Forgetting dispatch latency in utilisation when the question gives it.

## 11. Viva quick answers

- **What does the CPU scheduler do?** Selects a process from the ready queue to run on the CPU.
- **What is the dispatcher?** The module that gives the CPU to the selected process: context switch, switch to user mode, jump to the proper location.
- **Dispatch latency?** Time for the dispatcher to stop one process and start another.
- **When is scheduling non-preemptive?** When decisions occur only when a process blocks or terminates.
- **Give a preemptive algorithm.** Round Robin, SRTF, preemptive priority.
- **Five criteria?** CPU utilisation, throughput (maximise); turnaround, waiting, response time (minimise).
- **Turnaround time?** CT − AT.
- **Waiting time?** TAT − BT: time in the ready queue.
- **Response time?** Time from arrival to first CPU allocation (first response).
- **Which criterion matters most for interactive systems?** Response time (and its variance).
- **For batch?** Throughput and turnaround time.
- **Is RT = WT always?** Only for non-preemptive algorithms; for preemptive ones RT ≤ WT.

## Summary

- Processes alternate **CPU and I/O bursts**; scheduling keeps the CPU busy during I/O.
- The **short-term scheduler** chooses; the **dispatcher** switches context, switches to user mode and jumps; its delay is **dispatch latency**.
- Decisions at block/terminate only → **non-preemptive**; also at interrupt or wake-up → **preemptive** (needs a timer, risks races).
- **Criteria:** max CPU utilisation and throughput; min turnaround, waiting and response time.
- **Formulas:** $TAT = CT - AT$, $WT = TAT - BT$, $RT = ST - AT$; check $\sum WT = \sum TAT - \sum BT$.
- Worked set: FCFS avg WT 5.75, SJF 5.25, SRTF 5; with 1-unit dispatch latency FCFS utilisation falls to 88%.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "CPU Scheduling" (Basic concepts, Scheduling criteria); Stallings, *Operating Systems: Internals and Design Principles*, "Uniprocessor Scheduling"; Tanenbaum & Bos, *Modern Operating Systems*, "Scheduling" (scheduling algorithm goals).
