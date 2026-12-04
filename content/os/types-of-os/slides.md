# Types of Operating Systems

**From punched-card batches to airbags and phones**

Operating Systems · Introduction

Note: Open with: "Your phone, an ATM, a car's airbag and a supercomputer all run an OS. Do they need the same one?" Collect answers, then say each has a different goal. About 40 minutes.

---

## Today's plan

1. Evolution: why each type appeared
2. Batch, multiprogramming, time-sharing
3. Multiprocessor and distributed
4. Real-time, embedded, mobile
5. The four "multi" terms
6. Numericals and exam patterns

Note: Promise one number per type: set-up saving, utilisation, response time, availability, schedulability.

---

## Evolution

```text
serial -> batch -> multiprogrammed -> time-sharing -> PC/network/
(no OS)   (monitor) batch (OS/360)    (CTSS, UNIX)    distributed/RT
 set-up    CPU idle   no interaction   response time
 problem   problem    problem          goal
```

Note: Each arrow fixes the previous type's weakness. Write the three problems on the board and keep them visible.

---

## Batch OS

- Similar jobs grouped; **no interaction**
- **Resident monitor** reads **JCL** cards
- Off-line I/O, then **spooling**
- 5 jobs × (10 run + 5 set-up) = **75 min**
- Batched, one set-up: 5 + 50 = **55 min**

Note: Today's descendants: cron, mainframe JCL, HPC queues (Slurm). Drawback: CPU idle while the single job does I/O.

---

## Multiprogramming

```text
| OS | job1 run | job2 wait I/O | job3 ready | job4 wait |
```

- Several jobs **in memory**; switch when one waits
- Goal: **maximise CPU utilisation**
- Needs memory mgmt, CPU scheduling, protection

$$U = 1 - p^{n}$$

Note: Ask: "With one CPU, how many jobs execute at one instant?" One. The others wait in memory.

---

## Worked example: RAM and utilisation

p = 0.8, OS 2 GB, each program 2 GB

| RAM | Programs | U |
|---|---|---|
| 8 GB | 3 | 1 − 0.8³ = **48.8%** |
| 16 GB | 7 | 1 − 0.8⁷ = **79.03%** |

Gain ≈ 30.2 points; diminishing returns after

Note: Ask the class to predict 24 GB before computing (11 programs, about 91.4%). The gain shrinks each time.

---

## Time-sharing (multitasking)

- Switch on I/O **or timer** (quantum)
- Goal: **minimise response time**, interaction
- Round robin, virtual memory, file system
- CTSS (MIT, 1961), MULTICS, UNIX

| | Multiprog. batch | Time-sharing |
|---|---|---|
| Objective | CPU use | response time |
| Commands | JCL | terminal |

Note: Stress that time-sharing is multiprogramming plus a timer and interaction.

---

## Worked example: quantum trade-off

20 users, switch s = 1 ms, worst wait = (n−1)(q+s)

| q | Worst wait | Overhead s/(q+s) |
|---|---|---|
| 50 ms | 969 ms | 1.96% |
| 10 ms | 209 ms | 9.09% |

Smaller q → faster response, more waste

Note: Ask: "What happens if q = 0.1 ms?" Overhead would be about 91%: the CPU mostly switches.

---

## Multiprocessor and clustered

- **Tightly coupled:** CPUs share memory, bus, clock
- **SMP:** all peers · **AMP:** master–slave
- Benefits: throughput, economy, graceful degradation
- N CPUs give **less than N×** speed-up
- **Clusters:** separate nodes, shared storage, high availability

Note: Multicore chips are SMP to the OS. Ask why speed-up is below N: contention and synchronisation.

---

## Distributed vs network OS

| | Network OS | Distributed OS |
|---|---|---|
| User sees | many machines | one system |
| Transparency | low | high |
| Examples | Windows Server, NetWare | Amoeba, Plan 9 |

Availability, 3 nodes at 99%: all needed **97.03%** · any one **99.9999%**

Note: Replication, not distribution alone, gives reliability. Series multiplies availabilities; parallel multiplies failure probabilities.

---

## Real-time OS

| | Hard | Soft |
|---|---|---|
| Missed deadline | failure | lower quality |
| Example | airbag, pacemaker, ABS | video, VoIP, games |

- Preemptive **priority** scheduling, **bounded latency**
- VxWorks, QNX, FreeRTOS, RTLinux

Note: Real-time means predictable, not merely fast. A slow system that always meets its deadline is real-time.

---

## Worked example: schedulability

EDF: U ≤ 1 · RM bound n(2^{1/n} − 1): n = 3 → **0.7798**

| Task set (C, T) | U | RM bound test |
|---|---|---|
| (1,4) (1,5) (2,10) | 0.65 | ≤ 0.7798 → schedulable |
| (1,4) (2,6) (3,12) | 0.8333 | inconclusive; RTA: R₃ = 10 ≤ 12 ✓ |

Note: Show the response-time iteration for task 3: 3, 6, 7, 9, 10, 10. Above the bound is not the same as unschedulable.

---

## Embedded and mobile

- **Embedded:** dedicated device, tiny memory, often RTOS
- Routers, washing machines, car ECUs, smart TVs
- **Mobile:** battery, touch, sensors, app sandbox
- Android (Linux kernel), iOS (XNU)
- Also: desktop, server, cloud/hypervisor OS

Note: Ask the class to list five embedded systems in the room. Projector, AC remote, phone charger controller, router, smart meter.

---

## The four "multi" terms

| Term | Key point |
|---|---|
| Multiprogramming | many jobs in memory, switch on I/O |
| Multitasking | + time slices, interaction |
| Multiprocessing | several CPUs, true parallelism |
| Multithreading | many threads inside one process |

Note: This table is asked in almost every viva. Have two students explain the difference between the first two aloud.

---

## Exam patterns

- Explain types with examples
- Batch vs multiprogramming vs time-sharing
- Four "multi" terms
- Hard vs soft real-time; network vs distributed
- Which OS for a given application?
- $1-p^n$, $(n-1)(q+s)$, U vs RM bound

Note: For "which OS" questions, identify the goal first: deadline, interaction, throughput or sharing.

---

## Summary

- Batch: no interaction, saves set-up
- Multiprogramming: CPU busy, $U = 1-p^n$
- Time-sharing: quantum, response time
- Distributed: one system image, replication
- Real-time: deadlines (hard/soft)
- Embedded, mobile: dedicated, low power

**Exercise:** 10 users, q = 20 ms, s = 2 ms. Worst wait and overhead?

Note: Exercise answer: worst wait = (10 − 1)(20 + 2) = 198 ms; overhead = 2/22 = 9.09%.
