# Kernel

> **In one line:** The kernel is the core of the operating system that stays in memory and runs in the CPU's privileged **kernel mode**; it alone touches the hardware directly, and user programs reach it only through system calls, interrupts and traps.
>
> **বাংলায়:** Kernel হলো OS-এর হৃদপিণ্ড, যা সবসময় memory-তে থাকে এবং privileged kernel mode-এ চলে। সাধারণ প্রোগ্রাম সরাসরি hardware ছুঁতে পারে না; তাকে system call-এর মাধ্যমে kernel-এর কাছে অনুরোধ করতে হয়।

**Learning objectives.** After this lecture you can:

1. Define the kernel and list its core responsibilities.
2. Explain **dual-mode operation**: kernel mode vs user mode, the **mode bit**, privileged instructions, and how the mode changes.
3. Trace a system call step by step and distinguish a **mode switch** from a **context switch**.
4. Compare programmed I/O, interrupt-driven I/O and **DMA**, and compute the CPU cost of each.
5. Explain **buffering** (single, double, circular), **spooling** and **caching**, and solve the standard buffering and cache-access-time numericals.
6. Explain **sockets** and the kernel's role in network communication, with the server/client system-call sequence.

**Where it sits.** The previous topic drew the OS as layers; the kernel is the layer just above the hardware, below the system-call interface. The next topic compares how kernels are *structured* (monolithic, microkernel, hybrid). System calls, interrupts, I/O management and IPC are explored in their own chapters; here we cover the kernel-level ideas the syllabus groups together.

## 1. What is the kernel?

> **Key idea:** The **kernel** is the part of the operating system that is loaded into memory at boot, remains resident, and runs in privileged (kernel/supervisor) mode. It manages the CPU, memory and devices and provides the most basic services on which all other software depends.

Silberschatz calls it "the one program running at all times on the computer". Everything else (shell, compilers, GUI, applications) is a **user-mode** program.

**Core responsibilities**

| Responsibility | What the kernel does |
|---|---|
| Process management | Creates/destroys processes and threads, schedules the CPU, context switches |
| Memory management | Allocates frames, maintains page tables, enforces address-space isolation |
| Device management | Device drivers, interrupt handling, I/O scheduling, DMA set-up |
| File-system support | Maps files to disk blocks, caches blocks, checks permissions |
| IPC and networking | Pipes, message queues, shared memory, the TCP/IP stack, sockets |
| Protection | Dual mode, timers, memory bounds, access checks |
| System-call interface | Entry point for all requests from user programs |

**Kernel space vs user space.** The virtual address space of every process is split. The kernel half is mapped into every process but is accessible only in kernel mode.

```text
  high addresses  +---------------------------+
                  |  kernel space             |  kernel code, data, page tables,
                  |  (kernel mode only)       |  drivers, kernel stacks
                  +---------------------------+  <- e.g. split point
                  |  stack (grows down)       |
                  |           ...             |
                  |  heap (grows up)          |  user space
                  |  data / bss               |  (accessible in user mode)
                  |  text (program code)      |
  low addresses   +---------------------------+
```

> **বাংলায়:** প্রতিটা process-এর address space দুই ভাগে ভাগ: উপরের kernel space শুধু kernel mode-এ ব্যবহার করা যায়, নিচের user space-এ সাধারণ প্রোগ্রাম চলে।

## 2. Dual-mode operation: kernel mode vs user mode

An OS must stop a buggy or malicious program from crashing the machine or reading another user's data. The hardware helps with **at least two modes of execution**.

| | **Kernel mode** (supervisor, system, privileged, monitor mode) | **User mode** |
|---|---|---|
| Who runs | Kernel code (and drivers in monolithic kernels) | Applications, shell, libraries |
| Mode bit (Silberschatz convention) | **0** | **1** |
| Instructions | All, including **privileged** ones | Only non-privileged |
| Memory | Entire memory, including kernel space | Only its own user space |
| On a fault | Bug can crash the whole system | Only the process is killed |
| x86 ring | Ring 0 | Ring 3 |
| ARMv8 exception level | EL1 (EL2 hypervisor, EL3 secure monitor) | EL0 |

### 2.1 Privileged instructions

An instruction is **privileged** if executing it in user mode could harm the system. If user code tries one, the hardware does **not** execute it; it raises a **trap** to the OS, which normally terminates the process.

Typical privileged instructions:

- Switch to kernel mode (set the mode bit)
- I/O instructions (`in`, `out` on x86) and device-register access
- Set the **timer**
- Load base/limit registers, page-table base register (e.g. CR3), TLB management
- Disable/enable interrupts (`cli`/`sti`)
- `HLT` (halt the CPU)

Not privileged: reading the clock (usually), arithmetic, ordinary loads/stores to your own memory, **issuing a trap/system call** (that instruction *must* be allowed in user mode, otherwise no program could ever ask for service).

### 2.2 How the mode changes

```text
                    interrupt / trap / system call / exception
                    (hardware sets mode bit = 0)
       +-------------+  ------------------------------->  +---------------+
       |  USER MODE  |                                     |  KERNEL MODE  |
       | mode bit = 1|  <-------------------------------  |  mode bit = 0 |
       +-------------+   return-from-trap (iret / sysret / +---------------+
                         eret): kernel sets mode bit = 1
```

- User → kernel happens **only** through a controlled entry: a hardware interrupt, a software trap (system call instruction such as `syscall`, `int 0x80`, `svc`), or an exception (divide by zero, page fault, illegal instruction). The hardware jumps to an address chosen by the kernel (interrupt vector), so the user cannot pick where kernel code starts.
- Kernel → user happens through a privileged return instruction.
- At boot the hardware starts in kernel mode.

**Timer.** To stop a user program from looping forever and never giving the CPU back, the kernel sets a hardware timer before handing control to a user program. When it expires, an interrupt returns control to the kernel. Loading the timer is privileged.

**Beyond two modes.** CPUs with virtualisation support add a mode for the virtual-machine manager (more privileged than guest kernels). x86 has four rings (0–3), though most OSs use only 0 and 3.

> **বাংলায়:** Mode bit 0 মানে kernel mode, 1 মানে user mode। User mode থেকে kernel mode-এ যাওয়ার একমাত্র উপায় interrupt, trap বা system call; তখন hardware নিজেই bit 0 করে দেয়। ফেরার সময় kernel একটা privileged return instruction দিয়ে আবার 1 করে।

## 3. System calls, mode switches and context switches

A **system call** is the programmatic way a process requests a kernel service. Example: `read(fd, buf, n)` in C.

```text
 user process               C library (user mode)         kernel (kernel mode)
 ------------               ---------------------         --------------------
 read(fd,buf,n) --------->  put syscall number + args
                            in registers; execute
                            `syscall` (trap) ----------->  mode bit = 0
                                                           look up sys_call_table[n]
                                                           run sys_read(): check fd,
                                                           copy data to buf
                            <----------------------------  return value in register;
 continues  <-------------  return to caller               sysret: mode bit = 1
```

Each system call therefore costs **two mode switches** (user→kernel and kernel→user). A program that makes 3 system calls performs 6 mode switches.

| | **Mode switch** | **Context switch** |
|---|---|---|
| What changes | CPU privilege level only | The running **process/thread** |
| State saved | A few registers (user stack pointer, PC, flags) | Full CPU state into the PCB, possibly address space (page tables, TLB) |
| Cost | Small | Larger |
| Happens on | Every system call/interrupt | Scheduling decision (time-slice expiry, blocking I/O) |
| Always together? | A mode switch can happen **without** a context switch | A context switch always involves kernel mode |

> **বাংলায়:** Mode switch মানে শুধু privilege level বদলানো (একই process চলছে); context switch মানে CPU এক process থেকে অন্য process-এ যাওয়া। প্রতিটি system call-এ দুটো mode switch হয়, কিন্তু context switch নাও হতে পারে।

## 4. I/O techniques and DMA

The kernel moves data between devices and memory in three ways (Stallings):

| Technique | Who moves the data | CPU waits? | Interrupts |
|---|---|---|---|
| **Programmed I/O** (polling) | CPU, word by word | Yes, busy-waits checking a status bit | None |
| **Interrupt-driven I/O** | CPU, word by word | No, does other work | One per word/byte |
| **Direct Memory Access (DMA)** | DMA controller, whole block | No | **One per block** |

### 4.1 How DMA works

1. A process requests I/O; the device driver (kernel) programs the **DMA controller** with: the device, read or write, the **memory address** of the buffer, and the **byte count**.
2. The CPU goes back to other work.
3. The DMA controller transfers the block directly between the device and memory, taking the memory bus when it needs it (**cycle stealing**: the CPU may be delayed for a bus cycle but is not interrupted).
4. When the count reaches zero, the DMA controller raises **one interrupt**; the kernel's handler marks the I/O complete and wakes the waiting process.

```text
  +------+   (1) program address, count, direction   +----------------+
  | CPU  | ----------------------------------------> | DMA controller |
  |      | <---------------- (4) interrupt ----------|                |
  +--+---+                                           +---+--------+---+
     |                  system bus                       |        |
  ===+===================================================+==      |
     |                                                   |        |
  +--+--------+     (3) data block moves directly        |   +----+------+
  |  memory   | <----------------------------------------+---|  device   |
  +-----------+                                              | controller|
                                                             +-----------+
```

Setting up DMA must be done by the kernel because it uses **physical addresses** and device registers: a user program that could program DMA could overwrite any memory. (IOMMUs add a further check for devices.)

### 4.2 Worked numerical: interrupt-driven I/O vs DMA

A device delivers **100,000 bytes/s**.

**Interrupt-driven, one interrupt per byte, 4 µs of CPU per interrupt:**
CPU time per second = 100,000 × 4 µs = 0.4 s → **40% of the CPU** is spent just on this device.

**DMA, 4 KB (4,096-byte) blocks, 20 µs of CPU per block (set-up + completion interrupt):**
Blocks per second = 100,000 / 4,096 = 24.414.
CPU time per second = 24.414 × 20 µs = 488.3 µs → **0.0488%** of the CPU.

**Faster device, why interrupts fail:** at 2,000,000 bytes/s with 2 µs per byte-interrupt the CPU would need 2,000,000 × 2 µs = **4 s of work every second**: impossible. High-speed devices *must* use DMA.

**Self-check:** DMA cost scales with *blocks*, interrupt-driven cost with *bytes*; the ratio here is about 800 : 1.

> **বাংলায়:** DMA-তে CPU শুধু শুরুতে controller-কে ঠিকানা আর byte সংখ্যা বলে দেয়; পুরো block transfer শেষে মাত্র একটা interrupt আসে। তাই দ্রুত device-এর জন্য DMA অপরিহার্য।

## 5. Buffering

A **buffer** is a memory area that holds data **while it is being transferred** between two devices or between a device and an application. The kernel buffers for three reasons (Silberschatz):

1. **Speed mismatch** between producer and consumer (e.g. a modem receives slowly, the disk writes fast).
2. **Transfer-size mismatch** (network packets are fragmented and reassembled into messages).
3. **Copy semantics:** when an application calls `write(buf)`, the kernel copies `buf` into a kernel buffer, so later changes to `buf` do not affect the data written.

### 5.1 Kinds of buffering (Stallings)

```text
 No buffer:      device ---------------------------> user process
 Single buffer:  device ---> [ OS buffer ] --move--> user process
 Double buffer:  device ---> [ buffer A ] \
                 device ---> [ buffer B ] /--move--> user process  (alternate)
 Circular:       device ---> [B1][B2][B3]...[Bn] --> user process  (ring)
```

Let **T** = time to input one block from the device, **C** = computation time per block, **M** = time to move a block from the OS buffer to user space.

| Scheme | Time per block (steady state) |
|---|---|
| No buffering | $T + C$ |
| Single buffer | $\max(C, T) + M$ |
| Double buffer | $\max(C, T)$ |

### 5.2 Worked numerical

T = 10 ms, C = 6 ms, M = 1 ms, 100 blocks.

| Scheme | Per block | 100 blocks |
|---|---|---|
| No buffer | 10 + 6 = **16 ms** | **1,600 ms** |
| Single buffer | max(6,10) + 1 = **11 ms** | **1,100 ms** |
| Double buffer | max(6,10) = **10 ms** | **1,000 ms** |

Because C < T, the process is **I/O bound**; double buffering makes it run as fast as the device.
If instead T = 4 ms and C = 6 ms (compute bound): no buffer 10 ms, single 7 ms, double 6 ms per block.

**Circular buffering** (more than two buffers) helps when the producer is bursty: it smooths short bursts but cannot fix a long-term rate mismatch.

> **বাংলায়:** Buffering-এ device এক buffer-এ লিখতে থাকে আর process আরেকটা buffer থেকে পড়ে, ফলে I/O আর computation একসাথে চলে। Double buffer-এ প্রতি block-এর সময় শুধু max(C, T)।

## 6. Spooling and caching

**Spooling** (Simultaneous Peripheral Operations On-Line) uses a disk **spool** as a huge buffer for a device that **cannot accept interleaved data streams**, such as a printer. Each application's output is written to a separate spool file; a spooler daemon sends the files to the printer **one at a time**. Applications finish immediately instead of waiting for the printer. Spooling also allowed early batch systems to overlap card reading, computing and printing.

**Caching** keeps a **copy** of data in faster storage so later accesses are quicker (CPU cache, the kernel's page/buffer cache of disk blocks, TLB).

| | Buffer | Cache |
|---|---|---|
| Holds | The **only** copy of data in transit | A **copy** of data that also exists elsewhere |
| Purpose | Cope with speed/size mismatch, copy semantics | Speed up repeated access |
| Example | Keyboard buffer, network receive buffer | Disk-block cache, CPU L1 cache |

A kernel memory area can be both: Unix's buffer cache holds disk blocks in transit **and** keeps them for reuse.

### 6.1 Worked numerical: effective access time with a cache

Cache access 10 ns, memory access 100 ns, hit ratio 0.9.

- If a miss checks the cache first, then memory (**sequential**): $EAT = 0.9(10) + 0.1(10+100) = 9 + 11 = \mathbf{20\ ns}$.
- If cache and memory are searched in **parallel**: $EAT = 0.9(10) + 0.1(100) = \mathbf{19\ ns}$.

With hit ratio 0.98 (sequential): $0.98(10) + 0.02(110) = \mathbf{12\ ns}$. State which model you used.

> **বাংলায়:** Spooling মানে printer-এর মতো device-এর জন্য disk-এ লাইন ধরে অপেক্ষার ফাইল রাখা। Buffer-এ থাকে data-র একমাত্র কপি (চলার পথে), আর cache-এ থাকে অন্য কোথাও থাকা data-র দ্রুত কপি।

## 7. Sockets

A **socket** is an **endpoint for communication**. A pair of processes communicating over a network uses a pair of sockets, one per process. An Internet socket is identified by an **IP address concatenated with a port number**, e.g. `161.25.19.8:1625`. A TCP connection is uniquely identified by the 4-tuple (source IP, source port, destination IP, destination port).

**Why it belongs in a kernel topic:** sockets are kernel objects. The protocol stack (TCP/UDP/IP), the send and receive buffers, and the network-card driver all live in the kernel; the application sees a socket as a **file descriptor** and uses system calls.

| Socket type | Protocol | Property |
|---|---|---|
| `SOCK_STREAM` | TCP | Connection-oriented, reliable, ordered byte stream |
| `SOCK_DGRAM` | UDP | Connectionless, message-oriented, no delivery guarantee |
| `SOCK_RAW` | IP directly | Needs privilege; used by `ping` |
| `AF_UNIX` (UNIX-domain) | Local only | IPC between processes on the same machine |

Ports below 1024 are **well-known ports** (HTTP 80, SSH 22, HTTPS 443); binding to them usually needs privileges.

**Server and client system-call sequence (TCP)**

```text
      SERVER                                   CLIENT
  socket()                                 socket()
  bind(IP, port)
  listen(backlog)
  accept()   <---- 3-way handshake ------  connect(server IP, port)
  read()/recv()   <------- request -------  write()/send()
  write()/send()  -------- reply -------->  read()/recv()
  close()                                  close()
```

A minimal TCP server in C (error checks omitted for space):

```c
#include <stdio.h>
#include <string.h>
#include <unistd.h>
#include <arpa/inet.h>

int main(void) {
    int s = socket(AF_INET, SOCK_STREAM, 0);          /* kernel creates socket, returns fd */
    struct sockaddr_in a = {0};
    a.sin_family = AF_INET;
    a.sin_addr.s_addr = htonl(INADDR_ANY);
    a.sin_port = htons(6013);
    bind(s, (struct sockaddr *)&a, sizeof a);         /* attach IP:port */
    listen(s, 5);                                     /* queue up to 5 pending connections */
    for (;;) {
        int c = accept(s, NULL, NULL);                /* blocks until a client connects */
        const char *msg = "hello from kernel-managed socket\n";
        write(c, msg, strlen(msg));                   /* data copied into kernel send buffer */
        close(c);
    }
}
```

Running `nc localhost 6013` (or `telnet localhost 6013`) prints `hello from kernel-managed socket` once per connection. Every call above (`socket`, `bind`, `listen`, `accept`, `write`, `close`) is a **system call**, so each one causes a user→kernel→user mode switch pair; `accept` additionally **blocks** the server process, which causes a context switch to another process until a client arrives.

> **বাংলায়:** Socket হলো যোগাযোগের একটা endpoint (IP + port)। Socket আসলে kernel-এর ভেতরের object; প্রোগ্রাম এটাকে file descriptor হিসেবে দেখে আর system call দিয়ে ব্যবহার করে।

## 8. The kernel I/O subsystem at a glance

| Service | One-line meaning |
|---|---|
| I/O scheduling | Reorder requests (e.g. disk scheduling) to improve throughput |
| Buffering | Hold data in transit (Section 5) |
| Caching | Keep fast copies (Section 6) |
| Spooling | Queue output for non-shareable devices (Section 6) |
| Device reservation | Exclusive allocation of a device to a process |
| Error handling | Retry, report error codes, log failures |
| Protection | All I/O instructions are privileged; user requests go through system calls |

## 9. Exam variants you must be able to solve

| Asked | What to write |
|---|---|
| "Define kernel; list its functions" | Section 1 definition + responsibilities table |
| "Explain dual-mode operation / mode bit" | Table + transition figure (Section 2), mode bit 0 = kernel, 1 = user |
| "Which instructions are privileged?" | Timer, I/O, interrupt disable, memory-management registers, mode change; **not** the trap instruction |
| "Mode switch vs context switch" | Section 3 table |
| "Explain DMA with figure / compare with interrupt I/O" | Steps + figure + per-block vs per-byte cost |
| "CPU % used by interrupt-driven I/O vs DMA" | rate × overhead; blocks/s × overhead |
| "Single vs double buffering time" | $T+C$, $\max(C,T)+M$, $\max(C,T)$ |
| "Buffer vs cache vs spool" | Section 6 table + printer example |
| "What is a socket? Show client–server calls" | Definition, IP:port, the sequence figure |
| "Effective access time with cache" | State sequential or parallel model |

## 10. Common mistakes

- Writing mode bit **1 = kernel**. In Silberschatz's convention **0 = kernel, 1 = user**.
- Saying "the system-call instruction is privileged". It must be callable from user mode; what it *does* runs privileged.
- Equating a mode switch with a context switch.
- Saying the CPU is "not involved at all" in DMA: it sets up the transfer and handles the completion interrupt, and loses some bus cycles (cycle stealing).
- Forgetting **M** in the single-buffer formula, or adding M to the double-buffer formula.
- Calling a buffer and a cache the same thing.
- Describing a socket as "a port". A socket is IP **and** port (and a kernel object with buffers).

## 11. Viva quick answers

- **Kernel in one line?** The privileged, always-resident core of the OS that manages CPU, memory and devices.
- **Why two modes?** So that user programs cannot execute instructions that could damage the system or other programs.
- **Mode bit values?** 0 = kernel, 1 = user.
- **How does a program enter kernel mode?** Only via a trap/system call, interrupt or exception; the hardware sets the mode bit.
- **Why is "set timer" privileged?** Otherwise a program could disable preemption and keep the CPU forever.
- **What is a privileged instruction?** One that the hardware executes only in kernel mode; in user mode it causes a trap.
- **What does DMA save?** One interrupt per block instead of one per byte; the CPU does not copy the data.
- **What is cycle stealing?** The DMA controller takes the memory bus for a cycle, briefly delaying the CPU.
- **Buffering vs spooling?** A buffer holds data in transit; a spool is a disk queue for a device that cannot interleave jobs (printer).
- **What is a socket?** An endpoint for communication identified by IP address + port number.
- **TCP vs UDP socket?** `SOCK_STREAM` reliable connection vs `SOCK_DGRAM` connectionless datagrams.
- **Is a device driver part of the kernel?** In monolithic kernels yes (kernel mode); in microkernels it runs as a user-mode server.

## Summary

- The **kernel** is the resident, privileged core of the OS; user programs reach it only via system calls, interrupts and traps.
- **Dual mode:** mode bit 0 = kernel, 1 = user; privileged instructions trap in user mode; the timer guarantees the kernel regains control.
- A system call = **two mode switches**; a context switch changes the running process.
- **DMA** transfers whole blocks with one interrupt: in the example 40% CPU (interrupt-driven) vs 0.0488% (DMA).
- **Buffering:** $T+C$ → $\max(C,T)+M$ → $\max(C,T)$; in the example 16 → 11 → 10 ms per block.
- **Spooling** queues jobs for non-shareable devices; **caching** keeps fast copies (EAT 20 ns sequential / 19 ns parallel in the example).
- **Sockets** are kernel-managed communication endpoints (IP + port) used through system calls.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter 1 (dual-mode operation, timer, DMA), chapter 2 (system calls), chapter 12 "I/O Systems" (buffering, caching, spooling) and chapter 3 (sockets); Stallings, *Operating Systems*, chapter 11 "I/O Management and Disk Scheduling" (I/O techniques, buffering formulas).
