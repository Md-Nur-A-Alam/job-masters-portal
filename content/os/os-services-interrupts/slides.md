# OS Services & Interrupts

**What the OS offers, and how it gets the CPU's attention**

Operating Systems · OS Structure

Note: Start with: "You press a key while a video is playing. How does the CPU, busy decoding video, even notice?" Collect answers. Today: the ten services the OS provides, and the interrupt mechanism that powers them. About 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. Ten OS services (two groups)
2. Interrupt, trap, exception
3. Interrupt-handling steps
4. Interrupt vector, vectored interrupts, chaining
5. Polling vs interrupts vs DMA (with numbers)
6. Exam patterns

Note: Tell students both halves are guaranteed exam material: "list the services" (10 marks) and "describe interrupt handling" (5–10 marks).

---

## Ten OS services

| Helping the user | Keeping the system efficient |
|---|---|
| 1 User interface (CLI, GUI, touch, batch) | 7 Resource allocation |
| 2 Program execution | 8 Logging / accounting |
| 3 I/O operations | 9 Protection |
| 4 File-system manipulation | 10 Security |
| 5 Communications | |
| 6 Error detection | |

Note: Mnemonic "U-PIFCE + RAPS". Ask: "Which column does error detection belong to?" The textbook puts it with user-helpful services. Draw the layered services figure: users, UI, system calls, services, OS, hardware.

---

## Protection vs security

| | Protection | Security |
|---|---|---|
| Threat | inside the system | outside attackers |
| Tools | mode bit, memory bounds, file permissions | authentication, encryption, firewall, logs |
| Question | who may access what? | is this really the user? |

Note: Example: a process reading another process's memory is a protection problem; a stolen password is a security problem.

---

## What is an interrupt?

- A signal that makes the CPU **suspend** current work, run an **ISR**, then **resume**
- Hardware: signal on the **interrupt-request line**
- Software: **trap** instruction (system call)
- The OS is **interrupt driven**: idle until an event arrives

Note: Analogy: a teacher lecturing (CPU) and a student raising a hand (device). The teacher finishes the sentence (instruction), notes the page (saves PC), answers, then continues.

---

## Interrupt vs trap vs exception

| | Interrupt | Trap | Exception |
|---|---|---|---|
| Source | device | program, on purpose | program error |
| Timing | async | sync | sync |
| Example | disk done, key, timer | read(), fork() | ÷0, page fault |
| Returns to | next instr. | after trap | retry or kill |

Note: Ask: "Is a page fault an interrupt from the disk?" No: it is a synchronous fault raised by the MMU, and the instruction is restarted after the page is loaded.

---

## Handling steps

1. Device raises interrupt line
2. CPU **finishes** current instruction
3. Save **PC + PSW**; kernel mode; mask interrupts
4. Get number → **interrupt vector** → ISR
5. ISR saves regs, **services** device, restores regs
6. **iret**: restore PC/PSW, resume

Note: Phrase to remember: the device raises, the CPU catches, the handler clears. Ask what would break if the PC were not saved: the program could never resume.

---

## Interrupt-driven I/O cycle

```text
 CPU                               I/O controller
 1 driver starts I/O  --------->   2 starts transfer
 3 CPU runs other work             ...
                     <---------    4 done: interrupt
 5 CPU jumps to handler
 6 handler processes data, iret
 7 CPU resumes interrupted task
```

Note: Stress step 3: the CPU is free while the device works. That overlap is the whole point of interrupts.

---

## Interrupt vector

- Table of **ISR addresses**, indexed by interrupt number
- **Vectored:** device supplies the number → direct jump
- **Chaining:** each entry → list of handlers, tried in turn
- **Priority levels:** high can preempt low (nested)

| x86 vector | Meaning |
|---|---|
| 0 · 2 · 13 · 14 | ÷ error · NMI · general protection · page fault |
| 0–31 | exceptions / non-maskable |
| 32–255 | maskable device interrupts |

Note: Ask: why a table rather than searching all devices? Speed: interrupts happen thousands of times per second.

---

## Timer interrupt

- Hardware timer set to fire after a **time slice**
- OS regains control even from an infinite loop
- Setting the timer is **privileged**
- Basis of **preemptive scheduling**

Note: Ask: "Without a timer, what stops a program from running while(1) forever?" Nothing. That is why the timer exists.

---

## Polling vs interrupt vs DMA

| | Polling | Interrupt | DMA |
|---|---|---|---|
| Readiness | CPU asks | device tells | controller handles |
| CPU per unit | check + move | interrupt + move | none |
| Idle cost | high | zero | zero |
| Best for | fast, simple | slow, random | bulk blocks |

Note: Introduce cycle stealing: the DMA controller borrows the memory bus briefly. Then move to the numbers.

---

## Worked example: overhead

500 MHz CPU · poll = 400 cycles

| Device | Events/s | CPU % |
|---|---|---|
| Mouse, 30 polls/s | 30 | **0.0024 %** |
| Floppy 50,000 B/s, 2 B/poll | 25,000 | **2 %** |
| Disk 4,000,000 B/s, 16 B/poll | 250,000 | **20 %** |

$$\text{CPU\%} = \frac{\text{events/s} \times \text{cycles/event}}{\text{clock rate}} \times 100$$

Note: Work the disk line on the board: 4,000,000/16 = 250,000; × 400 = 100,000,000; ÷ 500,000,000 = 20 %.

---

## Same disk: interrupt vs DMA

- Interrupt, 500 cycles per 16 B: 250,000 × 500 = 125 M → **25 %** (busy)
  - busy only 10 % of the time → **2.5 %** average
- DMA, 8,000 B blocks, 1,000 setup + 500 interrupt:
  - 500 blocks/s × 1,500 = 750,000 → **0.15 %**

Note: Key lesson: interrupts beat polling only because idle time is free; for a constantly busy fast device, DMA is the real answer.

---

## Top half, bottom half

- Keep ISRs **short**: latency for other interrupts
- **Top half:** acknowledge, grab urgent data (interrupts masked)
- **Bottom half:** rest of the work later (softirq, tasklet; Windows DPC)
- **Interrupt latency** = arrival → ISR start

Note: Link to real-time systems: bounded latency is a design requirement there.

---

## Exam patterns

- List and explain **10 services** (with figure)
- **Protection vs security**
- **Interrupt handling** steps + I/O cycle figure
- **Interrupt vs trap vs exception**
- Vectored interrupt, vector, chaining
- **CPU % numerical** for polling / interrupt / DMA

Note: Remind: for handling steps, examiners look for "save PC and status", "interrupt vector", "return from interrupt".

---

## Summary

- Services: **6 for the user**, **4 for efficiency and safety**
- Interrupt = async device signal; trap = deliberate; exception = error
- Save state → vector → ISR → restore → iret
- Vector table gives direct dispatch; x86 0–31 exceptions, 32–255 maskable
- CPU % = events/s × cycles ÷ clock

**Exercise:** a keyboard produces 10 characters/s; each interrupt costs 500 cycles on a 500 MHz CPU. CPU %? And if instead it is polled 100 times/s at 400 cycles per poll?

Note: Exercise answer: interrupts 10 × 500 = 5,000 cycles/s → 0.001 %; polling 100 × 400 = 40,000 cycles/s → 0.008 %. Both are tiny; interrupts cost 8 times less here.
