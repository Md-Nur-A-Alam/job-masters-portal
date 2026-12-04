# OS Definition, Goals & Architecture

**The software that turns bare hardware into a usable, shared machine**

Operating Systems · Introduction

Note: Open by asking: "When you double-click a file, how many pieces of hardware are involved, and who coordinates them?" Let two students answer, then say: the operating system. Plan: about 40 minutes, last 5 for the exercise.

---

## Today's plan

1. What an OS is: three textbook definitions
2. Four roles: allocator, control program, government, extended machine
3. Goals of an OS
4. The two architecture figures
5. Components and services
6. A worked efficiency example, exam patterns

Note: Tell students that "define OS + draw the figure" appears in almost every written test. By the end they should be able to draw both figures from memory.

---

## Definition

An OS is system software that

- **manages** the hardware (CPU, memory, storage, I/O)
- provides a **basis/services** for application programs
- acts as an **intermediary** between user and hardware

Examples: Windows, Linux, macOS, Android, FreeRTOS

Note: Write the three bold words on the board. Any definition that has all three earns full marks. Mention Silberschatz (intermediary), Tanenbaum (extended machine + resource manager) and Stallings (controls execution, interface).

---

## Role 1: Resource allocator

| Resource | Shared in |
|---|---|
| CPU | **time** (time slices) |
| Memory | **space** (partitions/pages) |
| Disk | space (blocks) and time (requests) |
| Printer | time (job by job) |

Decides **who gets what, when, how long**: efficiently and fairly

Note: Ask the class to classify the network link: time or space? (Time, packets take turns; bandwidth can also be divided.) This introduces multiplexing.

---

## Role 2 and 3: Control program, government

- **Control program:** manages execution of user programs to prevent **errors and improper use**
- Example: timer stops an infinite loop; memory protection stops overwriting
- **Government:** does **no useful work itself**
- It provides the **environment** and enforces the **rules**

Note: The government analogy is a favourite viva question. Stress "performs no useful function by itself".

---

## Role 4: Extended machine

| Hardware | Abstraction |
|---|---|
| Disk sectors, registers | Files, directories |
| CPU, interrupts | Processes, threads |
| Physical RAM | Virtual address spaces |
| NIC frames | Sockets |

Top-down = extended machine · Bottom-up = resource manager

Note: Ask: "Who has ever programmed a disk controller directly?" Nobody. That is the extended machine at work.

---

## Goals of an OS

- **Convenience:** easy to use (GUI, shell)
- **Efficiency:** high utilisation, throughput
- **Ability to evolve:** new hardware, fixes, features
- Reliability, protection & security
- Fairness, responsiveness, portability

> Convenience vs efficiency can **conflict**

Note: Give the conflict example: animated GUI costs CPU and RAM. Historically efficiency first; on phones, convenience first.

---

## Figure 1: Abstract view

```text
  user1   user2   user3  ...  usern
    |       |       |           |
 [ compiler | editor | browser | DB ]
 [   system & application programs  ]
 [        operating system          ]
 [  hardware: CPU memory I/O disk   ]
```

Four components: **hardware, OS, programs, users**

Note: Draw it on the board live, bottom-up. Ask a student to say what is wrong if the OS box is drawn above the programs.

---

## Figure 2: Layered architecture

```text
 Users
 Applications                 | user
 System programs + libraries  | mode
 ====== system-call interface ======
 Kernel: process | memory | file
         I/O + drivers | protection | net
 Hardware
```

Note: Emphasise the double line: the system-call interface is the only legal door into kernel mode. Shell and GUI are above it.

---

## Components of an OS

| Component | Key activities |
|---|---|
| Process mgmt | create, schedule, sync, IPC, deadlock |
| Memory mgmt | track, allocate, free, virtual memory |
| File mgmt | files, directories, access control |
| Storage mgmt | free space, allocation, disk scheduling |
| I/O mgmt | drivers, buffering, caching, spooling |
| Protection, networking, UI | access control, sockets, shell/GUI |

Note: For a 10-mark answer students must write activities, not just names. Program is passive, process is active.

---

## What is "the OS"?

- **Kernel:** the one program running at all times (kernel mode)
- **System programs:** shell, `ls`, compilers (user mode)
- **Applications:** browser, Word (user mode)
- Boot: firmware **bootstrap** → loads kernel → `init`/`systemd`
- Modern OS is **interrupt-driven**

Note: Narrow sense: OS = kernel. Broad sense: kernel + system programs + middleware. Ask: "Is the browser part of Windows?" (The antitrust case.)

---

## Worked example: overlap

Jobs A, B: CPU 5 → I/O 15 → CPU 5 (ms)

| Mode | Total time | CPU busy | Utilisation |
|---|---|---|---|
| Serial | 50 ms | 20 ms | **40%** |
| OS overlaps | 30 ms | 20 ms | **66.7%** |

Note: Draw the timeline: A 0–5, B 5–10, idle 10–20, A 20–25, B 25–30. Ask: "Where did the 20 ms saving come from?" From running B's CPU burst during A's I/O.

---

## The general formula

I/O-wait fraction $p$, $n$ programs in memory:

$$U \approx 1 - p^{n}$$

| n (p = 0.8) | 1 | 2 | 4 | 10 |
|---|---|---|---|---|
| U | 20% | 36% | 59.04% | 89.26% |

Note: Warn: p^n is the probability the CPU is idle, not the utilisation. This is the bridge to the next topic, types of OS (multiprogramming).

---

## Exam patterns

- Define OS; why resource allocator / control program?
- Draw the abstract view (four components)
- Draw and explain the OS architecture
- Goals of OS with examples
- Components and their activities
- Program vs process; kernel vs OS

Note: Remind students: a figure plus three lines of explanation beats a page of text with no figure.

---

## Common mistakes

- Vague definition ("software that runs a computer")
- OS box drawn above applications
- Shell/GUI called the kernel
- Goals listed with no meaning or example
- Protection vs security mixed up
- $p^n$ reported as utilisation

Note: Ask the class to correct each mistake aloud. Quick and memorable.

---

## Summary

- OS = **manager + service provider + intermediary**
- Roles: allocator, control program, government, extended machine
- Goals: convenience, efficiency, ability to evolve (+ more)
- Two figures; system-call interface splits user/kernel mode
- Overlap raises CPU use: $1-p^n$

**Exercise:** Each program waits for I/O 60% of the time. Utilisation with 3 programs?

Note: Exercise answer: U = 1 − 0.6³ = 1 − 0.216 = 0.784 = 78.4%. Follow-up: with 1 program it is 40%.
