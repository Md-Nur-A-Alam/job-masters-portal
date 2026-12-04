# Process State Diagram

**Every process is in exactly one state, and events move it between states**

Operating Systems · Process Management

Note: Open by running `ps -eo pid,stat,cmd | head` on a projector (or showing a screenshot) and pointing at the STAT column: R, S, D, Z. Ask: "What do these letters mean?" Promise that by the end of class they will know every one. Plan: about 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. Program vs process
2. Five-state model and its six transitions
3. Impossible transitions and counting questions
4. Seven-state model (suspend)
5. Linux states
6. The Process Control Block (PCB)

Note: Tell students this diagram is asked in almost every written OS exam as a 5 to 10 mark question, and in nearly every viva.

---

## Program vs process

| Program | Process |
|---|---|
| Passive file on disk | Program **in execution** |
| Just code + data | Code + PC + registers + stack + heap + PCB |
| One copy | Many processes can run one program |

Note: Ask: "If three students open Chrome, how many programs and how many processes?" One program, (at least) three processes. Draw text/data/heap/stack quickly on the board.

---

## Why states?

- One CPU runs **one** process at a time
- Others wait: for the **CPU** or for an **event** (I/O, signal, child)
- Two-state model (Running / Not running) mixes both kinds of waiting
- Split "not running" → **Ready** + **Waiting**; add **New** and **Terminated**

Note: The motivation matters for viva: the dispatcher should never have to skip over blocked processes, so ready and blocked processes live in different queues.

---

## The five-state diagram

```text
          admit          time-out           exit
 [NEW] --------> [READY] <------- [RUNNING] -----> [TERMINATED]
                    |  ^ -------->    |
                    |  |  dispatch    | I/O or event wait
                    |  |              v
                    |  +-------- [WAITING]
                    |   I/O or event completion
```

Note: Draw it live, box by box, asking the class for each arrow's label before writing it. Leave it on the board for the rest of the class.

---

## The six transitions

| Transition | Cause |
|---|---|
| New → Ready | admitted |
| Ready → Running | scheduler **dispatch** |
| Running → Ready | interrupt / **time-out** / preemption |
| Running → Waiting | I/O request, `wait()`, semaphore |
| Waiting → Ready | I/O or event **completion** |
| Running → Terminated | `exit()` or fatal error |

Note: Ask who causes each: the process itself (to Waiting, to Terminated), the scheduler (dispatch), hardware interrupts (time-out, I/O completion).

---

## Arrows that do NOT exist

- **Waiting → Running** ✗ (goes to Ready first)
- **Ready → Waiting** ✗ (not executing, cannot ask for I/O)
- **New → Running** ✗ (must be admitted first)
- Running → Ready exists **only with preemption**

> The only way into Running is from Ready.

Note: This is the single most common MCQ trap. Ask a student to explain why Ready → Waiting is impossible in their own words.

---

## Worked trace

`read(fd)` → compute → quantum expires → `exit(0)`

New → Ready → Running → **Waiting** (disk read) → Ready → Running → **Ready** (time-out) → Running → Terminated

Dispatch happened **3** times.

Note: Walk through it on the drawn diagram with a magnet or pointer. Ask: "How many times did the scheduler choose this process?" Answer 3: every entry into Running is a dispatch.

---

## Counting question

*n* processes, **1 CPU**

| State | Min | Max |
|---|---|---|
| Running | 0 | 1 |
| Ready | 0 | n − 1 (while one runs) |
| Waiting | 0 | n |

With *m* CPUs: Running ≤ **m**

Note: Ask: "Can Running be zero?" Yes, if all are blocked the CPU runs the idle task. n = 5 → at most 4 ready while one runs, at most 5 blocked.

---

## Why suspend?

- All processes in memory blocked on slow I/O → **CPU idle**
- **Swap out** a process to disk, bring in another
- Also: user Ctrl-Z, parent inspecting a child, periodic jobs
- Done by the **medium-term scheduler**

Note: Connect to memory management: swapping reduces the degree of multiprogramming when memory is overcommitted.

---

## Seven-state model

```text
 [READY/SUSPEND] <--suspend/activate--> [READY] --dispatch--> [RUNNING]
       ^ event occurs                      ^ event occurs        | event wait
 [BLOCKED/SUSPEND] <--suspend/activate-- [BLOCKED] <-------------+
```

+ New → Ready/Suspend when memory is short

Note: Emphasise the two independent questions: "Is it in memory?" (suspend axis) and "Could it run?" (ready/blocked axis). Blocked/Suspend → Ready/Suspend happens when the event occurs while the process is still on disk.

---

## Linux states (`ps` STAT)

| Code | Meaning |
|---|---|
| **R** | running **or** ready (TASK_RUNNING) |
| **S** | interruptible sleep |
| **D** | uninterruptible sleep (disk I/O) |
| **T** / t | stopped (Ctrl-Z) / traced |
| **Z** | zombie |
| X | dead |

Note: Key fact: Linux does not separate Ready and Running. Ask: "Why does `kill -9` not remove a process in D state immediately?" Because signals are not delivered until it wakes.

---

## Process Control Block

- Kernel data structure = **the process** for the OS
- Stored in **kernel memory**, in the process table
- Linux: `struct task_struct`
- Queues are **linked lists of PCBs**
- Context switch: save to PCB₀, load from PCB₁

Note: Ask: "Why must the PCB be in kernel memory?" Because a user program could otherwise change its own priority or memory limits.

---

## PCB fields

| Group | Examples |
|---|---|
| Identification | PID, PPID, UID |
| State | Ready, Running, … |
| CPU context | **PC**, registers, SP, PSW |
| Scheduling | priority, queue pointers |
| Memory | base/limit, page table |
| Accounting / I/O | CPU time, open files, devices |

Note: Mnemonic for students: "I See CPU Scheduling Memory Accounts IO". Threads keep only PC, registers, stack and state in a TCB.

---

## Exam patterns

- Draw and explain the 5-state diagram (8–10 marks)
- Add suspend states; name the scheduler
- Which transition is impossible / caused by whom?
- Max processes in a state with *n* processes, *m* CPUs
- PCB contents; Linux states R, S, D, Z

Note: For a 10-mark answer: definition 1, diagram 3, states 3, transitions 3. Label every arrow or lose marks.

---

## Summary

- Process = program in execution
- 5 states, 6 labelled transitions
- No Waiting → Running, no Ready → Waiting
- Suspend states + medium-term scheduler
- Linux: R covers ready and running; Z = zombie
- PCB holds everything needed to resume

**Exercise:** 6 processes, dual-core CPU. Maximum in Running? Maximum in Ready while both cores are busy? Maximum in Waiting?

Note: Exercise answer: at most 2 running (one per core); with both cores busy, at most 6 − 2 = 4 ready; up to all 6 can be waiting (both cores idle). Bonus: a process blocked on disk I/O in Linux shows state D.
