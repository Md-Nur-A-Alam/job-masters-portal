# Context Switch & Scheduling Queues

> **In one line:** A context switch is the kernel saving the CPU state of one process into its PCB and loading another process's state from its PCB; processes wait for the CPU and for devices in queues of PCBs, and three schedulers (long-, medium- and short-term) decide who enters memory, who stays in memory and who gets the CPU next.
>
> **বাংলায়:** Context switch মানে একটা process-এর CPU অবস্থা (register, PC) তার PCB-তে সেভ করে আরেকটা process-এর অবস্থা তার PCB থেকে লোড করা। Process-গুলো বিভিন্ন queue-তে অপেক্ষা করে, আর তিন ধরনের scheduler ঠিক করে কে memory-তে ঢুকবে, কে থাকবে, আর কে পরের বার CPU পাবে।

**Learning objectives.** After this lecture you can:

1. Define *context* and *context switch*, and list the steps of a context switch in order.
2. Explain why a context switch is pure overhead, what makes it expensive, and compute overhead/efficiency figures.
3. Distinguish a **mode switch** from a **context (process) switch**, and a process switch from a thread switch.
4. Describe the **job queue**, **ready queue** and **device (wait) queues**, and draw the **queueing diagram**.
5. Compare the **long-term**, **short-term** and **medium-term** schedulers.
6. Define the **degree of multiprogramming**, explain **CPU-bound** vs **I/O-bound** processes and why a good *process mix* matters, and use $U = 1 - p^n$.

**Where it sits.** This topic follows *Process state diagram* (every state change you learned there is implemented by moving a PCB between queues) and leads into *CPU scheduling basics* and *Scheduling algorithms* (the short-term scheduler's policy). The dispatcher, which performs the context switch, is studied again in *CPU scheduling basics*.

## 1. What is the "context" of a process?

The **context** of a process is everything the CPU and kernel need to resume it as if it had never stopped. It is stored in the PCB and includes:

- **CPU state:** program counter, general-purpose registers, stack pointer, program status word (flags, mode bit), floating-point/vector registers.
- **Process state** and scheduling information.
- **Memory-management state:** page-table base register (e.g. CR3 on x86), base/limit registers, address-space identifier.
- Kernel stack pointer and some I/O state.

Tanenbaum describes the same thing as the *process table entry*; Stallings calls the CPU part the *processor state information*.

> **বাংলায়:** Context হলো process আবার ঠিক আগের জায়গা থেকে চালানোর জন্য যা যা দরকার: PC, register, stack pointer, page table pointer ইত্যাদি। এগুলো PCB-তে রাখা হয়।

## 2. Context switch: definition and steps

**Definition.** Switching the CPU to another process requires performing a **state save** of the current process and a **state restore** of a different process. This task is known as a **context switch** (Silberschatz). The kernel saves the context of the old process in its PCB and loads the saved context of the new process scheduled to run.

### 2.1 When does it happen?

A context switch can occur only when the kernel is in control, that is after:

1. A **timer (clock) interrupt**: the time quantum expired (preemptive scheduling).
2. An **I/O interrupt**: a higher-priority process became ready.
3. A **system call that blocks**: `read()`, `wait()`, `sleep()`, `sem_wait()` on 0.
4. **Process termination** (`exit()`) or a **trap/fault** (page fault that requires disk I/O, illegal instruction).

### 2.2 The steps (Stallings' list, numbered for exams)

```text
 1. Save the context of the processor (PC, registers, PSW, SP) into the PCB of the running process.
 2. Update the PCB of that process: change its state (Running -> Ready / Waiting / Exit),
    record the reason, update accounting (CPU time used).
 3. Move the PCB to the appropriate queue (ready queue, or the wait queue for the device/event).
 4. Select another process for execution (short-term scheduler).
 5. Update the PCB of the selected process: state -> Running.
 6. Update memory-management data structures: load its page-table base register,
    flush or switch the TLB (unless tagged with an ASID).
 7. Restore the context of the selected process from its PCB: registers, SP, PSW, and finally
    load its PC, which resumes it (the dispatcher's "jump to the proper location").
```

### 2.3 The classic figure

```text
     process P0                    operating system                      process P1
   |  executing  |
   |             |---- interrupt or system call ---->
                          save state into PCB0
                                  :                                   |   idle   |
                          reload state from PCB1
   |    idle     |<------------------------------------------------- |executing |
   |             |                                                    |          |
                                                     <---- interrupt or system call ----|
                          save state into PCB1
                                  :
                          reload state from PCB0
   |  executing  |------------------------------------------------->  |   idle   |
```

The vertical gaps where *both* processes are idle are the **context-switch time**: the CPU is busy running kernel code, but no user process makes progress.

> **Key idea:** Save into the **old** PCB, restore from the **new** PCB. Between the two, the scheduler chooses. Everything in between is overhead.
>
> **বাংলায়:** প্রথমে পুরনো process-এর register তার নিজের PCB-তে সেভ, তারপর scheduler নতুন process বাছাই করে, তারপর নতুন process-এর PCB থেকে register লোড। এই পুরো সময়ে কোনো user process কাজ করে না, তাই এটা overhead।

## 3. Mode switch versus context switch

| | Mode switch | Context (process) switch |
|---|---|---|
| What changes | CPU privilege mode: user ↔ kernel | The process that owns the CPU |
| Triggered by | Every system call, interrupt, trap | Only when the scheduler picks a different process |
| State saved | Minimal: PC, PSW, a few registers onto the kernel stack | Full CPU context + memory-management state into the PCB |
| Cost | Small | Larger (and indirect costs: TLB, cache) |
| Process state change? | No, the same process stays Running | Yes: old leaves Running, new enters Running |

An interrupt **always** causes a mode switch, but it causes a context switch only if, after handling it, the kernel decides to run a different process. Example: a disk interrupt that wakes a low-priority process causes a mode switch and returns to the *same* process.

### Process switch versus thread switch

Threads of the same process share the address space, so a **thread switch within one process** saves/restores only the thread's registers, PC and stack pointer (the TCB). The page tables stay the same, so there is no TLB flush and caches stay warm. Hence thread switches are cheaper than process switches. A switch between threads of **different** processes costs the same as a process switch.

> **বাংলায়:** System call-এ শুধু mode switch (user থেকে kernel) হয়, process বদলায় না। Context switch তখনই হয় যখন scheduler অন্য process চালায়। একই process-এর thread বদলালে memory map বদলাতে হয় না, তাই সেটা সস্তা।

## 4. Context-switch overhead

A context switch does **no useful work** for any user process; it is pure overhead. Its cost has two parts:

**Direct cost** (typically a few microseconds on modern hardware):
- saving and loading registers (more registers, e.g. large vector/FPU state, cost more),
- running the scheduler,
- switching the address space (loading the page-table base).

**Indirect cost** (often larger):
- **TLB flush** → the new process suffers TLB misses (avoided with ASID/PCID-tagged TLBs),
- **cache pollution** → the new process's working set is not in L1/L2 cache,
- pipeline flush and branch-predictor disruption.

**Factors** that affect the time: memory speed, number of registers to copy, existence of special instructions (single instruction to load/store all registers), and **hardware support** such as **multiple register sets** (e.g. SPARC register windows, ARM banked registers): switching then just changes a pointer to the current register set. If there are more active processes than register sets, the system falls back to copying to memory.

Operating-system complexity also matters: the more work done to prepare a process (e.g. preserving its address space, using advanced memory management) the longer the switch.

### 4.1 Overhead numericals

With a time quantum $q$ and a context-switch time $s$, each cycle of useful work $q$ costs $q + s$ of CPU time:

$$\text{CPU efficiency} = \frac{q}{q+s}, \qquad \text{overhead} = \frac{s}{q+s}.$$

| $q$ | $s$ | Efficiency | Overhead |
|---|---|---|---|
| 4 ms | 1 ms | 80.00% | 20.00% |
| 10 ms | 1 ms | 90.91% | 9.09% |
| 20 ms | 5 ms | 80.00% | 20.00% |
| 100 ms | 1 ms | 99.01% | 0.99% |

The table shows the classic trade-off (Tanenbaum's example: 4 ms quantum, 1 ms switch → 20% of CPU time wasted). A **small quantum** gives good response but high overhead; a **large quantum** gives low overhead but poor interactive response (Round Robin degenerates to FCFS).

**Rate-based overhead.** If a system performs 1,000 context switches per second and each takes 5 μs, the CPU spends $1000 \times 5\,\mu s = 5$ ms per second on switching = **0.5%** overhead.

> **বাংলায়:** Quantum q আর switch সময় s হলে কার্যকারিতা q/(q+s)। q = 4 ms, s = 1 ms হলে ২০% সময় নষ্ট হয়। Quantum খুব ছোট হলে overhead বাড়ে, খুব বড় হলে response খারাপ হয়।

## 5. Scheduling queues

As processes move between states, the OS moves their PCBs between queues. Silberschatz names three kinds:

| Queue | Contains | Where |
|---|---|---|
| **Job queue** | **All** processes in the system (in batch systems: jobs on disk waiting to be admitted) | Disk / process table |
| **Ready queue** | Processes in main memory that are **ready** and waiting for the CPU | Main memory |
| **Device queue** (wait queue) | Processes waiting for a **particular I/O device** or event; one queue per device/event | Main memory |

Newer editions say *wait queues* instead of device queues, since processes also wait for events such as a child's termination or a semaphore.

### 5.1 The ready queue as a linked list of PCBs

```text
 ready queue header
 +--------+       +--------+       +--------+       +--------+
 |  head  | ----> | PCB 7  | ----> | PCB 2  | ----> | PCB 14 | ----> NULL
 |  tail  | --+   +--------+       +--------+       +--------+
 +--------+   |                                         ^
              +-----------------------------------------+

 disk unit 0 queue:   head -> PCB 3 -> PCB 14' ... (each device has its own list)
 terminal queue:      head -> PCB 5 -> NULL
 mag tape queue:      head = tail = NULL (empty)
```

Each PCB has a pointer field to the next PCB in its queue. The queue is not necessarily FIFO: it may be ordered by priority, organised as several queues (multilevel), or, in Linux CFS, stored as a red-black tree keyed by virtual runtime.

### 5.2 Queueing diagram

The standard representation of process scheduling is the **queueing diagram**: rectangles are queues, circles are resources serving them, arrows show flow.

```text
                     +-----------------+
  new process -----> |   ready queue   | -----------------------> ( CPU ) -----> exit
                     +-----------------+                             |
                       ^   ^   ^   ^                                 |
                       |   |   |   |  ( I/O ) <-- [ I/O queue ] <-- I/O request ----------+
                       |   |   |   +---- I/O completes                                    |
                       |   |   +-------------------------------- time slice expired <-----+
                       |   +------ child terminates <-- [ child executes ] <-- fork a child
                       +---------- interrupt occurs <-- [ wait for an interrupt ] <-------+
```

Read it as: a new process enters the ready queue; it waits until **dispatched**. Once on the CPU, one of these happens:

1. It issues an **I/O request** → placed in an I/O (device) queue → after I/O it returns to the ready queue.
2. Its **time slice expires** → back to the ready queue.
3. It **creates a child** (`fork()`) and may wait for the child's termination.
4. It **waits for an interrupt** or event → wait queue → back to ready when the interrupt occurs.

This continues until it terminates, when it is removed from all queues and its PCB and resources are released.

> **Key idea:** A state change is implemented as moving the PCB from one queue to another. Ready state = in the ready queue; Waiting state = in some device/wait queue; Running = not in any queue but held by the CPU.
>
> **বাংলায়:** Ready queue-তে থাকে memory-তে থাকা সেসব process যারা শুধু CPU চায়। প্রতিটা I/O device-এর আলাদা device queue থাকে। Process-এর state বদলানো মানে তার PCB এক queue থেকে আরেক queue-তে সরানো।

## 6. Schedulers

A **scheduler** is the part of the OS that selects processes from a queue. There are three, distinguished mainly by **how often** they run.

### 6.1 Long-term scheduler (job scheduler)

- Selects processes from the **job pool** (on disk) and loads them into memory: New → Ready.
- Runs **infrequently** (seconds or minutes between invocations), so it can afford to be slow and careful.
- **Controls the degree of multiprogramming.** In steady state, the average rate of process creation should equal the average departure rate, so it is invoked only when a process leaves.
- Should select a good **mix of CPU-bound and I/O-bound** processes.
- Time-sharing systems (UNIX, Windows) usually have **no or a minimal** long-term scheduler: every new process is admitted, and stability depends on physical limits and users quitting when the system gets slow.

### 6.2 Short-term scheduler (CPU scheduler)

- Selects one process from the **ready queue** and allocates the CPU: Ready → Running.
- Runs **very frequently**: at least once every ~100 ms, often every few ms.
- Must be **fast**. If it takes 10 ms to decide to run a process for 100 ms, then $10/(100+10) \approx 9\%$ of the CPU is wasted on scheduling alone.
- Works with the **dispatcher**, which performs the actual context switch.

### 6.3 Medium-term scheduler (swapper)

- Removes processes from memory (**swap out**, suspend) and later brings them back (**swap in**, activate), continuing where they left off.
- **Reduces the degree of multiprogramming** temporarily to relieve memory pressure or improve the process mix.
- Used in time-sharing systems; corresponds to the suspend transitions of the seven-state model.

```text
            long-term                        short-term
  job pool ----------> [ ready queue ] ---------------------> ( CPU ) --> end
  (disk)                ^          |                             |
                        |          |   swap out                  |
                        |          +-----------> [ partially executed  ]
                        +----------------------- [ swapped-out processes]
                               swap in  (medium-term)              ^
                        [ I/O waiting queues ] <-------------------+
```

### 6.4 Comparison table (asked as a 5-mark question)

| Feature | Long-term | Short-term | Medium-term |
|---|---|---|---|
| Also called | Job scheduler | CPU scheduler | Swapper |
| Selects from | Job pool (disk) | Ready queue | Suspended / in-memory processes |
| Transition | New → Ready | Ready → Running | Ready/Blocked ↔ Suspended |
| Frequency | Lowest (minutes) | Highest (milliseconds) | Medium |
| Speed required | Slow is fine | Must be very fast | Medium |
| Degree of multiprogramming | **Controls** it | Little control | **Reduces** it (swap out) |
| Present in time-sharing OS | Minimal / absent | Always | Often |
| Present in batch OS | Yes | Yes | Rarely |

> **বাংলায়:** Long-term scheduler ঠিক করে কোন job memory-তে ঢুকবে (degree of multiprogramming নিয়ন্ত্রণ করে), short-term scheduler ঠিক করে কে CPU পাবে (খুব ঘন ঘন চলে, তাই দ্রুত হতে হয়), আর medium-term scheduler swap in/out করে memory-র চাপ কমায়।

## 7. Degree of multiprogramming and the process mix

**Degree of multiprogramming** = the number of processes currently in main memory. More processes in memory means a higher chance that at least one is ready when another blocks, so CPU utilisation rises, until memory runs out and thrashing begins.

### 7.1 CPU-bound and I/O-bound processes

| | I/O-bound | CPU-bound |
|---|---|---|
| Spends more time on | I/O | Computation |
| CPU bursts | Many, **short** | Few, **long** |
| Examples | Editors, shells, database servers, web servers | Scientific simulation, video encoding, compilation |
| If all processes are of this type | Ready queue almost empty, **CPU idle**, devices busy | Device queues empty, **devices idle**, ready queue long |

The long-term scheduler should choose a **balanced mix** so that both the CPU and the I/O devices are kept busy. Most schedulers also favour I/O-bound processes on the CPU: they use the CPU briefly and then free it, which keeps devices busy and gives good interactive response.

### 7.2 A probabilistic model of CPU utilisation

Tanenbaum's rough model: if each process spends a fraction $p$ of its time waiting for I/O, and $n$ independent processes are in memory, the probability that **all** are waiting at once is $p^n$, so

$$\text{CPU utilisation} = 1 - p^n.$$

With $p = 0.8$ (80% I/O wait, typical of interactive jobs):

| $n$ | 1 | 2 | 3 | 4 | 5 | 10 |
|---|---|---|---|---|---|---|
| Utilisation | 20.00% | 36.00% | 48.80% | 59.04% | 67.23% | 89.26% |

**Worked example.** How many such processes are needed for at least 90% utilisation? $1 - 0.8^n \ge 0.9 \Rightarrow 0.8^n \le 0.1 \Rightarrow n \ge \ln 0.1 / \ln 0.8 = 10.32$, so **n = 11**.

With $p = 0.5$: $n=1$ → 50%, $n=2$ → 75%, $n=4$ → 93.75%.

*Self-check:* utilisation must increase with $n$ and approach 100%; with $n = 1$ it must equal $1 - p$.

The model assumes independence (unrealistic when processes share one disk), but it shows the shape: diminishing returns from extra multiprogramming.

> **বাংলায়:** Memory-তে যত বেশি process, CPU ফাঁকা থাকার সম্ভাবনা তত কম: utilisation = 1 − pⁿ। p = 0.8 হলে ৯০% utilisation পেতে অন্তত ১১টা process লাগে। তবে বেশি process রাখলে memory শেষ হয়ে thrashing শুরু হতে পারে।

## 8. Putting it together: a timeline

Two processes, P1 (I/O-bound) and P2 (CPU-bound), on one CPU with a 10 ms quantum, a 1 ms context switch and a 6 ms disk read:

```text
time (ms):  0        3   4                          14  15
CPU:        |   P1   |CS |            P2             |CS |  P1 ...
P1 (I/O-bound): runs 0-3, issues a disk read -> disk queue; disk finishes at 9 -> ready queue
P2 (CPU-bound): dispatched at 4, quantum expires at 14 -> ready queue
At 14 both are ready; a scheduler that favours I/O-bound work dispatches P1 at 15.
Useful CPU time in [0,15) = 3 + 10 = 13 ms; switching = 2 ms.
```

In this window the CPU is busy 15 ms but only 13 ms is useful work (13/15 = 86.67%). Every `CS` is one save (old PCB) + one restore (new PCB). The PCBs moved: P1 ready → (CPU) → disk queue → ready; P2 ready → (CPU) → ready.

## 9. Exam variants you must be able to solve

| Asked | How to answer |
|---|---|
| "What is a context switch? List its steps." | Definition (state save + state restore) and the 7 steps of Section 2.2 |
| "Why is context switching overhead? What affects its time?" | No useful work; registers, memory speed, special instructions, register sets, TLB/cache effects |
| "q = 4 ms, s = 1 ms: what fraction of CPU is wasted?" | $s/(q+s) = 20\%$ |
| "Context switch vs mode switch" | Table in Section 3 |
| "Explain job, ready and device queues; draw the queueing diagram" | Section 5 tables and figure |
| "Compare the three schedulers" | Section 6.4 table |
| "Which scheduler controls the degree of multiprogramming?" | Long-term (medium-term reduces it by swapping) |
| "What happens if all processes are I/O-bound / CPU-bound?" | Section 7.1 |
| "p = 0.8, how many processes for 90% utilisation?" | $n \ge \ln 0.1/\ln 0.8 = 10.32$ → 11 |

## 10. Common mistakes

- Saying a context switch happens on **every** interrupt or system call (that is a mode switch).
- Saving the old context into the **new** process's PCB, or forgetting the memory-management step.
- Calling the dispatcher and the short-term scheduler the same thing: the scheduler *chooses*, the dispatcher *switches*.
- Saying the short-term scheduler controls the degree of multiprogramming.
- Writing that UNIX/Windows have a strong long-term scheduler.
- Computing overhead as $s/q$ instead of $s/(q+s)$ (4 ms / 1 ms gives 25% instead of 20%).
- Thinking a thread switch inside a process flushes the TLB.

## 11. Viva quick answers

- **Context switch?** Saving the state of the running process into its PCB and restoring the state of the next process from its PCB.
- **Is it useful work?** No, pure overhead; typically a few microseconds plus cache/TLB effects.
- **How can hardware reduce it?** Multiple register sets, single-instruction save/restore, ASID-tagged TLBs.
- **Mode switch vs context switch?** Mode switch changes privilege level within the same process; context switch changes the process.
- **Name the scheduling queues.** Job queue, ready queue, device (wait) queues.
- **How is the ready queue implemented?** As a linked list of PCBs with head and tail pointers (or a priority structure, e.g. a red-black tree in Linux CFS).
- **Which scheduler runs most often?** Short-term (milliseconds).
- **Which controls the degree of multiprogramming?** Long-term.
- **What does the medium-term scheduler do?** Swaps processes out and in to reduce memory pressure or improve the mix.
- **CPU-bound vs I/O-bound?** Long few CPU bursts vs many short CPU bursts with lots of I/O.
- **Why a mix?** So that both CPU and I/O devices stay busy.
- **Degree of multiprogramming?** Number of processes in memory.

## Summary

- **Context switch** = state save of the old process into its PCB + state restore of the new one from its PCB; triggered by timer, I/O interrupt, blocking system call or exit.
- It is **pure overhead**; efficiency with quantum $q$ and switch time $s$ is $q/(q+s)$.
- **Mode switch** ≠ context switch; a thread switch within a process is cheaper.
- **Queues:** job queue (all processes), ready queue (in memory, ready), device/wait queues (per device or event); they hold PCBs.
- **Schedulers:** long-term (admits, controls degree of multiprogramming, infrequent), short-term (picks next for CPU, very frequent, fast), medium-term (swaps out/in).
- Keep a **mix** of CPU-bound and I/O-bound processes; utilisation ≈ $1 - p^n$.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Processes" (Process scheduling, Context switch); Stallings, *Operating Systems: Internals and Design Principles*, "Process Description and Control" (process switching) and "Uniprocessor Scheduling" (types of scheduling); Tanenbaum & Bos, *Modern Operating Systems*, "Processes" (modelling multiprogramming).
