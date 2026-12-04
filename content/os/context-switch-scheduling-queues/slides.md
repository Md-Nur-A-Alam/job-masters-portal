# Context Switch & Scheduling Queues

**Save one PCB, load another: and three schedulers decide who goes where**

Operating Systems · Process Management

Note: Open with a question: "Your laptop has 4 cores but 300 processes. How does each one think it owns the CPU?" The answer is context switching plus queues plus schedulers. About 40 minutes, then a 5-minute exercise.

---

## Today's plan

1. What is the context?
2. Context switch: triggers and steps
3. Overhead and the q/(q+s) formula
4. Job, ready and device queues
5. Queueing diagram
6. Long-, short-, medium-term schedulers
7. Degree of multiprogramming, CPU- vs I/O-bound

Note: Link back to the state diagram: every arrow there is a PCB moving between queues here.

---

## The context of a process

- Program counter, registers, stack pointer, PSW
- Process state, scheduling info
- Memory-management info (page-table base)
- All kept in the **PCB**

Note: Ask: "If we forgot to save the PC, what would happen when the process resumes?" It would restart from the wrong instruction.

---

## Context switch

> Switching the CPU to another process = **state save** of the current process + **state restore** of another

Triggers:
- Timer interrupt (quantum expired)
- I/O interrupt (higher-priority process ready)
- Blocking system call (`read`, `wait`)
- `exit()` or a fault

Note: Stress that the kernel must be running for a switch to happen; a user process cannot switch itself out except by a system call.

---

## Steps of a context switch

1. Save CPU context into **PCB of old** process
2. Update its state (Ready / Waiting / Exit)
3. Move its PCB to the right queue
4. Scheduler **selects** next process
5. Update new PCB: state = Running
6. Switch memory map (page table, TLB)
7. Restore context from **PCB of new**; jump to its PC

Note: Ask a student to repeat the order. Common error: saving into the new PCB. Steps 4 is the scheduler, steps 6–7 are the dispatcher.

---

## The classic figure

```text
 P0 executing
   --- interrupt / syscall --->  save state into PCB0
                                 reload state from PCB1
                                                    ---> P1 executing
                                 save state into PCB1  <--- interrupt
                                 reload state from PCB0
 P0 executing <---
```

Note: Point at the middle column: during that time neither P0 nor P1 runs. That is the overhead.

---

## Mode switch vs context switch

| | Mode switch | Context switch |
|---|---|---|
| Changes | user ↔ kernel | which process runs |
| On every syscall? | Yes | Only if another process is chosen |
| Cost | Small | Larger + TLB/cache effects |

Thread switch inside one process: no address-space change → cheaper

Note: Viva favourite. Example: a getpid() call is a mode switch with no context switch.

---

## Overhead

- Pure overhead: no user work done
- Direct: registers, scheduler, page-table switch
- Indirect: **TLB flush**, cold caches
- Hardware help: multiple register sets, ASID-tagged TLB

$$\text{efficiency} = \frac{q}{q+s} \qquad \text{overhead} = \frac{s}{q+s}$$

Note: Ask which is bigger in practice, direct or indirect cost. Often indirect, because of cache and TLB misses afterwards.

---

## Worked example: overhead

| q | s | Efficiency | Wasted |
|---|---|---|---|
| 4 ms | 1 ms | 80.00% | 20.00% |
| 10 ms | 1 ms | 90.91% | 9.09% |
| 100 ms | 1 ms | 99.01% | 0.99% |

1000 switches/s × 5 μs = 5 ms/s → **0.5%**

Note: Warn about the trap s/q = 25% for the first row. The denominator is the full cycle q + s. Small q: good response, high overhead.

---

## Scheduling queues

| Queue | Holds |
|---|---|
| **Job queue** | all processes in the system |
| **Ready queue** | in memory, ready, waiting for CPU |
| **Device / wait queue** | waiting for a device or event (one per device) |

Each queue = linked list of PCBs (head, tail)

Note: Draw a ready-queue header with head and tail pointers and three PCBs. Mention that Linux CFS uses a red-black tree instead of a list.

---

## Queueing diagram

```text
 new --> [ ready queue ] ---------> (CPU) ---> exit
           ^  ^  ^  ^                 |
           |  |  |  +-- I/O done <-- [I/O queue] <-- I/O request
           |  |  +---------------- time slice expired
           |  +--- child ends <--- fork a child
           +------ interrupt <---- wait for interrupt
```

Note: Trace one process around the loop with a pointer. Ask: "Where is a process that called read() on a slow disk?" In the device queue.

---

## Three schedulers

| | Long-term | Short-term | Medium-term |
|---|---|---|---|
| a.k.a. | job | CPU | swapper |
| Move | New → Ready | Ready → Running | swap out / in |
| Runs | rarely | every few ms | sometimes |
| Multiprog. | **controls** | — | **reduces** |

Note: If the short-term scheduler takes 10 ms to choose a process that runs for 100 ms, 10/110 ≈ 9% of the CPU is wasted. That is why it must be fast.

---

## CPU-bound vs I/O-bound

| | I/O-bound | CPU-bound |
|---|---|---|
| CPU bursts | many, short | few, long |
| Example | editor, web server | video encoder |
| All of this type → | CPU idle | devices idle |

Long-term scheduler should pick a **good mix**

Note: Ask the class to classify: a compiler (mostly CPU-bound), a chat app (I/O-bound), a database server (I/O-bound).

---

## Degree of multiprogramming

- = number of processes in memory
- CPU utilisation ≈ $1 - p^n$ ($p$ = I/O-wait fraction)

| n (p = 0.8) | 1 | 2 | 4 | 10 |
|---|---|---|---|---|
| Util. | 20% | 36% | 59.04% | 89.26% |

90% needs $n \ge \ln 0.1 / \ln 0.8 = 10.32$ → **11**

Note: Explain p^n as "probability that everyone is waiting for I/O at the same time". Diminishing returns, and too many processes cause thrashing.

---

## Exam patterns

- Define context switch; list the steps (5 marks)
- Context switch vs mode switch
- Overhead with q and s
- Draw the queueing diagram
- Compare the three schedulers (table)
- Which scheduler controls multiprogramming?
- 1 − pⁿ utilisation questions

Note: Remind them: tables earn marks fast in comparison questions.

---

## Summary

- Context switch = save to old PCB + restore from new PCB
- Overhead: efficiency = q/(q+s)
- Queues of PCBs: job, ready, device/wait
- Long-term admits; short-term dispatches; medium-term swaps
- Keep a mix of CPU- and I/O-bound jobs

**Exercise:** RR with q = 20 ms and context switch s = 5 ms. What percentage of CPU time is wasted? What if q = 95 ms?

Note: Answer: 5/(20+5) = 20% wasted (80% efficiency). With q = 95: 5/100 = 5% wasted (95% efficiency). Ask what is lost when q grows: interactive response time.
