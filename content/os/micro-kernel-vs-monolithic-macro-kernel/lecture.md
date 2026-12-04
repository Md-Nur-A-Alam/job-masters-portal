# Micro Kernel vs Monolithic (Macro) Kernel

> **In one line:** A **monolithic** kernel puts all OS services (scheduling, memory, file systems, drivers, networking) into one large program running in kernel mode, which makes it fast; a **microkernel** keeps only the bare minimum (IPC, address spaces, basic scheduling) in kernel mode and runs everything else as user-mode servers that talk by messages, which makes it small, robust and extensible but slower.
>
> **বাংলায়:** Monolithic kernel-এ OS-এর সব কাজ একটা বড় প্রোগ্রামে kernel mode-এ চলে, তাই দ্রুত কিন্তু একটা bug পুরো সিস্টেম ফেলে দিতে পারে। Microkernel-এ kernel-এ শুধু ন্যূনতম কাজ থাকে, বাকিগুলো user mode-এ আলাদা server হিসেবে message দিয়ে যোগাযোগ করে, তাই নিরাপদ ও নির্ভরযোগ্য কিন্তু কিছুটা ধীর।

**Learning objectives.** After this lecture you can:

1. Draw and explain the structure of a monolithic kernel and of a microkernel.
2. State exactly which services stay inside a microkernel and why.
3. Compare the two on performance, reliability, security, extensibility, size and ease of development, with examples.
4. Estimate the extra cost of message passing in a microkernel with a simple numerical.
5. Describe the other structures: simple, layered, modular (loadable kernel modules), hybrid and exokernel.
6. Answer the classic viva questions (Linux vs MINIX debate, "Is Windows a microkernel?", "Is Linux modular?").

**Where it sits.** The previous topic defined the kernel and dual-mode operation. This topic asks *how the kernel's code is organised*. Later topics (system calls, IPC, device drivers, virtual machines) build on the vocabulary introduced here: message passing, servers, loadable modules and hardware abstraction.

## 1. Why kernel structure matters

A modern OS has millions of lines of code. How we divide it decides:

- **Performance:** how many mode switches and copies a request needs.
- **Reliability:** whether a bug in one driver can crash the whole machine.
- **Security:** how much code runs with full privilege (the *trusted computing base*).
- **Extensibility and maintainability:** how easily we add a file system or driver.
- **Portability:** how much code must change for a new CPU.

The design principle behind all structures is to **separate mechanism from policy**: the *mechanism* says how something is done (e.g. a timer that preempts), the *policy* says what is done (how long the slice is). Microkernels push this to the extreme: the kernel offers mechanisms; servers implement policies.

> **বাংলায়:** Kernel-এর গঠন ঠিক করে দেয় সিস্টেম কত দ্রুত, কত নির্ভরযোগ্য আর কত সহজে নতুন feature যোগ করা যায়। মূল নীতি: mechanism (কীভাবে) আর policy (কী) আলাদা রাখা।

## 2. Simple and monolithic structures

### 2.1 Simple (unstructured) structure

Early small systems such as **MS-DOS** had no clean separation: application programs could call BIOS routines and even write to the display memory directly, and the 8088 CPU had **no dual mode**, so one bad program could crash everything.

### 2.2 Monolithic kernel

> **Key idea:** A **monolithic (macro) kernel** is a single large executable that runs entirely in kernel mode in one address space. All OS services, including process management, memory management, file systems, device drivers and networking, are part of it and call each other through **ordinary function calls**.

```text
  +-------------------------------------------------------------+
  |   application    application    shell     library (libc)    |  user mode
  +==================== system-call interface ==================+
  |                                                             |
  |   CPU scheduler    memory manager    virtual file system    |
  |   IPC              file systems (ext4, NTFS...)             |  kernel mode
  |   network stack    device drivers    interrupt handlers     |  (one address
  |                                                             |   space)
  +-------------------------------------------------------------+
  |                         hardware                            |
  +-------------------------------------------------------------+
```

Examples: **traditional UNIX** (kernel + system programs), **Linux**, **BSD** (FreeBSD, OpenBSD), MS-DOS, Solaris, OS/360.

**Advantages**

1. **Speed:** a service is reached by a function call inside the kernel. A system call costs only one trap and one return.
2. **Efficient sharing:** all subsystems share the same data structures directly.
3. **Mature and well understood:** decades of tuning (Linux runs most servers and every Android phone).

**Disadvantages**

1. **Poor fault isolation:** a bug in any driver runs with full privilege and can crash or corrupt the entire system.
2. **Large trusted computing base:** millions of privileged lines, so a bigger attack surface.
3. **Hard to maintain and extend:** tightly coupled code; adding a feature may require recompiling and rebooting (mitigated by modules).

Linux reduces the last drawback with **loadable kernel modules** (Section 5), but modules still run in kernel mode, so Linux is still a **monolithic** kernel.

> **বাংলায়:** Monolithic kernel-এ সব service এক address space-এ kernel mode-এ চলে আর function call দিয়ে একে অপরকে ডাকে, তাই খুব দ্রুত। সমস্যা হলো একটা driver-এর bug পুরো সিস্টেম crash করাতে পারে।

## 3. Layered approach

The OS is broken into layers 0 (hardware) to N (user interface). **Each layer uses only the services of the layers below it.**

```text
  layer N  : user interface
     ...
  layer 2  : uses only layers 1 and 0
  layer 1  : uses only layer 0
  layer 0  : hardware
```

The classic example is Dijkstra's **THE** system (1968), with six layers:

| Layer | Function |
|---|---|
| 5 | The operator |
| 4 | User programs |
| 3 | I/O management |
| 2 | Operator-process communication |
| 1 | Memory and drum management |
| 0 | Processor allocation and multiprogramming |

**Pros:** simple construction and **debugging layer by layer**; each layer hides its data structures from higher ones.
**Cons:** hard to **define the layers** (should the backing-store driver be above or below the scheduler? each needs the other); and a request passes through many layers, each adding overhead, so it is **slow**. Pure layering is rare today; modern systems use a few broad layers.

## 4. Microkernel

> **Key idea:** A **microkernel** removes all non-essential components from the kernel and implements them as **system- and user-level programs (servers)** running in **separate address spaces in user mode**. The kernel provides only minimal **process/thread and address-space management, inter-process communication (message passing) and low-level interrupt and scheduling mechanisms**.

```text
  +------------+ +-----------+ +-----------+ +-----------+ +-----------+
  | application| | file      | | device    | | network   | | memory/   |   user
  |  program   | | server    | | driver    | | server    | | pager     |   mode
  +-----+------+ +-----+-----+ +-----+-----+ +-----+-----+ +-----+-----+
        |   messages   |             |             |             |
  ======v==============v=============v=============v=============v=====
  |           MICROKERNEL:  IPC | address spaces | threads |           |  kernel
  |                         low-level scheduling | interrupts          |  mode
  +--------------------------------------------------------------------+
  |                             hardware                               |
  +--------------------------------------------------------------------+
```

A client never calls the file server directly. It sends a **message** through the kernel:

```text
 app  --(1) send "read block 7"-->  microkernel  --(2) deliver-->  file server
 app  <--(4) deliver reply------  microkernel  <--(3) reply-----   file server
```

**Examples:** **Mach** (Carnegie Mellon, mid-1980s; the basis of the macOS/iOS kernel), **QNX Neutrino** (cars, medical devices), **L4** family (Jochen Liedtke; fast IPC), **seL4** (formally verified for correctness, about ten thousand lines of C), **MINIX 3** (Tanenbaum; drivers run in user mode and are restarted automatically when they crash), Symbian, GNU Hurd, Google's Zircon (Fuchsia).

**Advantages**

1. **Reliability and fault isolation:** a crashing driver or file server is just a failed user process; the kernel can restart it (MINIX 3's *reincarnation server*).
2. **Security:** the privileged trusted computing base is tiny, so it can be audited or even formally verified (seL4).
3. **Extensibility:** new services are added as user-level servers without modifying or rebooting the kernel.
4. **Portability:** only the small kernel touches hardware, so porting is easier.
5. **Suits distributed systems:** a message to a local server and a message to a remote one look the same.

**Disadvantages**

1. **Performance overhead:** every service request needs message passing, i.e. extra **mode switches, context switches and data copies**. Early Mach was notoriously slow; L4 showed IPC can be made much faster, but it is never free.
2. **Complex design of servers and IPC protocols;** debugging distributed interactions is harder.
3. **Less mature ecosystem** for desktop/server hardware.

> **বাংলায়:** Microkernel-এ kernel-এ থাকে শুধু IPC, address space আর basic scheduling; file system, driver সব user mode-এ server হিসেবে চলে। একটা driver crash করলে শুধু ওই server পুনরায় চালু করলেই হয়। কিন্তু প্রতিটা অনুরোধে message passing লাগে, তাই কিছুটা ধীর।

## 5. Modular kernels (loadable kernel modules)

Most modern OSs use **loadable kernel modules (LKMs)**: the kernel has a core set of components and links in additional services (drivers, file systems) **at boot or at run time**.

```text
                         +----------------+
          scheduling --->|                |<--- file systems
          classes        |  core kernel   |
    loadable system ---->|  (Solaris)     |<--- executable formats
          calls          |                |<--- device and bus drivers
     STREAMS modules --->+----------------+<--- miscellaneous modules
```

- Linux: `lsmod`, `insmod`, `modprobe`, `rmmod`.
- Like layering, each module has a defined interface; **unlike** layering, any module may call any other.
- Like a microkernel, the core is small-ish and features are added dynamically; **unlike** a microkernel, modules run **in kernel mode** and communicate by function calls, so there is no message-passing cost (and no fault isolation).

## 6. Hybrid kernels and the exokernel

**Hybrid kernel:** combines microkernel structure with monolithic performance by keeping a microkernel-style design but running most servers **inside kernel space**.

- **Windows NT family** (Windows 2000 → Windows 11): a small kernel plus the *Executive* (I/O manager, memory manager, object manager), drivers, and the HAL (hardware abstraction layer) all in kernel mode; environment subsystems run in user mode.
- **macOS / iOS (XNU, Darwin):** the **Mach** microkernel and the **BSD** UNIX layer and I/O Kit run together in one kernel address space.

**Exokernel** (MIT, Engler, Kaashoek and colleagues, mid-1990s): the kernel does **not** provide abstractions at all; it only **securely multiplexes** the raw hardware (disk blocks, physical pages, CPU time) among applications. Each application links a **library OS** that implements its own abstractions (e.g. a database implements its own buffer management). Pros: applications get maximum control and performance. Cons: complex library OSs, little sharing. Related idea: **unikernels**, which compile one application and a library OS into a single image for a virtual machine.

> **বাংলায়:** Hybrid kernel (Windows NT, macOS) microkernel-এর নকশা নেয় কিন্তু গতির জন্য বেশিরভাগ service kernel space-এ রাখে। Exokernel কোনো abstraction দেয় না; শুধু hardware ভাগ করে দেয়, আর প্রতিটা application নিজের library OS ব্যবহার করে।

## 7. The big comparison table

| Criterion | **Monolithic (macro) kernel** | **Microkernel** |
|---|---|---|
| What is in kernel mode | Everything: scheduler, memory, FS, drivers, network | Only IPC, address spaces, threads, low-level scheduling, interrupt dispatch |
| Where other services run | Kernel space | User space, as separate server processes |
| Communication | Function calls (shared memory) | **Message passing** through the kernel |
| Kernel size | Large (Linux: tens of millions of lines incl. drivers) | Small (MINIX 3 about 12 thousand lines; seL4 about 10 thousand) |
| Performance | **Fast** | Slower (extra IPC, mode and context switches) |
| Fault isolation | Poor: a driver bug can crash the system | **Good:** failed server can be restarted |
| Security (TCB) | Large attack surface | Small, can be formally verified |
| Extending | Recompile or load a module (still privileged) | Add a user-level server |
| Portability | Harder | Easier |
| Development/debugging | Easier single program, but huge | Servers easy to debug alone; IPC protocols complex |
| Examples | Linux, traditional UNIX, BSD, MS-DOS, Solaris | Mach, QNX, L4, seL4, MINIX 3, GNU Hurd, Zircon |

Other structures in one table:

| Structure | Core idea | Example |
|---|---|---|
| Simple | No clear modules or mode separation | MS-DOS |
| Layered | Layer *i* uses only layers below | THE, MULTICS (rings) |
| Modular | Core + dynamically loadable modules (kernel mode) | Linux, Solaris |
| Hybrid | Microkernel design, services in kernel space | Windows NT/10/11, macOS XNU |
| Exokernel | Only multiplex hardware; library OS per app | MIT Aegis/ExOS |

> **বাংলায়:** পরীক্ষায় তুলনামূলক প্রশ্নে টেবিল দেওয়াই সবচেয়ে ভালো: কী kernel-এ থাকে, যোগাযোগ কীভাবে হয়, গতি, নির্ভরযোগ্যতা, নিরাপত্তা আর উদাহরণ।

## 8. Worked numerical: the cost of message passing

**Problem.** A file `read()` is served as follows. A mode switch costs 0.5 µs, a context (address-space) switch costs 2 µs and the file-system work itself takes 3 µs.

- **Monolithic:** the app traps into the kernel, the kernel's FS code runs, the kernel returns.
- **Microkernel:** the app sends a message (trap), the kernel switches to the file server (return to user mode in another address space), the server replies (trap), the kernel switches back to the app (return).

**Monolithic:** 2 mode switches, no context switch.
$$T_{mono} = 2(0.5) + 3 = 4\ \mu s$$

**Microkernel:** 4 mode switches and 2 context switches.
$$T_{micro} = 4(0.5) + 2(2) + 3 = 9\ \mu s$$

Ratio $= 9/4 = \mathbf{2.25}$.

**If the file server must itself ask a separate disk-driver server** (one more request/reply round trip: +4 mode switches, +2 context switches):
$$T = 8(0.5) + 4(2) + 3 = 15\ \mu s,\quad \text{ratio} = 15/4 = \mathbf{3.75}.$$

**At 100,000 reads per second:** monolithic spends 100,000 × 4 µs = **0.4 s** of CPU each second; the first microkernel case spends 100,000 × 9 µs = **0.9 s**. This is why performance-critical services are often moved back into kernel space (the hybrid approach).

**Self-check:** the work (3 µs) is identical; only the overhead differs. The extra cost per extra server hop is 4 × 0.5 + 2 × 2 = 6 µs.

### Reliability estimate

Tanenbaum quotes typical industrial code as having roughly **2 to 10 bugs per 1,000 lines**. A monolithic kernel with 5 million privileged lines would then contain about **10,000 to 50,000** latent bugs that can crash the system; a 12,000-line microkernel about **24 to 120**, with the rest of the bugs confined to restartable user-mode servers. (The figures are illustrative estimates, not measurements.)

> **বাংলায়:** Microkernel-এ প্রতিটা অনুরোধে বাড়তি mode switch ও context switch লাগে; উদাহরণে 4 µs-এর কাজ 9 µs হয়ে যায়। বিনিময়ে privileged code অনেক ছোট, তাই crash হওয়ার মতো bug অনেক কম।

## 9. Historical note: the Tanenbaum–Torvalds debate

In January 1992 Andrew Tanenbaum (author of MINIX) posted "LINUX is obsolete" on the comp.os.minix newsgroup, arguing that monolithic kernels were a step backwards and microkernels were the future. Linus Torvalds replied that Linux's monolithic design was simpler and faster in practice. History gave a split verdict: monolithic Linux dominates servers and phones, while microkernel ideas won in safety-critical embedded systems (QNX, seL4) and in hybrid desktop kernels (macOS, Windows).

## 10. Exam variants you must be able to solve

| Asked | What to write |
|---|---|
| "Differentiate monolithic and microkernel" | Comparison table (Section 7), 6+ rows, examples |
| "Draw the structure of a microkernel" | Figure of Section 4 with user-mode servers and message arrows |
| "What functions remain in a microkernel?" | IPC, address-space/memory mapping, thread management, low-level scheduling, interrupt dispatch |
| "Advantages and disadvantages of microkernel" | 4–5 each, with MINIX 3/seL4 examples |
| "Is Linux monolithic? What about modules?" | Monolithic with LKMs; modules run in kernel mode |
| "What is a hybrid kernel? Example" | Windows NT, macOS XNU |
| "Layered approach: pros and cons" | Debugging vs defining layers and overhead; THE system |
| "Compute the overhead of message passing" | Count mode switches and context switches, as in Section 8 |

## 11. Common mistakes

- Saying "a microkernel has fewer features". It provides the same services, but **outside** the kernel.
- Calling Linux a microkernel or modular "therefore not monolithic". Modules run in kernel mode; Linux is monolithic.
- Saying Windows is a pure microkernel. It is a **hybrid**.
- Writing "monolithic kernels have no structure". They have internal modules; they just share one address space.
- Forgetting the **context switches** when counting microkernel IPC cost.
- Mixing up exokernel (no abstractions, library OS) with microkernel (abstractions in user-level servers).
- Giving MS-DOS as a microkernel example. It is a simple/monolithic system.

## 12. Viva quick answers

- **Monolithic kernel in one line?** All OS services in one large program running in kernel mode in one address space.
- **Microkernel in one line?** Only minimal mechanisms in the kernel; services run as user-mode servers communicating by messages.
- **What stays in a microkernel?** IPC, address-space management, thread management/low-level scheduling, interrupt handling.
- **Main advantage of microkernel?** Reliability and security through isolation; small trusted base.
- **Main disadvantage?** IPC overhead: extra mode/context switches and copies.
- **Two microkernel examples?** Mach, QNX, L4/seL4, MINIX 3 (any two).
- **Is Linux a microkernel?** No, monolithic with loadable modules.
- **Windows and macOS?** Hybrid kernels (NT; XNU = Mach + BSD).
- **What is an exokernel?** A kernel that only safely multiplexes hardware; applications supply their own abstractions via a library OS.
- **Who debated microkernel vs monolithic in 1992?** Tanenbaum and Torvalds.
- **Layered approach drawback?** Defining layers is hard and each layer adds overhead.

## Summary

- **Monolithic:** everything in kernel mode, function calls, fast, but poor fault isolation (Linux, UNIX, BSD).
- **Microkernel:** minimal kernel (IPC, address spaces, threads, interrupts) plus user-mode servers, message passing, reliable and secure but slower (Mach, QNX, L4, seL4, MINIX 3).
- **Layered:** layer *i* uses only lower layers; easy debugging, hard layer design, overhead (THE).
- **Modular:** core plus loadable kernel modules in kernel mode (Linux, Solaris).
- **Hybrid:** microkernel design, services in kernel space (Windows NT, macOS XNU). **Exokernel:** multiplex hardware, library OS.
- In the example, message passing raised a 4 µs request to 9 µs (ratio 2.25), and to 15 µs (3.75) with a second server hop.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter 2 "Operating-System Structures" (monolithic, layered, microkernels, modules, hybrid systems); Tanenbaum & Bos, *Modern Operating Systems*, section 1.7 "Operating System Structure"; Stallings, *Operating Systems*, section 4.3 on microkernels.
