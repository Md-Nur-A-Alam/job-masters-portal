# OS Definition, Goals & Architecture Figure

> **In one line:** An operating system is the layer of software that sits between the hardware and every user program: it **manages** the machine's resources fairly and efficiently, **controls** programs so they cannot harm one another, and **presents** a cleaner, easier "extended machine" than the bare hardware.
>
> **বাংলায়:** Operating system হলো hardware আর user program-এর মাঝখানের একটা স্তর। এটা CPU, memory, disk-এর মতো resource ভাগ করে দেয়, প্রোগ্রামগুলোকে নিয়ন্ত্রণে রাখে, আর জটিল hardware-কে ব্যবহারকারীর জন্য সহজ করে উপস্থাপন করে।

**Learning objectives.** After this lecture you can:

1. Write a precise, exam-quality definition of an operating system and quote the standard textbook viewpoints.
2. Explain the OS as **resource allocator**, **control program** and **government/governor**, and as an **extended (abstract) machine**.
3. List and justify the goals of an OS (convenience, efficiency, ability to evolve, plus reliability, security and fairness).
4. Draw, from memory, the **four-component figure** of a computer system and the **layered architecture figure** of a modern OS.
5. Name the major OS components (process, memory, file, I/O, storage, protection, networking, user interface) and what each one does.
6. Distinguish the kernel, system programs and application programs, and answer the common viva traps.

**Where it sits.** This is the first topic of any OS course. Everything later expands one box of the architecture figure: the *kernel* and *dual-mode operation* (next topic), *kernel structures* (monolithic vs microkernel), the *types of OS* (batch, time-sharing, real-time…), *system calls*, and then the big managers: process/CPU scheduling, memory management, file systems and I/O.

## 1. What is an operating system?

There is no single "official" definition, so examiners accept any precise one that mentions **hardware management**, **service to programs/users** and the **intermediary** role. Three textbook viewpoints are worth knowing by author:

| Book | Viewpoint (paraphrased) |
|---|---|
| Silberschatz, Galvin & Gagne | A program that **manages the computer's hardware**, provides a **basis for application programs**, and **acts as an intermediary** between the user and the hardware. |
| Tanenbaum & Bos | Software that does two unrelated jobs: it gives programmers a clean **extended machine** (top-down view) and it is a **resource manager** that shares the hardware among competing programs (bottom-up view). |
| Stallings | A program that **controls the execution of application programs** and acts as an **interface** between applications and hardware. |

A model answer for a 2-mark "Define OS":

> **Key idea:** An operating system is a collection of system software that manages the hardware resources of a computer (CPU, memory, storage and I/O devices), provides common services to application programs, and acts as an intermediary between users and the hardware so that programs can run **conveniently, efficiently and safely**.

Examples: Windows, Linux, macOS, Android, iOS, FreeRTOS, z/OS.

> **বাংলায়:** সংজ্ঞা লিখতে গেলে তিনটা শব্দ অবশ্যই রাখবে: resource manage করে, program-কে service দেয়, আর user ও hardware-এর মাঝে intermediary হিসেবে কাজ করে।

## 2. Four roles of an OS (the "views")

### 2.1 User view vs system view

- **User view:** depends on the machine. A laptop user wants *ease of use* and responsiveness; a mainframe/server user wants *fair sharing* and throughput; an embedded device (a washing machine controller) has almost no user view at all.
- **System view:** the OS is the program most intimately involved with the hardware, so it is seen as a **resource allocator** and a **control program**.

### 2.2 OS as a resource allocator (resource manager)

A computer has finite resources: CPU time, memory space, storage space, I/O devices, network bandwidth. Many programs and users ask for them at the same time, often in conflict. The OS decides **who gets what, when and for how long**, aiming for efficient *and* fair use. Two forms of sharing:

| Sharing in | Meaning | Example |
|---|---|---|
| **Time** (multiplexing in time) | Resource used by one, then another | CPU time-slices, one printer used job by job |
| **Space** (multiplexing in space) | Resource divided into parts used at once | Main memory split among processes, disk blocks |

### 2.3 OS as a control program

A **control program** manages the execution of user programs to **prevent errors and improper use** of the computer. It is especially concerned with operating and controlling I/O devices. Examples: stopping a program from overwriting another program's memory, killing an infinite loop with the timer, refusing direct disk access by an ordinary program.

### 2.4 OS as a government (the "governor")

Silberschatz compares the OS to a **government**: like a government, *it performs no useful function by itself*. It simply provides an **environment** within which other programs can do useful work, and it sets and enforces the rules (policies) about who may use which resource. This is what syllabi call "OS as governor".

### 2.5 OS as an extended (virtual/abstract) machine

Hardware is ugly: a disk is really sectors, tracks, controller registers and timing. The OS hides this behind clean **abstractions**:

| Raw hardware | Abstraction offered by the OS |
|---|---|
| Disk sectors and controller registers | **Files** and directories |
| CPU + registers + interrupts | **Processes** and threads |
| Physical RAM | **Address spaces** (virtual memory) |
| Network card frames | **Sockets** and connections |

> **Key idea:** "Resource manager" is the *bottom-up* view (sharing hardware); "extended machine" is the *top-down* view (hiding hardware). A complete answer mentions both.
>
> **বাংলায়:** নিচ থেকে দেখলে OS একটা resource manager, উপর থেকে দেখলে এটা একটা extended machine যা hardware-এর জটিলতা লুকিয়ে file, process-এর মতো সহজ ধারণা দেয়। Government-এর মতো, OS নিজে কোনো কাজ করে না, শুধু কাজ করার পরিবেশ ও নিয়ম তৈরি করে।

## 3. Goals (objectives) of an operating system

Stallings names three classic objectives; the rest are expected in a 10-mark answer.

| Goal | Meaning | Example mechanism |
|---|---|---|
| **Convenience** (primary for PCs/phones) | Make the computer easy to use | GUI, shell, file abstraction |
| **Efficiency** (primary for servers/mainframes) | Use hardware resources well: high CPU utilisation and throughput | Multiprogramming, caching, scheduling |
| **Ability to evolve** | Allow new hardware, services and fixes without breaking old programs | Modular design, device drivers, updates |
| Reliability / robustness | Keep running despite faulty programs or devices | Protection, error detection |
| Protection & security | Control access; defend against attacks | Dual mode, permissions, authentication |
| Fairness | No process should starve | Fair-share scheduling, ageing |
| Responsiveness | Short response time for interactive users | Time-sharing, priority to I/O-bound jobs |
| Portability | Run on many hardware platforms | Hardware abstraction layer |

Convenience and efficiency sometimes **conflict**: a rich animated GUI is convenient but costs CPU and memory. Historically, efficiency mattered most (machines were expensive and people were cheap); today, for personal devices, convenience dominates.

> **বাংলায়:** OS-এর প্রধান লক্ষ্য তিনটা: convenience (সহজ ব্যবহার), efficiency (hardware-এর সর্বোচ্চ ব্যবহার) এবং ability to evolve (নতুন hardware/feature সহজে যোগ করা)। কখনো কখনো convenience আর efficiency একে অপরের বিপরীতে যায়।

## 4. The architecture figure

### 4.1 The four components of a computer system (Silberschatz)

This is the figure examiners ask for when they say "draw the abstract view of a computer system".

```text
     +--------+   +--------+   +--------+         +--------+
     | user 1 |   | user 2 |   | user 3 |   ...   | user n |
     +---+----+   +---+----+   +---+----+         +---+----+
         |            |            |                  |
  +------v------------v------------v------------------v------+
  |   compiler    assembler    text editor    ...   database |
  |              system and application programs             |
  +----------------------------+-----------------------------+
                               |
  +----------------------------v-----------------------------+
  |                     operating system                     |
  +----------------------------+-----------------------------+
                               |
  +----------------------------v-----------------------------+
  |                    computer hardware                     |
  |        CPU     memory     I/O devices    storage         |
  +----------------------------------------------------------+
```

The four components are **hardware**, **operating system**, **application (and system) programs** and **users**. The OS sits directly on the hardware and coordinates its use among the programs of the various users.

### 4.2 Layered view of a modern OS

A more detailed figure (use this for "architecture of an OS" or "draw the OS structure"):

```text
  +------------------------------------------------------------+
  |  Users                                                     |
  +------------------------------------------------------------+
  |  Application programs (browser, editor, game, database)    |  user
  +------------------------------------------------------------+  mode
  |  System programs / utilities: shell (CLI), GUI, compilers, |
  |  loaders, file managers;  libraries (libc, Win32 API)      |
  +==================== system-call interface =================+  ---------
  |  KERNEL                                                    |
  |  +-----------+ +-----------+ +-----------+ +-------------+ |  kernel
  |  | process & | | memory    | | file      | | I/O subsys. | |  mode
  |  | CPU sched.| | manager   | | system    | | + drivers   | |
  |  +-----------+ +-----------+ +-----------+ +-------------+ |
  |  protection & security  |  networking  |  interrupt hdlr.  |
  +------------------------------------------------------------+
  |  Hardware: CPU, memory, disks, terminals, network, timers  |
  +------------------------------------------------------------+
```

Points to say while drawing:

1. The **system-call interface** is the only legal door from user mode into the kernel.
2. Everything above the double line runs in **user mode**; the kernel runs in **kernel (supervisor) mode**.
3. **Device drivers** are the part of the kernel that knows the details of a specific controller.
4. The shell and GUI are *system programs*, not the kernel itself.

> **বাংলায়:** পরীক্ষায় দুটো figure আঁকতে পারতে হবে: চার স্তরের (users, programs, OS, hardware) এবং বিস্তারিত layered figure যেখানে system-call interface দিয়ে user mode আর kernel mode আলাদা করা থাকে।

## 5. Components of an operating system

Every general-purpose OS has these managers. A 10-mark question usually wants each component plus its **activities**.

| Component | Responsibilities (activities) |
|---|---|
| **Process management** | Create/delete processes, suspend/resume, schedule CPU, provide synchronisation, inter-process communication and deadlock handling |
| **Main-memory management** | Track which parts of memory are used and by whom, decide which processes to load, allocate/free space, virtual memory |
| **File management** | Create/delete files and directories, map files onto storage, backup, access control |
| **Secondary-storage (mass-storage) management** | Free-space management, storage allocation, **disk scheduling**, partitioning |
| **I/O system management** | Hide device peculiarities; buffering, caching, spooling; general device-driver interface; drivers for specific devices |
| **Protection and security** | Control access of processes/users to resources (protection); defend against internal/external attacks (security); user IDs |
| **Networking** | Protocol stacks, sockets, distributed file access |
| **User interface / command interpreter** | CLI (shell), GUI, touch interface, batch interface |

**Process** vs **program:** a program is a *passive* entity (a file on disk); a process is an *active* entity (a program in execution, with a program counter and resources). The process is the unit of work in an OS.

### 5.1 OS services (from the user's and the system's side)

| Helpful to the **user** | Keeping the **system** efficient |
|---|---|
| User interface | Resource allocation |
| Program execution | Accounting (logging) |
| I/O operations | Protection and security |
| File-system manipulation | |
| Communication (shared memory, message passing) | |
| Error detection | |

> **বাংলায়:** OS-এর component মানে এর ভেতরের বড় বড় manager: process, memory, file, storage, I/O, protection, networking আর user interface। প্রতিটার কাজ (activities) লিখতে পারলে ১০ নম্বরের প্রশ্নে পুরো নম্বর পাওয়া যায়।

## 6. What exactly is "the OS"? Kernel, system programs, applications

| Part | Runs in | Example | Is it "the OS"? |
|---|---|---|---|
| **Kernel** | Kernel mode | Linux kernel, `ntoskrnl.exe` | Yes: "the one program running at all times" |
| **System programs** | User mode | `ls`, shell, Task Manager, compilers | Shipped with the OS; associated with it |
| **Middleware** | User mode | Android's runtime, graphics frameworks | Part of mobile OS distributions |
| **Application programs** | User mode | Chrome, MS Word, a game | No |

In the narrow sense, the OS **is** the kernel. In the broad (commercial) sense it is the kernel plus system programs plus middleware: this is why the US v. Microsoft antitrust case argued about whether a web browser belonged to the OS.

**Firmware and bootstrap.** At power-on the CPU runs a small **bootstrap program** stored in firmware (ROM/EEPROM, BIOS/UEFI). It initialises the hardware, locates the kernel on disk, loads it into memory and jumps to it. The kernel then starts system daemons (`init`/`systemd` in Linux) and waits for **events**: hardware interrupts or software traps (system calls, exceptions). A modern OS is therefore **interrupt-driven**.

> **বাংলায়:** সরু অর্থে OS মানে শুধু kernel, যা সারাক্ষণ চলে। চওড়া অর্থে kernel-এর সাথে shell, utility, middleware সবই OS-এর অংশ। কম্পিউটার চালু হলে firmware-এর bootstrap program kernel-কে memory-তে load করে।

## 7. Worked example: why an OS improves efficiency

**Problem.** Two jobs A and B each run: CPU 5 ms → I/O 15 ms → CPU 5 ms. Each uses its own I/O device. Compare CPU utilisation when (a) the jobs run one after the other with no OS overlap, and (b) the OS switches the CPU to the other job whenever one starts I/O.

**(a) Serial (uniprogramming).** Each job takes 5 + 15 + 5 = 25 ms. Total = 50 ms. CPU busy = 4 × 5 = 20 ms.
Utilisation = 20 / 50 = **40%**.

**(b) Overlapped (the OS as resource allocator).**

```text
time (ms)  0     5     10    15    20    25    30
CPU        | A   | B   | idle      | A   | B   |
I/O dev A        |<----- A I/O (5-20) ---->|
I/O dev B              |<----- B I/O (10-25) ---->|
```

A computes 0–5, B computes 5–10; A's I/O ends at 20, so A computes 20–25; B's I/O ends at 25, so B computes 25–30. Total = **30 ms**, CPU busy = 20 ms.
Utilisation = 20 / 30 = **66.7%** (and both jobs finish 20 ms sooner).

**Generalisation.** If a process waits for I/O a fraction $p$ of its time, then with $n$ independent processes in memory the probability that *all* are waiting is $p^n$, so

$$\text{CPU utilisation} \approx 1 - p^{n}.$$

With $p = 0.8$: $n=1 \Rightarrow 20\%$, $n=2 \Rightarrow 36\%$, $n=4 \Rightarrow 59.04\%$, $n=10 \Rightarrow 89.26\%$.

**Self-check:** utilisation with overlap can never exceed 100%, and for $n=1$ the formula must give $1-p$ (here 20%, matching a job that computes 10 ms and waits 40 ms).

> **বাংলায়:** একটা job I/O-র জন্য অপেক্ষা করলে OS অন্য job-কে CPU দিয়ে দেয়, ফলে CPU কম বসে থাকে। এটাই "efficiency" goal-এর বাস্তব উদাহরণ।

## 8. Exam variants you must be able to solve

| Asked | What to write |
|---|---|
| "Define OS. Why is it called a resource manager / control program?" | Definition from Section 1 + roles from Section 2 with one example each |
| "Draw the abstract view of a computer system" | Four-component figure (Section 4.1), label all four |
| "Draw and explain the architecture/structure of an OS" | Layered figure (4.2), explain system-call interface and modes |
| "What are the goals/objectives of an OS?" | Convenience, efficiency, ability to evolve + 3 more with mechanisms |
| "List the components of an OS and their functions" | Table of Section 5 |
| "Explain 'the OS is like a government'" | Provides environment; no useful work itself; sets and enforces policies |
| "Program vs process" / "kernel vs OS" | Passive vs active; narrow vs broad OS |
| "Compute CPU utilisation with n programs" | $1-p^n$ or a timeline like Section 7 |

## 9. Common mistakes

- Defining the OS only as "software that runs the computer": too vague, no resource or intermediary idea.
- Drawing the OS **above** the application programs, or forgetting the users box.
- Calling the shell or the GUI "the kernel". They are system programs running in user mode.
- Listing goals with no explanation. Each goal needs one line of meaning and one example mechanism.
- Saying convenience and efficiency always agree.
- Confusing **protection** (internal access control) with **security** (defence against attacks).
- Writing $p^n$ as the utilisation; $p^n$ is the probability that the CPU is **idle**.

## 10. Viva quick answers

- **What is an OS in one sentence?** System software that manages hardware resources and provides services and an environment for programs, acting as an intermediary between user and hardware.
- **Why "resource allocator"?** It decides which program gets the CPU, memory, files and devices, resolving conflicting requests efficiently and fairly.
- **Why "control program"?** It controls program execution and I/O to prevent errors and misuse.
- **Why compare it with a government?** It does no useful work itself; it provides the environment and rules within which programs work.
- **The two Tanenbaum views?** Extended machine (top-down) and resource manager (bottom-up).
- **Three Stallings objectives?** Convenience, efficiency, ability to evolve.
- **Which program runs at all times?** The kernel.
- **Is a compiler part of the OS?** It is a system program shipped with or for the OS, not part of the kernel.
- **What starts the OS?** The bootstrap program in firmware (BIOS/UEFI) loads the kernel.
- **Why is a modern OS called interrupt-driven?** It sits idle until an interrupt or trap (system call, exception) signals that work is needed.
- **Time vs space multiplexing?** CPU is shared in time; memory is shared in space.

## Summary

- An OS **manages hardware**, **serves programs** and **acts as an intermediary** between users and hardware.
- Roles: **resource allocator**, **control program**, **government/governor**, **extended machine**.
- Goals: **convenience, efficiency, ability to evolve**, plus reliability, security, fairness, responsiveness.
- Figures: four components (users, programs, OS, hardware) and the layered figure split by the **system-call interface** into user mode and kernel mode.
- Components: process, memory, file, storage, I/O, protection/security, networking, user interface.
- Overlapping CPU and I/O raises utilisation: $1-p^n$; in the example, 40% → 66.7%.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter 1 "Introduction" and chapter 2 "Operating-System Structures"; Tanenbaum & Bos, *Modern Operating Systems*, section 1.1 "What is an operating system?"; Stallings, *Operating Systems: Internals and Design Principles*, section 2.1 "Operating system objectives and functions".
