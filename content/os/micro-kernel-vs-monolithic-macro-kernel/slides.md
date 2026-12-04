# Micro Kernel vs Monolithic Kernel

**One big fast program, or a tiny core with helpers?**

Operating Systems · OS Structure

Note: Open with the analogy: a restaurant where the chef does everything (monolithic) vs a head chef who only passes orders between specialist cooks (microkernel). Ask which kitchen survives one cook getting sick. About 40 minutes.

---

## Today's plan

1. Why structure matters
2. Simple and monolithic kernels
3. Layered approach
4. Microkernel
5. Modules, hybrid, exokernel
6. Comparison, numerical, exam patterns

Note: The comparison table is a guaranteed 5- or 10-mark question. Students should leave able to write it from memory.

---

## Why structure matters

- **Performance:** how many switches per request
- **Reliability:** can one driver crash everything?
- **Security:** how much code is privileged
- **Extensibility, portability**

Principle: separate **mechanism** (how) from **policy** (what)

Note: Give the timer example: the timer is mechanism; the time-slice length is policy. Microkernels push policy out to servers.

---

## Monolithic kernel

```text
 apps | shell | libc                 (user)
 ===== system-call interface =====
 scheduler  memory  VFS  file systems
 IPC  network stack  drivers  IRQs   (kernel, one space)
 hardware
```

Services call each other by **function calls**

Note: Examples: traditional UNIX, Linux, BSD, MS-DOS. Ask: "What happens if the Wi-Fi driver dereferences a null pointer here?" The whole system panics.

---

## Monolithic: pros and cons

| Pros | Cons |
|---|---|
| **Fast**: one trap, function calls | Driver bug crashes system |
| Shared data structures | Huge privileged code (TCB) |
| Mature (Linux, BSD) | Hard to maintain/extend |

Linux adds **loadable modules**, still in kernel mode

Note: Stress: modules do not make Linux a microkernel. They make it a modular monolithic kernel.

---

## Layered approach

| Layer | THE system (Dijkstra, 1968) |
|---|---|
| 5 | operator |
| 4 | user programs |
| 3 | I/O management |
| 2 | operator-process communication |
| 1 | memory and drum management |
| 0 | processor allocation, multiprogramming |

Pro: debug layer by layer · Con: hard to order layers, overhead

Note: Ask: "Should the scheduler be above or below the memory manager?" Each needs the other; that is the layering problem.

---

## Microkernel

```text
 app | file server | driver | net server | pager   (user)
       \_______ messages via kernel _______/
 ===================================================
 MICROKERNEL: IPC | address spaces | threads | IRQ  (kernel)
 hardware
```

Only minimal mechanisms stay privileged

Note: Examples: Mach, QNX, L4, seL4, MINIX 3. Point out that the file system is now an ordinary process.

---

## A request in a microkernel

```text
app --(1) send--> kernel --(2)--> file server
app <--(4)------- kernel <--(3) reply-- file server
```

- 4 mode switches, 2 context switches
- vs monolithic: 2 mode switches, 0 context switches

Note: Have students count the arrows crossing the user/kernel line. This sets up the numerical.

---

## Microkernel: pros and cons

| Pros | Cons |
|---|---|
| Fault isolation: restart failed server | IPC overhead (switches, copies) |
| Tiny TCB, verifiable (seL4) | Complex server/IPC design |
| Extend without reboot | Less mature ecosystem |
| Portable; fits distributed systems | Early Mach was slow |

Note: MINIX 3's reincarnation server restarts crashed drivers automatically. seL4 is formally verified.

---

## Comparison

| | Monolithic | Microkernel |
|---|---|---|
| In kernel | everything | IPC, AS, threads, IRQ |
| Talk by | function calls | messages |
| Size | large | small |
| Speed | **fast** | slower |
| Fault isolation | poor | **good** |
| Examples | Linux, UNIX, BSD | Mach, QNX, L4, MINIX 3 |

Note: Ask students to add two more rows themselves: security (TCB) and extensibility.

---

## Worked example: IPC cost

Mode switch 0.5 µs · context switch 2 µs · FS work 3 µs

| Kernel | Calculation | Time |
|---|---|---|
| Monolithic | 2(0.5) + 3 | **4 µs** |
| Microkernel | 4(0.5) + 2(2) + 3 | **9 µs** |
| Micro + driver server | 8(0.5) + 4(2) + 3 | **15 µs** |

Ratios: 2.25 and 3.75

Note: At 100,000 reads/s: 0.4 s vs 0.9 s of CPU per second. That pressure is why hybrids move servers back into kernel space.

---

## Modular kernels

- Core kernel + **loadable kernel modules** (LKMs)
- Linux: `lsmod`, `insmod`, `modprobe`, `rmmod`
- Solaris: 7 module types (scheduling classes, FS, syscalls, exec formats, STREAMS, misc, drivers)
- Any module can call any other (unlike layers)
- Modules run in **kernel mode** (unlike microkernel)

Note: Ask: "Does a crashing module crash Linux?" Yes, it is privileged code.

---

## Hybrid and exokernel

- **Hybrid:** microkernel design, services in kernel space
- Windows NT/10/11 (kernel + Executive + HAL)
- macOS/iOS XNU = **Mach + BSD** + I/O Kit
- **Exokernel** (MIT): only multiplexes hardware
- Apps link a **library OS** for abstractions

Note: Common viva trap: "Is Windows a microkernel?" Answer: hybrid.

---

## The 1992 debate

- Tanenbaum: "LINUX is obsolete" (microkernels are the future)
- Torvalds: monolithic is simpler and faster
- Verdict: Linux rules servers/phones; microkernels rule safety-critical embedded (QNX, seL4); hybrids on desktops

Note: A nice story for a demo class and a frequent viva question.

---

## Exam patterns

- Differentiate monolithic and microkernel (table)
- Draw microkernel structure
- Functions kept in a microkernel
- Pros/cons with examples
- Layered, modular, hybrid, exokernel: short notes
- Count mode/context switches for a request

Note: In the numerical, always list the switches before multiplying. Partial marks come from the count.

---

## Summary

- Monolithic: all in kernel, fast, fragile
- Microkernel: minimal kernel, servers, robust, slower
- Layered: clean but slow; Modular: LKMs in kernel mode
- Hybrid: Windows, macOS; Exokernel: library OS
- IPC example: 4 µs → 9 µs

**Exercise:** mode switch 1 µs, context switch 3 µs, work 5 µs. Monolithic vs microkernel (one server) time?

Note: Exercise answer: monolithic = 2(1) + 5 = 7 µs; microkernel = 4(1) + 2(3) + 5 = 15 µs; ratio 15/7 ≈ 2.14.
