# Virtual Memory & Thrashing

> **In one line:** Virtual memory lets a process run with only part of it in RAM: pages are loaded on demand when a page fault occurs, frames are shared out among processes by an allocation policy, and if processes get fewer frames than their working sets need, the system spends its time paging instead of computing. That collapse is **thrashing**.
>
> **বাংলায়:** Virtual memory-র মূল কথা: পুরো program RAM-এ না এনেও চালানো যায়; যে page দরকার, শুধু সেটা তখনই আনা হয় (demand paging)। কিন্তু প্রতিটা process-কে তার দরকারি page-গুলোর (working set) জন্য যথেষ্ট frame না দিলে CPU কাজ না করে শুধু page আনা-নেওয়া করে। একেই thrashing বলে।

**Learning objectives.** After this lecture you can:

1. Define virtual memory and explain **demand paging**, the valid–invalid bit and **pure demand paging**.
2. List the **steps of page-fault handling** in order and explain why the faulting instruction must be restarted.
3. Compute the **effective access time (EAT)** with page faults, find the maximum page-fault rate for a target slowdown, and handle the dirty-page and TLB variants.
4. Explain **copy-on-write** and why it makes `fork()` fast.
5. Compute frame allocation by **equal**, **proportional** and **priority** schemes, and compare **global and local replacement**.
6. Explain **thrashing**, its cause, and its cures: the **locality model**, the **working-set model** and **page-fault frequency (PFF)** control.

**Where it sits.** This topic builds on *Paging math* (page tables, TLB, address translation) and leads straight into *Page replacement hit/miss math* (FIFO, LRU, Optimal: what to evict when no frame is free). Thrashing ties back to *CPU scheduling basics*: the long-term scheduler's degree of multiprogramming. Swap space lives on disk, so *Disk scheduling* decides how fast a page fault can be served.

## 1. What virtual memory is

**Virtual memory** separates the *logical* memory a programmer sees from the *physical* memory that exists. A process gets a large, contiguous **virtual address space**; only the parts actually being used need to be in physical frames, and the rest stays on the **backing store** (swap space on disk or SSD).

```text
  Virtual address space (process A)        Physical memory           Backing store (swap)
  +-------------------+  page 0  ------>   +-----------+ frame 0      +------------------+
  |  code             |  page 1  ----+     |  A: page 0|              | A: page 2, 3, 5  |
  +-------------------+  page 2  (disk)    +-----------+ frame 1      | B: page 1, 4     |
  |  data             |  page 3  (disk)    |  B: page 0|              +------------------+
  +-------------------+  page 4  --+  +--> +-----------+ frame 2
  |  heap   (grows ↓) |  page 5  (disk)    |  A: page 1|
  |       ...         |            +-----> +-----------+ frame 3
  |  stack  (grows ↑) |                    |  A: page 4|
  +-------------------+                    +-----------+
```

Benefits (Silberschatz lists these):

- A program can be **larger than physical memory**.
- **More processes** fit in memory at once → higher CPU utilisation and throughput.
- **Less I/O** to load or swap a program, so programs start faster.
- Easy **sharing** of libraries and memory, and fast process creation (copy-on-write).

Virtual memory is usually implemented by **demand paging**; *demand segmentation* is possible but rare.

> **বাংলায়:** প্রোগ্রামার একটা বড়, টানা address space দেখে; কিন্তু বাস্তবে তার অল্প কিছু অংশ RAM-এ থাকে, বাকিটা disk-এর swap space-এ।

## 2. Demand paging

**Demand paging** loads a page into memory **only when it is referenced**, never in advance. The module that does it is sometimes called a **lazy swapper** or **pager** (a *swapper* moves whole processes; a *pager* moves individual pages).

### 2.1 The valid–invalid bit

Each page-table entry carries a **valid–invalid bit**:

- `v` (valid): the page is legal **and** is in memory; the entry holds its frame number.
- `i` (invalid): the page is either outside the process's address space, **or** legal but currently on disk.

```text
 Page table                     Physical memory
 page | frame | bit
 -----+-------+----             frame 4: page 0
   0  |   4   |  v              frame 6: page 2
   1  |   -   |  i   (on disk)  frame 9: page 5
   2  |   6   |  v
   3  |   -   |  i   (on disk)
   4  |   -   |  i   (on disk)
   5  |   9   |  v
   6  |   -   |  i   (not part of the process: illegal)
```

Accessing a page marked `i` traps to the OS: a **page fault**.

### 2.2 Pure demand paging and locality

**Pure demand paging** starts a process with **no pages** in memory; even the first instruction faults. It works because programs show **locality of reference**: in any short period they touch only a small set of pages (a loop, the current function, its data). Without locality, every instruction could cause several faults and performance would be hopeless.

Some instructions can touch many pages: an instruction that spans a page boundary and copies a block that also spans boundaries may need up to 6 pages in one instruction. The architecture must be able to **restart any instruction** after a fault (Section 3).

**Hardware needed:** a page table with valid–invalid bits, secondary memory with swap space, and the ability to restart instructions.

> **বাংলায়:** Pure demand paging-এ শুরুতে একটা page-ও RAM-এ থাকে না; প্রথম instruction-ই page fault দেয়। Locality আছে বলেই এটা ভালো চলে: একটা সময়ে program অল্প কয়েকটা page নিয়েই কাজ করে।

## 3. Handling a page fault: the steps

When a process touches a page whose bit is `i`:

```text
   CPU executes "load M"
        |
        v
   (1) reference --> page table: bit = i  --> (2) TRAP to OS
                                                   |
   (3) OS checks the internal table (in the PCB): is the reference legal?
          illegal  --> terminate the process (segmentation fault)
          legal, page on disk --> continue
                                                   |
   (4) find a FREE FRAME (from the free-frame list; if none, run page replacement)
                                                   |
   (5) schedule a disk read: page --> that frame     (process waits; CPU given to another)
                                                   |
   (6) read completes: update internal table and page table (frame no., bit = v)
                                                   |
   (7) RESTART the instruction that caused the fault
```

Silberschatz's fuller sequence (useful for a 10-mark answer):

1. Trap to the operating system.
2. Save the registers and process state.
3. Determine that the interrupt was a page fault.
4. Check that the page reference was legal and find the page's location on disk.
5. Issue a read from the disk to a free frame: wait in the device queue, wait for seek and latency, then the transfer.
6. While waiting, allocate the CPU to another process.
7. Receive the "I/O complete" interrupt from the disk.
8. Save the registers and state of the other process.
9. Determine that the interrupt was from the disk.
10. Correct the page table and other tables to show the page is now in memory.
11. Wait for the CPU to be allocated to this process again.
12. Restore registers, state and the new page table, then **resume the interrupted instruction**.

The three major costs are: **service the page-fault interrupt** (microseconds), **read in the page** (milliseconds for HDD, tens of µs for SSD) and **restart the process** (microseconds). The page read dominates.

**Why restart?** The instruction was interrupted half-way. The CPU must re-fetch and re-execute it exactly as if the fault never happened. If an instruction partially modified memory before faulting (e.g. a block move with overlapping source and destination), the hardware must either check all pages first or keep temporary registers to undo the change.

> **বাংলায়:** Page fault হলে OS আগে দেখে reference বৈধ কিনা; বৈধ হলে একটা free frame খুঁজে disk থেকে page আনে, page table-এ v বসায়, তারপর ঠিক সেই instruction আবার চালায়।

## 4. Performance: effective access time

Let $p$ be the **page-fault rate** ($0 \le p \le 1$), $t_m$ the memory access time and $t_{pf}$ the **page-fault service time**:

$$\text{EAT} = (1 - p)\, t_m + p \cdot t_{pf}$$

### 4.1 Worked example (textbook values)

$t_m = 200$ ns, $t_{pf} = 8$ ms $= 8{,}000{,}000$ ns.

$$\text{EAT} = (1-p)(200) + p(8{,}000{,}000) = 200 + 7{,}999{,}800\,p \ \text{ns}$$

| Page-fault rate $p$ | EAT | Slowdown vs 200 ns |
|---|---|---|
| 1 in 1,000 (0.001) | 199.8 + 8,000 = **8,199.8 ns ≈ 8.2 µs** | **≈ 41×** |
| 1 in 10,000 (0.0001) | **999.98 ns ≈ 1 µs** | ≈ 5× |
| 1 in 1,000,000 | **207.9998 ns ≈ 208 ns** | ≈ 1.04× |

**Maximum $p$ for at most 10% slowdown:** need EAT ≤ 220 ns.

$$200 + 7{,}999{,}800\,p \le 220 \ \Rightarrow\ p \le \frac{20}{7{,}999{,}800} \approx 2.5 \times 10^{-6}$$

So **fewer than one fault per 399,990 accesses**. **Self-check:** with $p = 2.5\times10^{-6}$, $p \times 8\text{ ms} = 20$ ns, which is exactly the 10% budget.

> **Key idea:** A page fault costs about 40,000 memory accesses. Virtual memory is only usable because locality keeps $p$ tiny.

### 4.2 Variant: dirty pages

If no frame is free, a victim must be evicted; if the victim is **modified (dirty)** it must be written back first, which roughly doubles the service time. The **modify (dirty) bit** in each page-table entry lets the OS skip the write for clean pages.

**Problem.** Memory access 100 ns. Servicing a fault takes 8 ms if the replaced page is clean and 20 ms if it is dirty; 70% of replaced pages are dirty. What is the maximum acceptable page-fault rate for EAT ≤ 200 ns?

Average service time $= 0.3 \times 8 + 0.7 \times 20 = 16.4$ ms $= 16{,}400{,}000$ ns.

$$(1-p)(100) + p(16{,}400{,}000) \le 200 \ \Rightarrow\ p \le \frac{100}{16{,}399{,}900} \approx 6.1 \times 10^{-6}$$

That is about **one fault per 164,000 accesses**.

### 4.3 Variant: TLB plus page faults

TLB lookup 20 ns, memory access 100 ns, TLB hit ratio 90%, and on a TLB miss the page is absent with probability $p = 0.0001$; a fault costs 10 ms (this time includes everything). Convention: a TLB hit costs $t + m$; a TLB miss with the page present costs $t + 2m$ (page-table access, then data).

$$\text{EAT} = 0.9(120) + 0.1\big[(0.9999)(220) + 0.0001(10{,}000{,}000)\big] = 108 + 0.1(219.978 + 1000) \approx \mathbf{230\ ns}$$

(Exact: 229.9978 ns.) Different books place the fault probability differently, so **always write your formula first**.

> **বাংলায়:** EAT = (1−p)×memory time + p×page fault time। Page fault time millisecond-এ, memory time nanosecond-এ: তাই একক মিলিয়ে নিতে হবে (1 ms = 10⁶ ns)। p সামান্য বাড়লেই EAT অনেক বেড়ে যায়।

## 5. Copy-on-write (COW)

`fork()` creates a child that is a copy of the parent. Copying every page is wasteful, especially because most children call `exec()` immediately and throw the copy away.

**Copy-on-write:** after `fork()`, parent and child **share** the same physical pages, all marked **read-only + COW**. When either process **writes** to a shared page, the write traps, the OS copies just that page into a free frame, maps the copy into the writer's page table as writable, and restarts the write.

```text
 After fork():                          After the child writes to page B:
  parent ──> [A] [B] [C]  <── child      parent ──> [A] [B]  [C]  <── child (A, C)
            (shared, read-only)                           \
                                         child  ────────> [B'] (private copy, writable)
```

**Numerical feel.** A parent has 100 pages. Without COW, `fork()` copies 100 pages. With COW, it copies **0** pages at fork time; if the child then calls `exec()`, **0** copies ever happen; if instead it writes to 3 distinct pages, exactly **3** pages are copied.

Free frames for COW copies come from a **pool of zero-fill-on-demand** pages (zeroed before reuse so old data never leaks). **`vfork()`** (UNIX) goes further: the parent is suspended and the child uses the parent's address space directly with no COW; it is meant only for a child that calls `exec()` at once.

> **বাংলায়:** fork()-এর পর parent ও child একই page ভাগ করে; কেউ লিখতে গেলে তখনই শুধু সেই page-টার কপি হয়। তাই fork() খুব দ্রুত হয়।

## 6. Frame allocation

With $m$ free frames and $n$ processes, how many frames does each process get?

**Minimum.** Each process needs at least as many frames as one instruction can touch (defined by the **architecture**: e.g. an instruction with an indirect memory operand may need 3 or more pages). **Maximum** is the physical memory available.

### 6.1 Equal allocation

$$a_i = \left\lfloor \frac{m}{n} \right\rfloor$$

93 frames, 5 processes → **18 frames each**, and the 3 leftover frames form a free-frame buffer pool.

### 6.2 Proportional allocation

Give each process frames in proportion to its size $s_i$:

$$S = \sum s_i, \qquad a_i = \frac{s_i}{S} \times m$$

**Example (textbook).** $m = 62$ frames; $P_1$ is 10 pages, $P_2$ is 127 pages; $S = 137$.
$a_1 = \frac{10}{137} \times 62 = 4.53 \to$ **4 frames**; $a_2 = \frac{127}{137} \times 62 = 57.47 \to$ **57 frames**. (4 + 57 = 61; one frame stays free.)

**Example 2.** $m = 64$; sizes 10, 40, 150 pages; $S = 200$.
$a = 3.2, 12.8, 48 \to$ floors **3, 12, 48** (sum 63). The one spare frame can go to the largest remainder (the 12.8 process), giving 3, 13, 48. Say which rounding rule you use.

### 6.3 Priority allocation

Use priority (or size and priority together) instead of size alone. A high-priority process that faults may take a frame from a **lower-priority** process.

### 6.4 Global vs local replacement

| | **Global replacement** | **Local replacement** |
|---|---|---|
| Victim chosen from | **All** frames in the system, including other processes' frames | Only the faulting process's **own** frames |
| Frames per process | Changes over time | Fixed (by the allocation scheme) |
| Throughput | Usually **higher** (used by most OSs) | Lower (idle frames of others cannot be borrowed) |
| Predictability | A process's fault rate depends on others' behaviour | Each process's performance depends only on itself |
| Thrashing | One process can spread thrashing to others | Limits thrashing to the process itself (does not cure it) |

Linux and Windows use **global** replacement with a free-frame pool kept above a minimum: when free frames fall below a low threshold a **reaper** routine (Linux `kswapd`) reclaims pages until a high threshold is reached.

**NUMA note.** On NUMA machines, the scheduler and allocator try to give a process frames on the memory node nearest the CPU it runs on.

> **বাংলায়:** Equal = সবাইকে সমান; Proportional = যার size বড় সে বেশি frame পায়। Global replacement-এ অন্যের frame নেওয়া যায় (throughput বেশি), local-এ শুধু নিজের frame থেকে victim বাছতে হয়।

## 7. Thrashing

**Thrashing** is very high paging activity: a process is thrashing when it spends **more time paging than executing**. System-wide, it shows up as near-100% paging-disk utilisation with very low CPU utilisation.

### 7.1 How it happens (the vicious circle)

1. Processes need more frames than they have; their fault rate rises.
2. They queue at the paging device; the **ready queue empties** and CPU utilisation **drops**.
3. The long-term scheduler sees low CPU utilisation and **admits more processes** (raises the degree of multiprogramming).
4. New processes take frames from running ones (global replacement) → even more faults → CPU utilisation drops further.

```text
 CPU utilisation
   ^
   |              ______
   |            /        \
   |          /            \         <- thrashing region
   |        /                \
   |      /                    \
   |    /                        \____
   |  /
   +-------------------------------------->  degree of multiprogramming
                    ^
            best point: past here, more processes = less work done
```

### 7.2 Why locality explains it

A **locality** is a set of pages actively used together (a function's code, its locals and the globals it touches). Programs move from locality to locality. If a process has enough frames for its **current locality**, it faults only when it moves to a new one. If it has **fewer frames than the size of its current locality**, it faults continuously: it evicts a page it will need again almost immediately. That is thrashing.

### 7.3 Cures

- **Local or priority replacement** limits the damage to one process but does not cure it.
- **Give each process the frames its working set needs** (working-set model).
- **Control the fault rate directly** (page-fault frequency).
- **Reduce the degree of multiprogramming**: suspend (swap out) a process and give its frames to others.
- In practice: **add more RAM**, which is the most common real fix.

> **বাংলায়:** Thrashing-এর দুষ্টচক্র: page fault বাড়ে → CPU ফাঁকা থাকে → OS আরও process ঢোকায় → আরও page fault। সমাধান: process কমানো বা প্রত্যেককে working set অনুযায়ী frame দেওয়া।

## 8. The working-set model

Let $\Delta$ be the **working-set window**: a fixed number of the most recent page references. The **working set** $WS(t, \Delta)$ is the set of distinct pages referenced in the last $\Delta$ references up to time $t$; its size is $WSS_i$.

- If $\Delta$ is **too small**, it will not cover the whole locality.
- If $\Delta$ is **too large**, it overlaps several localities.
- If $\Delta = \infty$, the working set is every page the process has ever touched.

**Total demand** $D = \sum_i WSS_i$. If $D > m$ (available frames), **thrashing will occur**: the OS **suspends** a process and redistributes its frames. If $D < m$, there is room to start another process. This keeps multiprogramming as high as possible while preventing thrashing.

### 8.1 Worked example

Reference string (time 1 to 18): **1 2 3 1 2 4 5 4 5 4 6 7 6 7 6 7 1 2**, window $\Delta = 4$. The working set at time $t$ is the set of distinct pages among the references at times $t-3 \dots t$.

| t | ref | WS(t, 4) | WSS |
|---|---|---|---|
| 1 | 1 | {1} | 1 |
| 2 | 2 | {1,2} | 2 |
| 3 | 3 | {1,2,3} | 3 |
| 4 | 1 | {1,2,3} | 3 |
| 5 | 2 | {1,2,3} | 3 |
| 6 | 4 | {1,2,3,4} | 4 |
| 7 | 5 | {1,2,4,5} | 4 |
| 8 | 4 | {2,4,5} | 3 |
| 9 | 5 | {4,5} | 2 |
| 10 | 4 | {4,5} | 2 |
| 11 | 6 | {4,5,6} | 3 |
| 12 | 7 | {4,5,6,7} | 4 |
| 13 | 6 | {4,6,7} | 3 |
| 14 | 7 | {6,7} | 2 |
| 15 | 6 | {6,7} | 2 |
| 16 | 7 | {6,7} | 2 |
| 17 | 1 | {1,6,7} | 3 |
| 18 | 2 | {1,2,6,7} | 4 |

Read the table as localities: {1,2,3} → {4,5} → {6,7} → {1,2}. The WSS jumps briefly at each locality change (times 6–7, 11–12, 17–18) and then shrinks back. **Self-check:** at $t = 10$ the last four references are 5, 4, 5, 4, so the WS is {4,5}.

**Demand check.** Four processes have WSS 12, 25, 30 and 18: $D = 85$. With $m = 80$ frames, $D > m$ → the OS should suspend one process (e.g. the one with WSS 25 leaves $D = 60 \le 80$).

### 8.2 Approximating the working set

Tracking the exact window is expensive. A practical approximation uses a **timer interrupt plus the reference bit**: e.g. with $\Delta = 10{,}000$ references and an interrupt every 5,000 references, keep 2 history bits per page; at each interrupt copy the reference bit into the history and clear it. A page is in the working set if any of these bits is 1. More bits and more frequent interrupts give more accuracy at more cost.

> **বাংলায়:** Working set = শেষ Δ-টা reference-এ যত আলাদা page দেখা গেছে। সব process-এর working set-এর যোগফল D যদি মোট frame m-এর চেয়ে বেশি হয়, thrashing হবে, তাই একটা process সাময়িক বন্ধ রাখতে হবে।

## 9. Page-fault frequency (PFF)

The working set is an indirect method. **PFF** controls the thing we actually care about, the **fault rate**, with an upper and a lower bound per process:

```text
 page-fault
 rate  ^
       |\
       | \
 upper |--\--------------------  above upper bound: GIVE the process a frame
       |   \
       |    \___
 lower |--------\______________  below lower bound: TAKE a frame away
       |               \_______
       +------------------------->  number of frames
```

- Fault rate **above the upper bound** → the process needs more frames: allocate one. If no free frame exists, **suspend a process** and use its frames.
- Fault rate **below the lower bound** → the process has too many frames: remove one.

PFF and working sets are linked: when a process moves to a new locality its fault rate spikes (and its working set grows) until the new locality is loaded.

> **বাংলায়:** PFF সরাসরি page fault-এর হার মাপে: হার বেশি হলে frame বাড়াও, কম হলে কমাও। frame না থাকলে একটা process suspend করো।

## 10. Program structure matters

```c
int data[128][128];   /* row-major in C; each row = 128 ints = one page */

/* Program 1: column by column */
for (int j = 0; j < 128; j++)
    for (int i = 0; i < 128; i++)
        data[i][j] = 0;

/* Program 2: row by row */
for (int i = 0; i < 128; i++)
    for (int j = 0; j < 128; j++)
        data[i][j] = 0;
```

Assume pages hold 128 ints, so each row is one page, and the process has **fewer than 128 frames** for the array.

- **Program 1** touches a different row (page) on every assignment, so with LRU it faults on every one: $128 \times 128 =$ **16,384 page faults**.
- **Program 2** finishes a whole page before moving on: **128 page faults**.

(A simulation with LRU and 1, 64 or 127 frames gives 16,384 vs 128; with 128 frames both give 128.) The compiler, the data structures (stacks have good locality; hash tables scatter references) and the loader (not letting routines straddle page boundaries) all affect $p$.

**Other techniques worth one line each:** **prepaging** (load the expected working set at once when a process resumes, worthwhile if the fraction of prepaged pages used is high), **page size** trade-offs (large pages: smaller tables, fewer faults, more internal fragmentation), **TLB reach** = entries × page size, and **I/O interlock / page locking** (a page being used for DMA must not be evicted, so it is locked with a lock bit).

> **বাংলায়:** একই কাজ row-wise লুপে করলে 128টা page fault, column-wise করলে 16,384টা। Locality মেনে কোড লিখলে virtual memory দ্রুত চলে।

## 11. Exam variants you must be able to solve

| Asked | What to do |
|---|---|
| "Find EAT given $p$, $t_m$, $t_{pf}$" | $(1-p)t_m + p\,t_{pf}$; convert ms → ns |
| "Max page-fault rate for ≤ x% slowdown" | Set EAT ≤ $(1+x)t_m$, solve for $p$ |
| "Dirty pages x% of the time" | Average the service time first, then EAT |
| "TLB + page fault" | Write the convention, then weighted sum (Section 4.3) |
| "Allocate m frames to processes of size …" | Equal ⌊m/n⌋ or proportional $s_i m / S$, state rounding |
| "Find the working set at time t, window Δ" | Distinct pages in the last Δ references |
| "Will the system thrash?" | Compare $D = \sum WSS$ with $m$ |
| "Page faults for row vs column traversal" | Count page changes per access (Section 10) |
| "Steps of page-fault handling" | Section 3, numbered |
| "Explain thrashing with a graph" | CPU utilisation vs degree of multiprogramming |

## 12. Common mistakes

- Mixing units: $t_{pf}$ in ms, $t_m$ in ns. Convert first (8 ms = 8,000,000 ns).
- Writing EAT $= p \cdot t_{pf}$ and forgetting the $(1-p)t_m$ term (small, but marks are lost).
- Saying a page fault is an error. It is a **normal** event; only an access to an **illegal** address is an error.
- Saying the valid bit `i` always means "on disk". It also means "not part of the address space".
- Confusing working set (a set of pages, measured over a window) with resident set (pages currently in memory).
- Rounding proportional allocation without saying how, or allocating more frames than exist.
- Believing local replacement **prevents** thrashing. It only contains it.
- Believing more multiprogramming always means more CPU utilisation.

## 13. Viva quick answers

- **What is demand paging?** Bringing a page into memory only when it is referenced.
- **What is pure demand paging?** Starting a process with no pages in memory at all.
- **What is a page fault?** A trap raised when a process accesses a page marked invalid in its page table.
- **What does the dirty bit do?** Marks a modified page, so clean victims need no write-back.
- **Why must the instruction be restarted?** It was interrupted part-way; the CPU must re-execute it as though no fault happened.
- **What is copy-on-write?** Parent and child share pages after fork; a page is copied only when one of them writes it.
- **What is thrashing?** A process spends more time paging than executing.
- **Main cause of thrashing?** Too many processes, so each has fewer frames than its current locality needs.
- **Working set?** The pages referenced in the most recent Δ references.
- **When does thrashing occur in the working-set model?** When $D = \sum WSS_i > m$.
- **PFF?** Keep each process's fault rate between an upper and a lower bound by adding or removing frames.
- **Global vs local replacement?** Global may take another process's frame; local only its own.

## Summary

- Virtual memory = logical address space larger than physical memory; implemented by **demand paging** with a valid–invalid bit.
- Page fault: trap → check legality → free frame → disk read → update tables → **restart instruction**.
- $\text{EAT} = (1-p)t_m + p\,t_{pf}$. With 200 ns and 8 ms: $p = 0.001$ gives **8,199.8 ns (≈ 41× slower)**; ≤ 10% slowdown needs $p < 2.5 \times 10^{-6}$.
- **COW** makes `fork()` cheap by copying only written pages.
- Allocation: equal ⌊m/n⌋, proportional $s_i m/S$ (62 frames, sizes 10 and 127 → **4 and 57**), priority; replacement global or local.
- **Thrashing** = more paging than executing; caused by too much multiprogramming; cured by the working-set model ($D > m$ → suspend), **PFF** bounds, or more RAM.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Virtual Memory" (demand paging, copy-on-write, allocation of frames, thrashing); Tanenbaum & Bos, *Modern Operating Systems*, "Page replacement algorithms" (working-set and WSClock); Stallings, *Operating Systems*, "Virtual Memory" (resident set management).
