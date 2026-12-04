# OS Services & Interrupts

> **In one line:** An operating system offers a fixed set of **services** to users and programs (user interface, program execution, I/O, files, communication, error detection, resource allocation, accounting, protection, security), and it delivers most of them by reacting to **interrupts**: signals that make the CPU stop what it is doing, run the right handler, and resume.
>
> **বাংলায়:** OS ব্যবহারকারী ও প্রোগ্রামকে দশটা মূল সেবা দেয় (UI, program চালানো, I/O, file, communication, error ধরা, resource ভাগ করা, হিসাব রাখা, protection, security)। আর OS আসলে "interrupt-driven": কোনো device কাজ শেষ করলে বা প্রোগ্রাম system call করলে interrupt আসে, CPU তখন সংশ্লিষ্ট handler চালিয়ে আবার আগের কাজে ফিরে যায়।

**Learning objectives.** After this lecture you can:

1. List and explain the **10 OS services**, and separate *user-helpful* services from *system-efficiency* services.
2. Define **interrupt**, **trap** and **exception**, and classify interrupts (hardware/software, maskable/non-maskable, synchronous/asynchronous).
3. Describe the **interrupt-handling steps** and draw the interrupt-driven I/O cycle and timeline.
4. Explain the **interrupt vector**, **vectored interrupts**, interrupt chaining and priority levels.
5. Compare **polling, interrupt-driven I/O and DMA**, and compute the CPU overhead of each.

**Where it sits.** This topic follows *OS definition & architecture* and *Kernel* (user/kernel mode) and sits beside *API & system call* (a system call is a software interrupt). It prepares you for *CPU scheduling* (the timer interrupt makes preemption possible), *I/O systems* (DMA, buffering) and *Virtual memory* (page faults are exceptions).

## 1. Operating-system services

Silberschatz describes the OS as providing "an environment for the execution of programs" through services. The standard picture places the services between user programs and the hardware:

```text
 +-------------------------------------------------------------+
 |                user and other system programs               |
 +-------------------------------------------------------------+
 |        GUI      |   touch screen   |   command line  (UI)   |
 +-------------------------------------------------------------+
 |                       system calls                          |
 +-------------------------------------------------------------+
 | program  | I/O        | file    | communi- | resource   | accounting |
 | execution| operations | systems | cation   | allocation |            |
 |          |            |         |          |            |            |
 | error detection                 | protection and security          |
 +-------------------------------------------------------------+
 |                     operating system                        |
 +-------------------------------------------------------------+
 |                         hardware                            |
 +-------------------------------------------------------------+
```

### 1.1 The 10 services (exam list)

The textbook groups protection and security together; Bangladeshi exam keys usually count them separately, giving **ten**.

**A. Services that help the user (convenience)**

1. **User interface (UI).** Almost every OS has one: a **command-line interface** (CLI: shell, `bash`, `cmd`), a **graphical user interface** (GUI: windows, menus, mouse), a **touch-screen interface** (mobile), or a **batch interface** (commands in files).
2. **Program execution.** Load a program into memory, run it, and end it either normally or abnormally (reporting the error). Involves `fork`/`exec`, loader, scheduler.
3. **I/O operations.** A running program may need I/O to a file or a device. For efficiency and protection, users cannot control devices directly; the OS must provide the means (drivers, buffering, spooling).
4. **File-system manipulation.** Create, delete, read, write, search files and directories; list file information; manage permissions.
5. **Communications.** Exchange information between processes on the same computer or across a network, through **shared memory** or **message passing** (pipes, sockets, signals).
6. **Error detection.** The OS must be constantly aware of possible errors: in the CPU and memory hardware (memory error, power failure), in I/O devices (parity error, printer out of paper), and in user programs (arithmetic overflow, illegal memory access). For each it takes the right action and helps debugging.

**B. Services that keep the system itself efficient (sharing)**

7. **Resource allocation.** With multiple users or jobs, CPU cycles, main memory, file storage and I/O devices must be allocated (CPU scheduling, memory allocation, device allocation).
8. **Logging / accounting.** Keep track of which users use how much and what kinds of resources, for billing or for usage statistics that help tune the system.
9. **Protection.** Ensure that all access to system resources is **controlled**: one process must not interfere with another or with the OS (memory protection, file permissions, mode bit).
10. **Security.** Defend the system from **outsiders**: user authentication (passwords, biometrics), defending external I/O devices and network connections against invalid access, logging break-in attempts.

> **Key idea:** Services 1–6 make the computer **convenient** for users; services 7–10 make a **shared** computer run **efficiently and safely**. This split is exactly how Silberschatz organises them and earns an extra mark when you state it.

**Protection vs security** (a favourite short question):

| | Protection | Security |
|---|---|---|
| Threat | Internal: processes/users inside the system | External: intruders, malware, network attacks |
| Mechanism | Access control, mode bit, memory bounds, file permissions | Authentication, encryption, firewalls, audit logs |
| Question it answers | "Who may access what?" | "Is this really the user, and is the system defended?" |

> **বাংলায়:** প্রথম ছয়টি service (UI, program execution, I/O, file, communication, error detection) ব্যবহারকারীর সুবিধার জন্য; পরের চারটি (resource allocation, accounting, protection, security) একসাথে অনেকে ব্যবহার করলেও সিস্টেম যেন দক্ষ ও নিরাপদ থাকে তার জন্য। Protection ভেতরের নিয়ন্ত্রণ, security বাইরের আক্রমণ ঠেকানো।

## 2. What is an interrupt?

An **interrupt** is a signal to the CPU, generated by hardware or software, indicating an event that needs immediate attention. On receiving it, the CPU **suspends** the current instruction stream, **transfers control** to an **interrupt service routine (ISR)** (also called an *interrupt handler*), and when the ISR finishes, **resumes** the interrupted computation as if nothing happened.

Hardware signals an interrupt by sending a signal on the **interrupt-request line**, typically by way of the system bus. Software causes one by executing a special instruction (a **system call** / **trap**).

> **Key idea:** A modern operating system is **interrupt driven**. If there are no processes to run, no I/O devices to service and no users to respond to, the OS sits idle waiting for something to happen. Events are almost always signalled by an interrupt or a trap.

### 2.1 Interrupt, trap and exception

The three words are used loosely in books; the clean exam version is:

| | **Interrupt** (hardware interrupt) | **Trap** (software interrupt) | **Exception** (fault) |
|---|---|---|---|
| Source | External device: disk, NIC, keyboard, timer | Deliberate instruction in the program (`syscall`, `int 0x80`, `svc`) | Error caused by the current instruction |
| Timing | **Asynchronous**: can arrive between any two instructions | **Synchronous**: always at that instruction | **Synchronous** |
| Intended? | Yes (device wants service) | Yes (program wants a service) | No (something went wrong) |
| Return to | Next instruction | Instruction **after** the trap | Usually **re-executes** the faulting instruction (page fault) or the process is killed (divide by zero) |
| Examples | Disk read complete, key pressed, timer tick, packet arrived | `read()`, `write()`, `fork()` system calls, breakpoint `int 3` | Divide by zero, invalid opcode, page fault, protection fault |

Silberschatz's wording: "A **trap** (or an **exception**) is a software-generated interrupt caused either by an error (division by zero, invalid memory access) or by a specific request from a user program that an operating-system service be performed (a system call)." So a textbook answer may call all synchronous events *traps*; mention both naming conventions if the question is ambiguous.

Intel further splits exceptions into **faults** (restartable; return to the faulting instruction, e.g. page fault), **traps** (return to the next instruction, e.g. breakpoint, overflow) and **aborts** (unrecoverable, e.g. machine check, double fault).

### 2.2 Other classifications

| Basis | Kinds |
|---|---|
| Can it be disabled? | **Maskable** (normal device interrupts; the CPU can turn them off during critical work) vs **non-maskable (NMI)** (unrecoverable memory errors, watchdog, power failure) |
| Who signals | Hardware vs software |
| Timing | Asynchronous (devices) vs synchronous (traps, exceptions) |
| Trigger style | Edge-triggered vs level-triggered (hardware detail) |
| Number of sources per line | Shared (needs chaining/polling of handlers) vs dedicated |

> **বাংলায়:** Interrupt আসে বাইরের device থেকে, যেকোনো সময় (asynchronous)। Trap প্রোগ্রাম ইচ্ছা করে করে (system call), আর exception হয় ভুলের কারণে (শূন্য দিয়ে ভাগ, page fault); এই দুটো synchronous, অর্থাৎ নির্দিষ্ট instruction-এর সাথেই ঘটে।

## 3. Interrupt handling: the steps

The **basic interrupt mechanism** works as follows. The CPU hardware has a wire, the interrupt-request line, that it senses **after executing every instruction**.

```text
           +------------------------------------------+
           |  CPU executing user/kernel instructions  |
           +------------------------------------------+
                             |
          after each instruction: interrupt line raised?
                 no  <-------+-------> yes
                 |                      |
         fetch next instruction   1. finish current instruction
                                  2. disable (or mask lower) interrupts
                                  3. save PC + status (PSW) on the stack
                                  4. switch to kernel mode
                                  5. read interrupt number from controller
                                  6. jump to ISR via INTERRUPT VECTOR[number]
                                             |
                                  7. ISR saves registers it will use
                                  8. ISR services the device
                                     (copy data, wake waiting process,
                                      acknowledge the controller)
                                  9. restore registers
                                 10. return-from-interrupt (iret):
                                     restore PC + PSW, re-enable interrupts
                                             |
                       resume interrupted computation (maybe a
                       different process if the scheduler decided)
```

In words, as an exam answer:

1. **Device raises the interrupt** on the interrupt-request line (the device *raises* the interrupt, the CPU *catches* it, the handler *clears* it).
2. **CPU completes the current instruction** (interrupts are recognised only between instructions).
3. **CPU saves the state** needed to resume: at least the **program counter** and **processor status word**, usually on the kernel stack.
4. **CPU switches to kernel mode** and typically **disables or masks** further interrupts of equal or lower priority.
5. **CPU identifies the source**: reads an interrupt number from the interrupt controller (or polls devices).
6. **CPU jumps to the ISR** through the **interrupt vector** (address table indexed by that number). This is the *dispatch*.
7. **ISR saves** any additional registers it will change.
8. **ISR services the interrupt**: e.g. moves data from the controller buffer, marks the I/O complete, wakes the process waiting for it, acknowledges the controller.
9. **ISR restores** the saved registers.
10. **Return-from-interrupt instruction** restores PC and status and re-enables interrupts; the interrupted program continues. If the interrupt made a higher-priority process ready, the scheduler may run that one instead.

### 3.1 The interrupt-driven I/O cycle (Silberschatz figure)

```text
        CPU                                   I/O controller
  1  device driver initiates I/O  ---------->  2  initiates I/O
                                                  ...
  3  CPU executing other work; checks for       device works
     interrupts between instructions             |
                                                 v
                                   <-------  4  input ready / output done
                                                 or error: generates
                                                 interrupt signal
  5  CPU receives interrupt,
     transfers control to interrupt handler
  6  interrupt handler processes data,
     returns from interrupt
  7  CPU resumes processing of
     interrupted task
```

### 3.2 Interrupt timeline for a single process doing output

```text
 CPU   user process  |##########|      |####|          |#######
       I/O int. proc.           |##|         |##|
 I/O   idle          ----|          |------|    |-----------
       transferring      |##########|      |####|
                         ^          ^      ^    ^
                  I/O request  transfer  I/O   transfer
                               done   request  done
```

The CPU does useful work while the device transfers; it pays only for the short handler bursts (`##` in the second row).

> **বাংলায়:** প্রতিটা instruction শেষে CPU interrupt line দেখে। Interrupt থাকলে PC আর status save করে, kernel mode-এ গিয়ে interrupt vector থেকে ঠিক ISR-এ লাফ দেয়; ISR কাজ শেষ করলে iret দিয়ে আগের জায়গায় ফেরে। মনে রাখো: device raises, CPU catches, handler clears।

## 4. Interrupt vector and vectored interrupts

**Interrupt vector.** A table of pointers (addresses of ISRs) stored in low memory (or pointed to by a CPU register, e.g. the IDTR on x86). The interrupt number, supplied with the interrupt request, is used as an **index** to find the handler *without searching*. This is fast, which matters because interrupts are frequent.

**Vectored interrupt.** The interrupting device itself supplies the vector number (through the interrupt controller), so the CPU jumps straight to the right handler. The alternative is a **non-vectored (polled) interrupt**: one generic handler polls every device to see which one interrupted, which is simpler hardware but slower.

**Interrupt chaining.** Computers have more devices than vector entries. Each vector entry points to the head of a **list of handlers**; when an interrupt arrives, the handlers on that list are called one by one until one claims it. This is a compromise between a huge table and pure polling.

**Intel x86 event-vector table** (the textbook figure, shortened):

| Vector | Description |
|---|---|
| 0 | divide error |
| 1 | debug exception |
| 2 | **null interrupt / NMI** (non-maskable) |
| 3 | breakpoint |
| 4 | INTO-detected overflow |
| 5 | bound range exception |
| 6 | invalid opcode |
| 7 | device not available |
| 8 | double fault |
| 9 | coprocessor segment overrun (reserved) |
| 10 | invalid task state segment |
| 11 | segment not present |
| 12 | stack fault |
| 13 | general protection |
| 14 | **page fault** |
| 15 | (Intel reserved, do not use) |
| 16 | floating-point error |
| 17 | alignment check |
| 18 | machine check |
| 19–31 | (Intel reserved) |
| 32–255 | **maskable interrupts** (device interrupts, OS-chosen, e.g. system-call vector 0x80 on old Linux) |

So vectors **0–31** are **non-maskable** events and exceptions, and **32–255** are **maskable** device interrupts.

**Interrupt priority levels.** The CPU can defer low-priority interrupts while handling high-priority ones, and a higher-priority interrupt may **preempt** a lower-priority ISR (**nested interrupts**). Typical order: machine check/power failure > timer > disk > network > keyboard.

**Who identifies the device? Three methods** (also asked as a short question):

| Method | How | Speed |
|---|---|---|
| Polling (software poll) | Common ISR asks each device's status register in turn | Slow, simple |
| Daisy chain | Acknowledge line passes device to device; the first requesting device puts its vector on the bus | Hardware priority by position |
| Vectored via interrupt controller (PIC/APIC) | Controller sends the vector number | Fast, standard today |

> **বাংলায়:** Interrupt vector হলো ISR-এর address-এর টেবিল; interrupt number দিয়ে index করে সরাসরি handler পাওয়া যায়, খুঁজতে হয় না। Device নিজেই number পাঠালে সেটা vectored interrupt। x86-এ 0–31 হলো exception/NMI, 32–255 maskable device interrupt।

## 5. Special interrupts every OS relies on

- **Timer interrupt.** A hardware timer is set to interrupt after a fixed period (a *time slice*). It guarantees the OS regains control even if a user program loops forever. Setting the timer is a **privileged** instruction. Without it, preemptive scheduling is impossible.
- **System-call trap.** The only legal, requested entry into the kernel (see *API & system call*).
- **Page fault.** Raised when a process touches a page not in memory; the OS loads the page and **restarts** the same instruction.
- **Power-fail / machine-check NMI.** Gives the OS a few milliseconds to save critical state.

> **বাংলায়:** Timer interrupt না থাকলে কোনো প্রোগ্রাম infinite loop-এ ঢুকলে OS আর কখনো CPU ফেরত পেত না; তাই timer set করা privileged instruction, আর এটাই preemptive scheduling সম্ভব করে।

## 6. Polling vs interrupt-driven I/O vs DMA

There are three ways for the CPU to move data to or from a device:

```text
 POLLING (programmed I/O)          INTERRUPT-DRIVEN I/O            DMA
 CPU: loop                         CPU: start I/O, do other work   CPU: program DMA controller
   read status register              <- interrupt per byte/word        (source, dest, count)
   if ready: move one word           ISR moves one word              DMA moves whole block
 (busy-waiting)                                                       over the bus by itself
                                                                    <- ONE interrupt per block
```

| | Polling | Interrupt-driven | DMA |
|---|---|---|---|
| Who checks readiness | CPU, repeatedly (busy-wait) | Device tells CPU | Device + DMA controller |
| CPU involvement per data unit | Check + move | Interrupt + move | **None** (only setup + completion interrupt) |
| Overhead when device is idle | **High** (keeps polling) | Zero | Zero |
| Overhead for fast block devices | High | High (one interrupt per word) | **Low** |
| Best for | Very fast or very simple devices, when the wait is short | Slow, unpredictable devices (keyboard, mouse) | Bulk transfers (disk, network, GPU) |
| Extra hardware | None | Interrupt controller | DMA controller; **cycle stealing** on the bus |

**Cycle stealing.** While the DMA controller uses the memory bus, the CPU may be briefly prevented from accessing memory; it can still use its caches. This slows the CPU slightly but total throughput rises sharply.

### 6.1 Worked example: CPU overhead (a classic numerical)

A **500 MHz** CPU (500 × 10⁶ cycles/s). One poll costs **400 cycles**. Compute the fraction of CPU time spent on I/O.

**(a) Mouse, polled 30 times per second.**
Cycles/s = 30 × 400 = 12,000. Fraction = 12,000 / 500,000,000 = **0.0024 %**. Negligible: polling a slow device at a low rate is fine.

**(b) Floppy disk, 50,000 bytes/s, transferred 2 bytes per poll** (must not miss data).
Polls/s = 50,000 / 2 = 25,000. Cycles/s = 25,000 × 400 = 10,000,000. Fraction = **2 %**.

**(c) Hard disk, 4,000,000 bytes/s, 16 bytes per poll.**
Polls/s = 4,000,000 / 16 = 250,000. Cycles/s = 250,000 × 400 = 100,000,000. Fraction = **20 %**. Far too much.

**(d) Same disk, interrupt-driven, 500 cycles per interrupt (per 16-byte transfer).**
Cycles/s = 250,000 × 500 = 125,000,000 → **25 %** while the disk is transferring. If the disk is busy only 10 % of the time, the average is **2.5 %**; interrupts win only because idle time costs nothing.

**(e) Same disk with DMA, 8,000-byte blocks, 1,000 cycles to set up + 500 cycles for the completion interrupt.**
Blocks/s = 4,000,000 / 8,000 = 500. Cycles/s = 500 × 1,500 = 750,000. Fraction = **0.15 %**.

| Method | CPU fraction (disk busy) |
|---|---|
| Polling | 20 % |
| Interrupt per 16 B | 25 % |
| DMA per 8,000 B | **0.15 %** |

**Self-check:** every fraction = (events per second × cycles per event) / clock rate. If you get a number above 100 %, the device cannot be served that way at all.

**Interrupt load example.** A timer interrupts **1,000 times per second** and each handler takes **20 µs**. CPU time used = 1,000 × 20 µs = 20 ms per second = **2 %**.

> **বাংলায়:** Polling-এ CPU বারবার device-কে জিজ্ঞেস করে (busy waiting); interrupt-এ device নিজে CPU-কে জানায়; DMA-তে পুরো block CPU ছাড়াই memory-তে চলে যায়, শেষে একটা মাত্র interrupt আসে। দ্রুত disk-এর জন্য DMA সবচেয়ে কম CPU খরচ করে (উদাহরণে 0.15%)।

## 7. Interrupt latency and deferred work

**Interrupt latency** is the time from the interrupt's arrival to the start of the ISR. It grows when interrupts are disabled for long periods, so kernels keep ISRs short and **split** them:

- **Top half (first-level handler):** runs immediately with interrupts masked; acknowledges the device, copies urgent data, schedules the rest.
- **Bottom half (second-level, deferred):** runs later with interrupts enabled (Linux *softirqs*, *tasklets*, *workqueues*; Windows **DPC**, deferred procedure calls).

Real-time systems care most about bounded interrupt latency, which is why they minimise the time interrupts are disabled.

> **বাংলায়:** ISR যত লম্বা, অন্য interrupt তত দেরিতে সাড়া পায়। তাই জরুরি অংশ (top half) সাথে সাথে চলে, বাকি কাজ (bottom half / DPC) পরে interrupt চালু রেখে করা হয়।

## 8. Exam variants you must be able to solve

| Asked | What to write |
|---|---|
| "List and explain the services of an OS (10 marks)." | Figure + ten services split into user-helpful and efficiency groups, one or two lines each |
| "Differentiate protection and security." | Table in Section 1 |
| "What is an interrupt? Describe interrupt handling." | Definition + the 10 steps + interrupt-driven I/O cycle figure |
| "Interrupt vs trap vs exception." | The three-column table: source, synchronous?, return point, examples |
| "What is a vectored interrupt / interrupt vector / interrupt chaining?" | Section 4 |
| "Why is a timer needed?" | OS must regain control from a looping program; preemptive scheduling |
| "Compare polling, interrupts and DMA." | Table + overhead calculation |
| Numerical: "% of CPU used for polling/interrupts/DMA" | events/s × cycles/event ÷ clock rate |
| MCQ: "Page fault is a …" | Exception (fault), synchronous, restartable |

## 9. Common mistakes

- Listing only five or six services, or mixing *services* with *components* (process manager, memory manager are components, not services).
- Saying a page fault is a "hardware interrupt from the disk". It is a **synchronous exception** raised by the MMU for the current instruction.
- Writing that the CPU checks interrupts "continuously in the middle of instructions". It checks **after each instruction**.
- Forgetting to **save the PC and status** in the handling steps, or forgetting **return-from-interrupt**.
- Treating protection and security as the same thing.
- In overhead numericals, mixing up cycles and seconds, or dividing bytes/s by the wrong transfer size.
- Claiming interrupts are always better than polling. For a very fast device with a short wait, or a device that is always busy, polling can be cheaper.

## 10. Viva quick answers

- **What is an interrupt?** A hardware or software signal that makes the CPU suspend the current execution, run an interrupt service routine, and then resume.
- **What is an ISR?** The kernel routine that services a particular interrupt (also *interrupt handler*).
- **Trap vs interrupt?** A trap is synchronous and caused by the running program (system call or error); a hardware interrupt is asynchronous and caused by a device.
- **Is a page fault an interrupt?** It is an exception (fault): synchronous, and the faulting instruction is restarted.
- **What is the interrupt vector?** A table of ISR addresses indexed by interrupt number.
- **Vectored interrupt?** The device supplies the vector number, so the CPU jumps directly to the handler without polling.
- **Interrupt chaining?** Each vector entry points to a list of handlers that are tried in turn, used when devices outnumber vector entries.
- **Maskable vs non-maskable?** Maskable interrupts can be disabled by the CPU; NMIs (e.g. memory errors) cannot. On x86, vectors 0–31 non-maskable/exceptions, 32–255 maskable.
- **Why a timer interrupt?** To ensure the OS regains control from a user program and to support time-sharing.
- **Why DMA?** To move large blocks without the CPU handling every byte; only one interrupt per block.
- **Name the 10 services.** UI, program execution, I/O operations, file-system manipulation, communications, error detection, resource allocation, accounting, protection, security.
- **What is cycle stealing?** The DMA controller occasionally takes the memory bus from the CPU to transfer data.

## Summary

- **Ten OS services:** UI, program execution, I/O, file system, communications, error detection (user convenience); resource allocation, accounting, protection, security (system efficiency and safety).
- **Interrupt** = asynchronous hardware signal; **trap** = deliberate software interrupt (system call); **exception** = synchronous error (divide by zero, page fault).
- **Handling:** finish instruction → save PC/PSW → kernel mode, mask → identify via **interrupt vector** → ISR → restore → `iret`.
- **Vectored interrupts** index a table directly; **chaining** handles more devices than vectors; x86: 0–31 exceptions/NMI, 32–255 maskable.
- **Polling vs interrupts vs DMA:** overhead = events/s × cycles/event ÷ clock; for a 4 MB/s disk on a 500 MHz CPU: 20 %, 25 %, **0.15 %**.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, "Introduction" (interrupts, dual mode, timer) and "Operating-System Structures" (OS services); Stallings, *Operating Systems*, "Computer System Overview" (interrupts, I/O techniques); Tanenbaum & Bos, *Modern Operating Systems*, "I/O" (interrupts, DMA).
