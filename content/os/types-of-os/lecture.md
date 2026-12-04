# Types of Operating Systems

> **In one line:** Operating systems are classified by how they share the machine and what they promise: **batch** systems run queued jobs without interaction, **multiprogramming** keeps several jobs in memory so the CPU is never idle, **time-sharing** switches quickly so every user feels the machine is theirs, **real-time** systems guarantee deadlines, **distributed** systems make many computers look like one, and **embedded** systems run a dedicated device.
>
> **বাংলায়:** OS-এর প্রকারভেদ মূলত কীভাবে CPU ও অন্যান্য resource ভাগ করা হয় আর কী প্রতিশ্রুতি দেয় তার উপর নির্ভর করে: batch (লাইনে রাখা কাজ), multiprogramming (CPU যেন বসে না থাকে), time-sharing (প্রত্যেক user দ্রুত সাড়া পায়), real-time (deadline-এর নিশ্চয়তা), distributed (অনেক কম্পিউটার একটার মতো) আর embedded (নির্দিষ্ট যন্ত্রের জন্য)।

**Learning objectives.** After this lecture you can:

1. Describe each type of OS (batch, multiprogramming, time-sharing/multitasking, multiprocessor, distributed, network, real-time, embedded, mobile, clustered) with its goal, mechanism, pros, cons and examples.
2. Trace the historical evolution that led from one type to the next.
3. Distinguish the four "multi" terms: multiprogramming, multitasking, multiprocessing, multithreading.
4. Compute CPU utilisation with multiprogramming ($1-p^n$), time-sharing response time and overhead, batch set-up savings, distributed availability, and real-time schedulability.
5. Choose the right OS type for a given application, a common lecturer-exam question.

**Where it sits.** This follows the OS definition (goals: convenience vs efficiency) and the kernel topic. Each type is really a different balance of those goals. Later chapters supply the machinery each type depends on: CPU scheduling (time-sharing, real-time), memory management (multiprogramming), synchronisation (multiprocessor) and distributed systems.

## 1. Evolution at a glance

```text
 1940s-50s     1950s-60s          1960s               1960s-70s          1980s ->         1990s ->
 Serial    ->  Simple batch   ->  Multiprogrammed ->  Time-sharing  ->   PCs, network, -> mobile, embedded,
 processing    (resident          batch (OS/360)      (CTSS, MULTICS,    distributed,     cloud, clusters
 (no OS)       monitor, JCL)                          UNIX)              real-time
 problem:      problem: CPU       problem: no         goal: short        goal: sharing,
 set-up time   idle during I/O    interaction         response time      reliability
```

Each step solved the main weakness of the previous one: batch removed manual **set-up time**, multiprogramming removed **CPU idleness during I/O**, time-sharing removed the **lack of interaction**.

> **বাংলায়:** প্রতিটা নতুন ধরনের OS আগেরটার একটা দুর্বলতা দূর করেছে: batch সময় নষ্ট কমাল, multiprogramming CPU-র অলস সময় কমাল, time-sharing ব্যবহারকারীকে সরাসরি interaction দিল।

## 2. Batch operating systems

**Serial processing** (late 1940s–mid 1950s): the programmer booked the machine, loaded cards, ran one job, and debugged at the console. Two problems: **scheduling** (booked time wasted or exceeded) and **set-up time** (loading compiler, mounting tapes).

> **Key idea:** A **batch system** collects jobs with similar requirements into a **batch** and runs them one after another automatically under a **resident monitor**, with **no user interaction** during execution. The user submits a job (program + data + control cards) to an operator and collects the output later.

- The **resident monitor** stays in memory, reads the next job's **Job Control Language (JCL)** cards (`$JOB`, `$FTN`, `$LOAD`, `$RUN`, `$END`) and transfers control to it.
- **Off-line operation** and later **spooling** overlapped slow card reading and printing with computation.
- Hardware features needed: memory protection (protect the monitor), timer (stop runaway jobs), privileged instructions, interrupts.

```text
  +------------------------+
  | resident monitor       |  <- loads next job, interprets JCL
  +------------------------+
  | user program area      |  <- exactly one job at a time
  +------------------------+
```

**Worked example (set-up saving).** Five jobs, each runs 10 min and needs 5 min of set-up (load the FORTRAN compiler). Run separately: 5 × (10 + 5) = **75 min**. Batched as one FORTRAN batch, set-up is done once: 5 + 5 × 10 = **55 min**.

| Pros | Cons |
|---|---|
| Less set-up time and idle machine time | No interaction; debugging is slow (turnaround in hours) |
| Good for large, repetitive jobs (payroll, billing, bank statements) | CPU still idle while the one job does I/O |
| Simple | A job's errors are seen only after the whole batch |

Examples: IBM's FMS and IBSYS on the 7090/7094; today, batch processing survives as job schedulers (cron jobs, mainframe JCL, HPC queues such as Slurm).

> **বাংলায়:** Batch system-এ একই ধরনের কাজ একসাথে জমা করে কোনো user interaction ছাড়া একটার পর একটা চালানো হয়। Set-up সময় বাঁচে, কিন্তু I/O চলাকালীন CPU বসে থাকে।

## 3. Multiprogramming operating systems

> **Key idea:** **Multiprogramming** keeps **several jobs in main memory at the same time**. When the running job must wait (for I/O), the OS **switches the CPU to another job**, so the CPU always has something to execute. Goal: **maximise CPU utilisation**.

```text
  0     +-------------------+
        | operating system  |
        +-------------------+
        | job 1             |  <- running
        +-------------------+
        | job 2             |  <- waiting for disk
        +-------------------+
        | job 3             |  <- ready
        +-------------------+
  max   | job 4             |  <- waiting for printer
        +-------------------+
```

**What the OS needs:** job scheduling (which jobs to bring into memory), **memory management** (several resident jobs), **CPU scheduling** (which ready job runs), protection between jobs, and I/O routines with interrupts and DMA.

**CPU utilisation model.** If each job waits for I/O a fraction $p$ of the time, the probability all $n$ jobs wait simultaneously is $p^n$:

$$U = 1 - p^{n}$$

| n (p = 0.8) | 1 | 2 | 3 | 4 | 5 | 8 | 10 |
|---|---|---|---|---|---|---|---|
| U | 20% | 36% | 48.8% | 59.04% | 67.23% | 83.22% | 89.26% |

**Worked example (memory decides n).** A machine has 8 GB of RAM; the OS takes 2 GB and each user program 2 GB, with p = 0.8.
- Programs that fit: (8 − 2)/2 = **3** → U = 1 − 0.8³ = **48.8%**.
- Add 8 GB more (16 GB): (16 − 2)/2 = **7** programs → U = 1 − 0.8⁷ = **79.03%**.
- Gain: about **30.2 percentage points**. Each further upgrade gives less (diminishing returns).

| Pros | Cons |
|---|---|
| High CPU utilisation and throughput | Still no user interaction (multiprogrammed **batch**) |
| Shorter total time for a set of jobs | Needs memory management, scheduling, protection |
| | A job may wait long (no response-time guarantee) |

Example: **IBM OS/360** (1960s).

> **বাংলায়:** Multiprogramming-এ memory-তে একসাথে কয়েকটা job থাকে; একটা I/O-র জন্য অপেক্ষা করলে CPU আরেকটাকে চালায়। CPU utilisation ≈ 1 − pⁿ।

## 4. Time-sharing (multitasking) operating systems

> **Key idea:** **Time-sharing** is the logical extension of multiprogramming in which the CPU switches among jobs **so frequently** (time slice/quantum, typically a few to tens of milliseconds) that users can **interact** with each program while it runs. Goal: **minimise response time**. Each user has the illusion of a private machine.

- Uses **CPU scheduling** (typically round-robin with a timer interrupt), **virtual memory** (so more jobs fit), a **file system**, protection and synchronisation.
- Each user has at least one program in memory: a **process**.
- History: **CTSS** (MIT, 1961, Corbató), **MULTICS**, **UNIX** (1969); today every desktop and phone OS is time-shared.

| | Multiprogrammed batch | Time-sharing |
|---|---|---|
| Principal objective | Maximise CPU use | **Minimise response time** |
| Source of OS instructions | JCL cards submitted with the job | Commands typed at the terminal |
| Switch trigger | Job waits for I/O | I/O wait **or timer interrupt** (quantum expiry) |
| Interaction | None | Yes |

**Worked example (response time vs overhead).** 20 interactive users, round-robin quantum q, context-switch time s = 1 ms. A user who has just used the CPU waits for the other 19 users:

$$\text{worst wait} = (n-1)(q+s),\qquad \text{overhead} = \frac{s}{q+s}$$

| q | Worst wait | Switch overhead |
|---|---|---|
| 50 ms | 19 × 51 = **969 ms** | 1/51 = **1.96%** |
| 10 ms | 19 × 11 = **209 ms** | 1/11 = **9.09%** |

A **smaller quantum** improves response but **wastes more CPU on switching**: the classic time-sharing trade-off.

| Pros | Cons |
|---|---|
| Quick response, interaction | Context-switch overhead |
| Many users share one machine | Needs protection, security, more memory |
| Reduces CPU idle time | Reliability and data-communication issues |

> **বাংলায়:** Time-sharing-এ প্রতিটা process খুব ছোট সময় (quantum) CPU পায়, তাই সবাই মনে করে কম্পিউটারটা শুধু তার। Quantum ছোট করলে response দ্রুত হয় কিন্তু context switch-এ বেশি সময় নষ্ট হয়।

## 5. Multiprocessor (parallel) systems

A **multiprocessor (tightly coupled)** system has two or more CPUs sharing memory, bus and clock.

- **SMP (symmetric multiprocessing):** every CPU runs the OS and user processes as peers (Linux, Windows, macOS).
- **AMP (asymmetric):** a master CPU runs the OS and assigns work to slaves.
- Benefits: **throughput**, **economy of scale**, **reliability** (graceful degradation / fault tolerance). Note: $N$ CPUs give **less than** $N\times$ speed-up because of contention and synchronisation overhead.
- **Multicore** = several cores on one chip; to the OS each core looks like a CPU.

**Clustered systems** (loosely coupled): independent computers sharing storage over a LAN, for **high availability** (one node takes over if another fails) and high-performance computing.

## 6. Distributed and network operating systems

> **Key idea:** A **distributed operating system** manages a collection of **independent, networked computers** (no shared memory or clock) and makes them appear to users as a **single coherent system**: users access remote resources the same way as local ones (**transparency**).

| | Network OS | Distributed OS |
|---|---|---|
| User's view | Is aware of multiple machines; logs in remotely, copies files explicitly | Sees one system; location of resources is hidden |
| Each node runs | Its own full OS | One OS image spread over nodes (or co-operating kernels) |
| Examples | Windows Server, Novell NetWare, Linux with NFS/Samba | Amoeba, Plan 9, LOCUS; today's ideas in cluster/cloud OSs |

**Reasons for distributed systems:** resource sharing, computation speed-up (load sharing), **reliability**, communication.

**Worked example (availability).** Each node is up 99% of the time, independently.
- If a service needs **all 3** nodes (series): $0.99^3 = 0.970299$ (≈ 97.03%).
- If it is **replicated** on 3 nodes and any one suffices (parallel): $1-(0.01)^3 = 0.999999$ ("six nines").
Replication, not mere distribution, gives reliability.

| Pros | Cons |
|---|---|
| Resource sharing, scalability | Complex software, harder security |
| Speed-up by load sharing | Network failures, latency |
| Reliability via replication | Consistency of shared data, no global clock |

> **বাংলায়:** Distributed OS অনেকগুলো আলাদা কম্পিউটারকে ব্যবহারকারীর কাছে একটা সিস্টেম হিসেবে দেখায়। Network OS-এ ব্যবহারকারী জানে যে মেশিন আলাদা আলাদা। Replication করলে reliability অনেক বেড়ে যায়।

## 7. Real-time operating systems (RTOS)

> **Key idea:** A **real-time system** has **well-defined, fixed time constraints**: processing **must** be done within the deadline or the system fails. Correctness depends on the **result and on the time** it is produced.

| | **Hard real-time** | **Soft real-time** |
|---|---|---|
| Deadline miss | System **failure** (possibly catastrophic) | Degraded quality, tolerable |
| Guarantee | Every critical task meets its deadline | Critical tasks get priority over others |
| Examples | Airbag controller, pacemaker, anti-lock brakes, industrial robot, missile guidance | Video streaming, online games, VoIP, multimedia |
| Typical features | Bounded latency, preemptive priority scheduling, little or no virtual memory or disk | Priority scheduling inside a general OS (Linux `SCHED_FIFO`) |

(*Firm* real-time: an occasional miss is tolerated, but a late result is worthless, e.g. a frame in a live video.)

**RTOS features:** preemptive **priority-based** scheduling, **bounded interrupt and dispatch latency**, priority-inheritance protocols, small footprint, deterministic behaviour. Examples: **VxWorks**, **QNX**, **FreeRTOS**, RTLinux, Zephyr.

**Worked example (schedulability).** Periodic tasks $(C_i, T_i)$ with execution time $C$ and period (= deadline) $T$. Utilisation $U = \sum C_i/T_i$.

- **EDF** (earliest deadline first) schedules the set iff $U \le 1$.
- **Rate-monotonic (RM)** is guaranteed if $U \le n(2^{1/n}-1)$: 1.0 (n=1), 0.8284 (n=2), **0.7798 (n=3)**, 0.7568 (n=4), → ln 2 ≈ 0.6931 as $n\to\infty$.

Set A = (1,4), (1,5), (2,10): $U = 0.25 + 0.2 + 0.2 = \mathbf{0.65} \le 0.7798$ → **RM-schedulable**.
Set B = (1,4), (2,6), (3,12): $U = 0.25 + 0.3333 + 0.25 = \mathbf{0.8333} > 0.7798$ → the RM bound is **inconclusive** (EDF works since U ≤ 1). Exact response-time analysis for the lowest-priority task: $R = 3 \to 6 \to 7 \to 9 \to 10 \to 10$, and $10 \le 12$, so RM also meets every deadline.

> **বাংলায়:** Real-time OS-এ ফলাফল সঠিক হওয়ার পাশাপাশি সময়মতো হওয়াও জরুরি। Hard real-time-এ deadline মিস মানে ব্যর্থতা (যেমন airbag), soft real-time-এ মান একটু খারাপ হয় (যেমন video)।

## 8. Embedded, mobile and other types

- **Embedded OS:** runs inside a dedicated device (microwave, washing machine, router, car ECU, smart TV). Limited memory and power, little or no user interface, often real-time. Examples: FreeRTOS, embedded Linux, Zephyr, VxWorks.
- **Mobile (handheld) OS:** phones and tablets; focus on battery, touch UI, sensors, app sandboxing. Examples: Android (Linux kernel), iOS (XNU).
- **Desktop / personal OS:** single user, convenience first: Windows, macOS, Linux desktops.
- **Server OS:** many clients, throughput and reliability: Linux, Windows Server.
- **Cloud OS / hypervisors:** manage virtual machines across data centres (VMware ESXi, Xen, KVM; OpenStack-style platforms).
- **Single-user vs multi-user**, **single-tasking vs multitasking:** MS-DOS was single-user single-tasking; UNIX is multi-user multitasking.

## 9. The four "multi" terms (favourite viva question)

| Term | Meaning | Needs | Example |
|---|---|---|---|
| **Multiprogramming** | Several programs in memory; CPU switches when one waits for I/O | One CPU | OS/360 |
| **Multitasking** (time-sharing) | Multiprogramming + time slices, so tasks *appear* to run together and users interact | One CPU + timer | Windows, Linux desktop |
| **Multiprocessing** | Two or more CPUs/cores run processes **truly in parallel** | Several CPUs | SMP servers |
| **Multithreading** | One process has several threads of execution sharing its memory | Thread support | Web browser, web server |

## 10. Master comparison

| Type | Main goal | Interaction | Key mechanism | Example |
|---|---|---|---|---|
| Batch | Reduce set-up time, throughput | None | Resident monitor, JCL, spooling | IBSYS, mainframe JCL |
| Multiprogramming | Max CPU utilisation | None (batch) | Several jobs in memory, switch on I/O | OS/360 |
| Time-sharing | Min response time | Yes | Quantum, timer, round robin, virtual memory | CTSS, UNIX, Linux |
| Multiprocessor | Throughput, reliability | Any | SMP/AMP, shared memory | Linux SMP |
| Distributed | Sharing, transparency, reliability | Yes | Message passing, replication | Amoeba, Plan 9 |
| Network | Remote resource access | Yes | Remote login, file sharing protocols | Windows Server, NetWare |
| Real-time | Meet deadlines | Event-driven | Preemptive priority, bounded latency | VxWorks, QNX, FreeRTOS |
| Embedded | Dedicated function, low resources | Minimal | Small footprint, often RTOS | Router firmware, car ECU |
| Mobile | Battery, touch, apps | Yes | Power management, sandboxing | Android, iOS |

> **বাংলায়:** পরীক্ষায় "কোন application-এর জন্য কোন OS" জিজ্ঞেস করলে লক্ষ্য দেখে উত্তর দাও: deadline থাকলে real-time, অনেক user interaction থাকলে time-sharing, বড় পুনরাবৃত্ত কাজ হলে batch, একাধিক কম্পিউটার হলে distributed।

## 11. Exam variants you must be able to solve

| Asked | What to write |
|---|---|
| "Explain types of OS with examples" | Sections 2–8, each with goal, mechanism, one pro/con, example |
| "Batch vs multiprogramming vs time-sharing" | Table of Section 4 + Section 10 |
| "Multiprogramming vs multitasking vs multiprocessing vs multithreading" | Section 9 table |
| "Hard vs soft real-time" | Section 7 table with examples |
| "Network OS vs distributed OS" | Section 6 table |
| "Which OS for: airbag / bank statements / university server / phone?" | Real-time / batch / time-sharing multi-user / mobile |
| "CPU utilisation with n programs" | $1-p^n$ |
| "Response time and overhead for n users and quantum q" | $(n-1)(q+s)$ and $s/(q+s)$ |
| "Is the task set schedulable?" | $U$ vs 1 (EDF) and $n(2^{1/n}-1)$ (RM) |

## 12. Common mistakes

- Saying multiprogramming means "running programs at the same time". With one CPU only **one** runs at any instant; the rest wait in memory.
- Treating multiprogramming and multiprocessing as synonyms.
- Calling every fast system "real-time". Real-time is about **guaranteed deadlines**, not raw speed.
- Saying "U is above the RM bound, so the set is not schedulable". Above the bound the test is **inconclusive**; only $U > 1$ makes the set impossible to schedule.
- Confusing network OS (machines visible) with distributed OS (machines hidden).
- Forgetting that time-sharing switches on the **timer**, not only on I/O.
- Writing $p^n$ instead of $1-p^n$ for utilisation.

## 13. Viva quick answers

- **Why was batch processing introduced?** To cut set-up and scheduling time by grouping similar jobs under a resident monitor.
- **Main drawback of batch?** No interaction; CPU idle during I/O.
- **Goal of multiprogramming?** Maximise CPU utilisation.
- **Goal of time-sharing?** Minimise response time.
- **Multiprogramming vs multitasking?** Multitasking adds time slices (timer-driven switching) and interaction.
- **First time-sharing system?** CTSS at MIT (1961).
- **Hard vs soft real-time example?** Airbag/pacemaker vs video streaming.
- **Can a general-purpose OS be hard real-time?** Not normally; unbounded latencies (virtual memory, disk) make guarantees hard.
- **Network vs distributed OS?** Network: user knows the machines; distributed: transparency, one system image.
- **SMP vs AMP?** All CPUs peers vs master–slave.
- **Which type is Android?** Mobile, multitasking, built on the monolithic Linux kernel.
- **Why does more RAM raise CPU utilisation?** More programs fit, so $n$ rises in $1-p^n$.

## Summary

- **Batch:** jobs grouped, no interaction, resident monitor; saves set-up time (75 → 55 min in the example).
- **Multiprogramming:** many jobs in memory, switch on I/O; $U = 1-p^n$ (48.8% → 79.03% when RAM doubles).
- **Time-sharing:** quantum + timer, interactive; smaller q = better response, more overhead (969 ms/1.96% vs 209 ms/9.09%).
- **Multiprocessor/clustered:** several CPUs or nodes for throughput and availability.
- **Distributed:** many machines appear as one; replication gives reliability (0.999999 vs 0.970299).
- **Real-time:** hard vs soft deadlines; EDF iff U ≤ 1; RM bound $n(2^{1/n}-1)$.
- **Embedded and mobile:** dedicated, resource-limited, often real-time; battery and touch focus.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter 1 (multiprogramming and multitasking, multiprocessor and clustered systems, computing environments) and chapter on real-time CPU scheduling; Stallings, *Operating Systems*, section 2.2 "The evolution of operating systems"; Tanenbaum & Bos, *Modern Operating Systems*, sections 1.2 "History" and 1.4 "The operating system zoo".
