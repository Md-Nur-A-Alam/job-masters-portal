# Kernel

**The privileged core that every program must ask for help**

Operating Systems · OS Structure

Note: Start with a question: "Can your C program write directly to the disk controller?" Most will say yes; show that on any modern OS it will be killed. Today we see why. About 40 minutes plus exercise.

---

## Today's plan

1. What the kernel is and does
2. Kernel mode vs user mode, the mode bit
3. System calls: mode switch vs context switch
4. I/O: polling, interrupts, DMA
5. Buffering, spooling, caching
6. Sockets

Note: Tell students the syllabus lists "DMA, buffering, sockets" under kernel because all three are kernel services. Each gets a numerical or a figure.

---

## What is the kernel?

- Core of the OS, **always resident** in memory
- Runs in **kernel (privileged) mode**
- Manages CPU, memory, devices, files, IPC, network
- Entry only via **system calls, interrupts, traps**

> "The one program running at all times"

Note: Contrast with the shell and GUI, which are user-mode programs. Ask: "Is the C library part of the kernel?" (No, it is user-mode code that issues system calls.)

---

## Kernel mode vs user mode

| | Kernel mode | User mode |
|---|---|---|
| Mode bit | **0** | **1** |
| Instructions | all | non-privileged only |
| Memory | all | own space |
| Fault effect | whole system | one process |
| x86 / ARM | ring 0 / EL1 | ring 3 / EL0 |

Note: Write "0 = kernel" big on the board. Many students reverse it. Ask why a crash in kernel mode is worse.

---

## Privileged instructions

- Set the **timer**
- I/O instructions, device registers
- Enable/disable **interrupts**
- Load page-table / base-limit registers
- Halt the CPU, change mode

**Not privileged:** the trap/`syscall` instruction itself

Note: Ask the trick question: "Should the system-call instruction be privileged?" If it were, no user program could ever call the kernel.

---

## How the mode changes

```text
 USER (bit=1) --interrupt/trap/syscall--> KERNEL (bit=0)
              <--return-from-trap (iret)--
```

- Hardware sets bit 0 and jumps to a **kernel-chosen** address
- Kernel sets bit 1 with a privileged return
- **Timer** guarantees the kernel gets control back

Note: Emphasise that the user cannot choose where kernel execution starts; the interrupt vector decides.

---

## A system call: read()

```text
app: read(fd,buf,n)
libc: syscall number -> register; `syscall`
      ---- mode switch to kernel ----
kernel: sys_call_table[n] -> sys_read()
      ---- mode switch to user ----
app: continues with the return value
```

1 system call = **2 mode switches**

Note: Ask: "A program makes 3 system calls. How many mode switches?" Answer: 6.

---

## Mode switch vs context switch

| | Mode switch | Context switch |
|---|---|---|
| Changes | privilege level | running process |
| Saves | few registers | full PCB, maybe page tables |
| Cost | small | larger |
| Every syscall? | yes | no |

Note: A mode switch can happen without a context switch (getpid). A blocking read usually causes both.

---

## Three ways to do I/O

| Technique | Data mover | Interrupts |
|---|---|---|
| Programmed (polling) | CPU, busy-waits | none |
| Interrupt-driven | CPU | one per byte/word |
| **DMA** | DMA controller | **one per block** |

Note: Analogy: polling = checking the door every minute; interrupts = doorbell for every parcel; DMA = a courier puts the whole delivery in the room and rings once.

---

## DMA steps

1. Driver programs controller: **address, count, direction**
2. CPU continues other work
3. Controller moves block to memory (**cycle stealing**)
4. **One interrupt** when count = 0

DMA setup is kernel-only: it uses physical addresses

Note: Draw CPU, memory, DMA controller and device on a bus. Ask: "Why can't a user program set up DMA?" It could overwrite any memory.

---

## Worked example: CPU cost

Device: 100,000 bytes/s

| Method | CPU time per second |
|---|---|
| Interrupt per byte, 4 µs | 100,000 × 4 µs = **0.4 s (40%)** |
| DMA, 4,096-B blocks, 20 µs/block | 24.414 × 20 µs = **488.3 µs (0.0488%)** |

At 2 MB/s, 2 µs/byte → 4 s per second: impossible

Note: Do the arithmetic on the board. Stress that DMA cost depends on blocks, interrupt cost on bytes.

---

## Buffering: why and how

- Speed mismatch · size mismatch · copy semantics
- **Single** buffer: device fills, OS moves to user
- **Double** buffer: fill one while the other is used
- **Circular**: ring of n buffers for bursts

| None | Single | Double |
|---|---|---|
| $T+C$ | $\max(C,T)+M$ | $\max(C,T)$ |

Note: Define T = input time per block, C = compute time per block, M = move time. Copy semantics: write() copies your buffer so later changes don't matter.

---

## Worked example: buffering

T = 10 ms, C = 6 ms, M = 1 ms, 100 blocks

| Scheme | Per block | 100 blocks |
|---|---|---|
| None | 16 ms | 1,600 ms |
| Single | 11 ms | 1,100 ms |
| Double | 10 ms | 1,000 ms |

Note: Ask: "Why can't double buffering go below 10 ms here?" Because the device itself needs 10 ms per block; the job is I/O bound.

---

## Spooling vs buffer vs cache

| | Holds | Example |
|---|---|---|
| Buffer | only copy, in transit | network receive buffer |
| Cache | extra fast copy | disk-block cache |
| Spool | disk queue of whole jobs | printer queue |

Cache EAT (h = 0.9, 10 ns / 100 ns): **20 ns** sequential, **19 ns** parallel

Note: Spooling = Simultaneous Peripheral Operations On-Line. Printer can't interleave two documents, so jobs wait on disk.

---

## Sockets

- **Endpoint for communication** = IP + port (e.g. `161.25.19.8:1625`)
- Kernel object: TCP/IP stack + buffers; app sees a **file descriptor**
- `SOCK_STREAM` (TCP) · `SOCK_DGRAM` (UDP) · `AF_UNIX` (local)

```text
server: socket bind listen accept read/write close
client: socket connect write/read close
```

Note: Every one of these is a system call. accept() blocks, causing a context switch. Ports below 1024 need privilege.

---

## Exam patterns

- Define kernel; list functions
- Dual mode, mode bit, privileged instructions
- Mode switch vs context switch
- DMA figure; CPU % vs interrupt-driven
- Buffering times; buffer vs cache vs spool
- Socket definition; client–server calls

Note: Remind students to state the model (sequential/parallel) in any cache EAT answer.

---

## Summary

- Kernel = resident, privileged core
- Bit **0 = kernel**, 1 = user; entry only by trap/interrupt
- Syscall = 2 mode switches; context switch is different
- DMA: one interrupt per **block**
- Buffers: $T+C$ → $\max(C,T)+M$ → $\max(C,T)$
- Socket = IP + port, managed by the kernel

**Exercise:** T = 5 ms, C = 8 ms, M = 1 ms. Time per block with no, single and double buffering?

Note: Exercise answer: none = 5 + 8 = 13 ms; single = max(8,5) + 1 = 9 ms; double = max(8,5) = 8 ms. The job is compute bound, so double buffering runs at the speed of C.
