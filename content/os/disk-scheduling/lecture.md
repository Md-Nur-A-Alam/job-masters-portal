# Disk Scheduling

> **In one line:** A hard disk spends most of each I/O moving its arm (seek), so the OS reorders the pending cylinder requests (FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK) to cut total head movement, and it groups disks into RAID arrays to gain speed, capacity or fault tolerance.
>
> **বাংলায়:** ডিস্কের সবচেয়ে ধীর কাজ হলো head-কে এক cylinder থেকে আরেক cylinder-এ সরানো (seek)। তাই OS request-গুলোকে বুদ্ধি করে সাজায় যাতে head কম নড়ে; আর একাধিক ডিস্ক মিলিয়ে RAID বানায় যাতে গতি, জায়গা বা নিরাপত্তা বাড়ে।

**Learning objectives.** After this lecture you can:

1. Name the parts of a magnetic disk (platter, surface, track, sector, cylinder, arm, head) and compute disk capacity and bits needed for an address.
2. Compute **seek time, rotational latency, transfer time** and total **access time** from drive specifications.
3. Trace **FCFS, SSTF, SCAN, C-SCAN, LOOK and C-LOOK** on any request queue, draw the head-movement chart and find the **total head movement**, stating your convention.
4. Compare the algorithms on throughput, fairness and starvation, and say which one a modern OS uses and why.
5. Explain **RAID 0, 1, 5, 6 and 10** (and 2, 3, 4 briefly), compute usable capacity and fault tolerance, and explain parity with XOR.

**Where it sits.** Disk scheduling is the bottom layer of *storage management* (Silberschatz, "Mass-Storage Structure"). Above it sit the **file system** (allocation methods decide *which* blocks a file uses, see *File systems & protection*) and **virtual memory** (page faults and swap generate many of these requests, see *Virtual memory & thrashing*). It is the I/O cousin of **CPU scheduling**: FCFS and SSTF here behave like FCFS and SJF there, including SJF's starvation problem.

## 1. Disk structure

A hard disk drive (HDD) is a stack of rotating **platters**. Each platter has two **surfaces**, each with its own read/write **head**. All heads are fixed to one **disk arm** and move together.

```text
            spindle
               |
   head 0  ==>[======== platter 0 ========]   surface 0 (top)
   head 1  ==>[                            ]   surface 1 (bottom)
   head 2  ==>[======== platter 1 ========]   surface 2
   head 3  ==>[                            ]   surface 3
               |
     arm assembly moves all heads in and out together

   Top view of one surface:
         _________________
       /   ___________     \        track  = one ring on a surface
      |   /  _______  \     |       sector = one arc of a track (512 B or 4 KiB)
      |  |  |  hub  |  |    |       cylinder = the same track number on ALL surfaces
      |   \  -------  /     |
       \   -----------     /
         -----------------
```

| Term | Meaning |
|---|---|
| **Track** | A concentric ring on one surface |
| **Sector** | Smallest addressable unit on a track, traditionally 512 bytes (modern "Advanced Format" drives use 4,096 bytes) |
| **Cylinder** | The set of tracks at the same arm position on all surfaces; no seek is needed to move between them |
| **Logical block** | The OS sees the disk as a 1-D array of logical blocks; the drive maps block 0 to sector 0 of the outermost cylinder, then along that track, then the other tracks of that cylinder, then inward |

**Capacity formula:**

$$\text{Capacity} = \text{surfaces} \times \text{tracks per surface} \times \text{sectors per track} \times \text{bytes per sector}$$

**Example.** 8 surfaces, 1,024 tracks per surface, 256 sectors per track, 512 bytes per sector:
$8 \times 1024 \times 256 \times 512 = 1{,}073{,}741{,}824$ bytes $= 2^{30}$ B $=$ **1 GiB**.
Number of sectors $= 8 \times 1024 \times 256 = 2^{21}$, so a sector address needs **21 bits** (3 bits surface + 10 bits track + 8 bits sector).

**Recording schemes.** *CAV* (constant angular velocity) keeps the same number of sectors on every track, so inner tracks are denser. *Zoned bit recording / CLV-like zoning* puts more sectors on outer tracks, so outer tracks transfer faster. Exam numericals usually assume the same sectors on every track unless told otherwise.

> **বাংলায়:** একই arm position-এ সব surface-এর track মিলে একটা cylinder। cylinder বদলাতে arm নড়াতে হয় (seek), কিন্তু একই cylinder-এর মধ্যে head বদলানো প্রায় বিনা খরচে হয়।

## 2. Disk access time

To read a sector the drive must do three things in order:

1. **Seek time** ($T_s$): move the arm to the correct cylinder. Usually the largest part (a few ms).
2. **Rotational latency** ($T_r$): wait for the sector to rotate under the head. On average **half a rotation**.
3. **Transfer time** ($T_t$): let the sector pass under the head.

$$T_{access} = T_{seek} + T_{rotational} + T_{transfer}$$

$$\text{One rotation} = \frac{60}{\text{RPM}}\ \text{s}, \qquad T_{rotational,avg} = \frac{1}{2}\cdot\frac{60}{\text{RPM}}, \qquad T_{transfer} = \frac{b}{N}\cdot\frac{60}{\text{RPM}}$$

where $b$ = bytes to transfer and $N$ = bytes per track. Some textbooks add a small **controller overhead**; include it only if the question gives it.

**Positioning time** (also called random-access time) $= T_{seek} + T_{rotational}$. **Bandwidth** = total bytes transferred ÷ (time from first request to last completion).

### Worked example

A 7,200 RPM disk has average seek time 4 ms, 500 sectors per track and 512-byte sectors. Find the average time to read one sector, and to read a 4 KiB block (8 consecutive sectors).

| Quantity | Working | Value |
|---|---|---|
| One rotation | 60,000 ms ÷ 7,200 | 8.333 ms |
| Average rotational latency | 8.333 ÷ 2 | **4.167 ms** |
| Transfer of one sector | 8.333 ÷ 500 | **0.0167 ms** |
| Access time, one sector | 4 + 4.167 + 0.0167 | **≈ 8.18 ms** |
| Access time, 8 sectors | 4 + 4.167 + 8 × 0.0167 | **≈ 8.30 ms** |

**Self-check:** the transfer part is tiny compared with seek + latency. That is the whole reason disk scheduling targets **seek** time: it is the part the OS can reduce by reordering requests.

**Sustained transfer rate** for the drive in Section 1 at 7,200 RPM: one track holds $256 \times 512 = 131{,}072$ B and the disk turns 120 times per second, so rate $= 131{,}072 \times 120 = 15{,}728{,}640$ B/s $=$ **15 MiB/s**.

> **Key idea:** Rotational latency depends only on RPM, so the OS cannot change it much. Seek time depends on how far the arm moves, so the OS reduces it by **scheduling**. Total head movement (in cylinders) is used as a stand-in for seek time.
>
> **বাংলায়:** RPM দেখে rotational latency বের হয়: এক ঘূর্ণনের অর্ধেক সময়। seek time কমানোর একমাত্র উপায় হলো request-গুলোকে ভালো ক্রমে সাজানো।

## 3. Why disk scheduling?

Many processes issue I/O at the same time, so the device driver keeps a **request queue**. Each request carries: read or write, the disk address, the memory address, and the byte count. When the disk is busy, requests wait; when it becomes free, the scheduler chooses the **next** request.

Goals:

- **Minimise seek time** (total head movement) and so maximise **throughput**.
- Keep the **variance** of response time low (fairness) and avoid **starvation**.
- Maximise **bandwidth**.

In every exam problem you are given: the **queue** of cylinder numbers in arrival order, the **current head position**, the **range** of cylinders (e.g. 0–199), and for SCAN-family algorithms, the **current direction** of the arm.

> **বাংলায়:** প্রশ্নে চারটা জিনিস দেখবে: request queue, head এখন কোথায়, cylinder-এর range, আর arm কোন দিকে যাচ্ছে। direction না দিলে নিজে একটা ধরে নিয়ে স্পষ্ট করে লিখে দাও।

## 4. The common example used throughout

> **Queue (in arrival order):** 98, 183, 37, 122, 14, 124, 65, 67
> **Head starts at:** cylinder 53 · **Cylinders:** 0 to 199
> **Direction (for SCAN, C-SCAN, LOOK, C-LOOK):** towards **higher** cylinder numbers (towards 199)

This is the textbook queue (Silberschatz). Every total below was computed by a simulator program, and Section 6 gives the results for the other direction too.

> **Convention used in this lecture (state it in your answer!):**
> 1. **SCAN** travels all the way to the last cylinder (199) before reversing; the trip to 199 is counted.
> 2. **C-SCAN** travels to 199, then **jumps back to cylinder 0** and continues upward. We **count the return jump (199 cylinders)** because the arm physically moves. If your teacher or the question says "do not count the return", subtract it; both numbers are given.
> 3. **C-LOOK** jumps from the highest request back to the lowest pending request; again we count that jump and also give the total without it.

### 4.1 FCFS (first-come, first-served)

Serve requests strictly in arrival order. Fair, simple, no starvation, but the arm swings wildly.

Order: 53 → 98 → 183 → 37 → 122 → 14 → 124 → 65 → 67

Movement: 45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = **640 cylinders**

```text
cyl   0            50          100          150         199
      |------------|-----------|------------|-----------|
  53               o  start
  98               ------------>  (45)
 183                           --------------------->  (85)
  37           <-------------------------------------  (146)
 122           ---------------------->  (85)
  14      <---------------------------  (108)
 124      --------------------------->  (110)
  65                  <---------------  (59)
  67                  ->  (2)
```

### 4.2 SSTF (shortest seek time first)

Always serve the pending request **closest to the current head position**. It is a greedy algorithm, the disk version of SJF.

From 53: distances are 65 (12), 37 (16), … → go to **65**; then 67 (2); from 67: 37 is 30 away, 98 is 31 away → **37**; then 14 (23); now only higher ones remain: 98, 122, 124, 183.

Order: 53 → 65 → 67 → 37 → 14 → 98 → 122 → 124 → 183

Movement: 12 + 2 + 30 + 23 + 84 + 24 + 2 + 59 = **236 cylinders**

```text
cyl   0            50          100          150         199
      |------------|-----------|------------|-----------|
  53               o  start
  65               --->  (12)
  67                  ->  (2)
  37           <--------  (30)
  14      <-----  (23)
  98      --------------------->  (84)
 122                           ------>  (24)
 124                                 *  (2)
 183                                 --------------->  (59)
```

SSTF is much better than FCFS but it is **not optimal**: going 53 → 37 → 14 → 65 → 67 → 98 → 122 → 124 → 183 costs 16 + 23 + 51 + 2 + 31 + 24 + 2 + 59 = **208**. It can also **starve** a far-away request if new nearby requests keep arriving. Ties (two requests equally close) must be broken by a stated rule, usually "the one in the current direction" or "the one that arrived first".

### 4.3 SCAN (elevator algorithm)

The arm moves in one direction serving every request on its way **until it reaches the end of the disk**, then reverses and serves the rest on the way back, like a lift that goes to the top floor.

Order (moving up): 53 → 65 → 67 → 98 → 122 → 124 → 183 → **199** → 37 → 14

Movement: (199 − 53) + (199 − 14) = 146 + 185 = **331 cylinders**

```text
cyl   0            50          100          150         199
      |------------|-----------|------------|-----------|
  53               o  start
  65               --->  (12)
  67                  ->  (2)
  98                   -------->  (31)
 122                           ------>  (24)
 124                                 *  (2)
 183                                 --------------->  (59)
 199                                                ---->  (16)
  37           <-----------------------------------------  (162)
  14      <-----  (23)
```

### 4.4 C-SCAN (circular SCAN)

Serve requests only while moving **up**. On reaching the last cylinder, the head **returns to cylinder 0 without serving anything** and starts the next upward sweep. The disk is treated as a circular list, which gives **more uniform waiting time** than SCAN (in SCAN, cylinders just behind the head wait for two sweeps).

Order: 53 → 65 → 67 → 98 → 122 → 124 → 183 → 199 → *(return)* 0 → 14 → 37

Movement: (199 − 53) + **199** + 37 = 146 + 199 + 37 = **382 cylinders** (return counted)
Without the return jump: 146 + 37 = **183 cylinders**

```text
cyl   0            50          100          150         199
      |------------|-----------|------------|-----------|
  53               o  start
  65               --->  (12)
  67                  ->  (2)
  98                   -------->  (31)
 122                           ------>  (24)
 124                                 *  (2)
 183                                 --------------->  (59)
 199                                                ---->  (16)
   0  <..................................................  (199)
  14  ---->  (14)
  37      ----->  (23)
```

(The dotted line is the return sweep that serves nothing.)

### 4.5 LOOK

Like SCAN, but the arm only goes **as far as the last request** in each direction, then reverses. It "looks" ahead before travelling to the end.

Order: 53 → 65 → 67 → 98 → 122 → 124 → 183 → 37 → 14

Movement: (183 − 53) + (183 − 14) = 130 + 169 = **299 cylinders**

```text
cyl   0            50          100          150         199
      |------------|-----------|------------|-----------|
  53               o  start
  65               --->  (12)
  67                  ->  (2)
  98                   -------->  (31)
 122                           ------>  (24)
 124                                 *  (2)
 183                                 --------------->  (59)
  37           <-------------------------------------  (146)
  14      <-----  (23)
```

### 4.6 C-LOOK

Like C-SCAN, but the arm goes only as far as the highest request, then jumps straight to the **lowest pending request** (not to cylinder 0).

Order: 53 → 65 → 67 → 98 → 122 → 124 → 183 → *(jump)* 14 → 37

Movement: (183 − 53) + (183 − 14) + (37 − 14) = 130 + 169 + 23 = **322 cylinders** (jump counted)
Without the jump: 130 + 23 = **153 cylinders**

```text
cyl   0            50          100          150         199
      |------------|-----------|------------|-----------|
  53               o  start
  65               --->  (12)
  67                  ->  (2)
  98                   -------->  (31)
 122                           ------>  (24)
 124                                 *  (2)
 183                                 --------------->  (59)
  14      <..........................................  (169)
  37      ----->  (23)
```

> **বাংলায়:** SCAN আর LOOK-এর পার্থক্য: SCAN শেষ cylinder (199) পর্যন্ত যায়, LOOK শেষ request (183) পর্যন্ত যায়। C-SCAN/C-LOOK শুধু এক দিকে serve করে, ফিরে আসার পথে কিছু serve করে না।

## 5. Shortcut formulas (check your additions)

For a head at $H$, moving up, lowest request $L$, highest request $U$, highest request below the head $B$, last cylinder $M$ (with at least one request on each side):

| Algorithm | Total head movement |
|---|---|
| SCAN (up) | $(M - H) + (M - L)$ |
| LOOK (up) | $(U - H) + (U - L)$ |
| C-SCAN (up, return counted) | $(M - H) + M + B$ |
| C-SCAN (up, return not counted) | $(M - H) + B$ |
| C-LOOK (up, jump counted) | $(U - H) + (U - L) + (B - L)$ |
| C-LOOK (up, jump not counted) | $(U - H) + (B - L)$ |
| SCAN (down) | $H + U$ (goes to 0, then up to $U$) |
| LOOK (down) | $(H - L) + (U - L)$ |

Check with our numbers ($H$=53, $L$=14, $U$=183, $B$=37, $M$=199): SCAN $146 + 185 = 331$ ✓, LOOK $130 + 169 = 299$ ✓, C-SCAN $146 + 199 + 37 = 382$ ✓, C-LOOK $130 + 169 + 23 = 322$ ✓, SCAN-down $53 + 183 = 236$ ✓.

> **বাংলায়:** পরীক্ষায় প্রতিটা ধাপ লিখবে, কিন্তু শেষে এই shortcut দিয়ে যোগফল মিলিয়ে নেবে।

## 6. Comparison of results

| Algorithm | Moving up (towards 199) | Moving down (towards 0) |
|---|---|---|
| FCFS | 640 | 640 |
| SSTF | 236 | 236 |
| SCAN | 331 | **236** (53→37→14→0→65→…→183) |
| C-SCAN, return counted | 382 | 386 (53→37→14→0→199→183→…→65) |
| C-SCAN, return not counted | 183 | 187 |
| LOOK | 299 | **208** (53→37→14→65→…→183) |
| C-LOOK, jump counted | 322 | 326 (53→37→14→183→…→65) |
| C-LOOK, jump not counted | 153 | 157 |

The direction changes the answer a lot, so **always state it**. Silberschatz's own SCAN example moves towards 0 and gets 236.

| Property | FCFS | SSTF | SCAN | C-SCAN | LOOK | C-LOOK |
|---|---|---|---|---|---|---|
| Starvation possible? | No | **Yes** | No | No | No | No |
| Waiting-time variance | High | High | Medium (ends wait longer) | **Low (uniform)** | Medium | **Low** |
| Goes to disk end? | – | – | Yes | Yes | No | No |
| Serves on return? | – | – | Yes | **No** | Yes | **No** |
| Good for | Light load, SSDs | Moderate load | Heavy load | Heavy load, fairness | Heavy load | Heavy load, fairness |

> **Key idea:** SCAN-family algorithms cannot starve a request because the arm must pass every cylinder within one or two sweeps. SSTF can.
>
> **বাংলায়:** SSTF-এ দূরের request অনন্তকাল অপেক্ষা করতে পারে (starvation), যেমন CPU scheduling-এ SJF-এ হয়। SCAN পরিবারে এ সমস্যা নেই।

## 7. Choosing an algorithm in a real OS

- Performance depends heavily on the **number and type of requests** and on the **file-allocation method** (contiguous files produce nearby requests; linked or indexed files scatter them).
- Directory and index blocks should sit in the middle cylinders, so the average seek to them is small.
- The drive controller itself may reorder requests (it knows the exact rotational position), so the OS only partly controls the order.
- **Linux** has used the *deadline* scheduler (separate read and write FIFO queues with expiry times, to stop starvation), *CFQ* (completely fair queuing, per-process queues) and now the multi-queue *mq-deadline*, *BFQ* and *none*.
- **SSDs and NVMe drives** have no arm and no rotation, so seek-based algorithms give nothing; Linux uses *none* or a simple FIFO (NOOP) that only merges adjacent requests.
- **Rotational optimisation** (SPTF/SATF, shortest positioning/access time first) also considers rotational latency; it is done inside the drive.

> **বাংলায়:** SSD-তে কোনো ঘুরন্ত platter বা arm নেই, তাই সেখানে প্রায় FCFS (NOOP) যথেষ্ট। HDD-তে Linux deadline বা BFQ-এর মতো scheduler ব্যবহার করে।

## 8. RAID: Redundant Array of Independent (Inexpensive) Disks

RAID combines several disks into one logical disk using two ideas:

- **Striping** spreads consecutive blocks across disks, so several disks work in parallel → **speed**.
- **Redundancy** (mirroring or parity) stores extra information → **reliability**.

### 8.1 The levels

```text
RAID 0 (striping)        RAID 1 (mirroring)
 D1    D2    D3           D1    D2
[A1]  [A2]  [A3]         [A1]  [A1]
[A4]  [A5]  [A6]         [A2]  [A2]

RAID 5 (striping + distributed parity)       RAID 6 (two parities P and Q)
 D1    D2    D3    D4                         D1    D2    D3    D4
[A1]  [A2]  [A3]  [Ap]                       [A1]  [A2]  [Ap]  [Aq]
[B1]  [B2]  [Bp]  [B3]                       [B1]  [Bp]  [Bq]  [B2]
[C1]  [Cp]  [C2]  [C3]                       [Cp]  [Cq]  [C1]  [C2]
[Dp]  [D1]  [D2]  [D3]                       [Dq]  [D1]  [D2]  [Dp]

RAID 10 (1+0): stripe across mirrored pairs
   pair 1        pair 2
 D1    D2      D3    D4
[A1]  [A1]    [A2]  [A2]
[A3]  [A3]    [A4]  [A4]
```

| Level | Technique | Min disks | Usable capacity (n disks of size C) | Survives | Notes |
|---|---|---|---|---|---|
| **0** | Block striping, no redundancy | 2 | $nC$ | 0 failures | Fastest, but one failure loses everything |
| **1** | Mirroring | 2 | $nC/2$ (each disk has a copy) | 1 disk per mirror pair | Fast reads, write cost ×2, 50% efficiency |
| 2 | Bit striping + Hamming code | many | – | 1 | Obsolete |
| 3 | Byte striping + one parity disk | 3 | $(n-1)C$ | 1 | All disks work on every I/O |
| 4 | Block striping + one parity disk | 3 | $(n-1)C$ | 1 | Parity disk is a write bottleneck |
| **5** | Block striping + **distributed** parity | 3 | $(n-1)C$ | 1 | Most popular; small-write penalty |
| **6** | Block striping + two independent parities (P+Q, e.g. Reed–Solomon) | 4 | $(n-2)C$ | **any 2** | For large arrays where rebuild takes long |
| **10** (1+0) | Mirror pairs, then stripe across them | 4 | $nC/2$ | 1 per pair (up to $n/2$ if lucky) | Fast and reliable; costly |

RAID 0+1 (stripe first, then mirror the stripe sets) has the same capacity as RAID 10 but is weaker: one failure takes down a whole stripe set, so a second failure in the *other* set loses data. RAID 1+0 tolerates more failure combinations and rebuilds faster.

### 8.2 Parity with XOR

For RAID 4/5, parity $P = D_1 \oplus D_2 \oplus D_3$. If $D_2$ is lost, $D_2 = D_1 \oplus D_3 \oplus P$.

Example: $D_1 = 1010$, $D_2 = 0110$, $D_3 = 1100$. $P = 1010 \oplus 0110 = 1100$; $1100 \oplus 1100 = 0000$. So $P = 0000$. Lose $D_2$: $1010 \oplus 1100 \oplus 0000 = 0110$ ✓.

**Small-write penalty (RAID 5):** updating one block needs 4 I/Os: read old data, read old parity, write new data, write new parity ($P_{new} = P_{old} \oplus D_{old} \oplus D_{new}$). RAID 6 needs 6 I/Os.

### 8.3 Capacity numericals

**Six disks of 2 TB each:**

| Level | Formula | Usable | Efficiency |
|---|---|---|---|
| RAID 0 | 6 × 2 | **12 TB** | 100% |
| RAID 1 (3 mirrored pairs) | 6 × 2 ÷ 2 | **6 TB** | 50% |
| RAID 5 | (6 − 1) × 2 | **10 TB** | 83.3% |
| RAID 6 | (6 − 2) × 2 | **8 TB** | 66.7% |
| RAID 10 | 6 × 2 ÷ 2 | **6 TB** | 50% |

**Efficiency of RAID 5 and 6 rises with n:** 4 disks → RAID 5 75%, RAID 6 50%; 8 disks → RAID 5 87.5% (14 TB of 16), RAID 6 75% (12 TB of 16).

If disks have **different sizes**, every RAID level uses only the **smallest** disk's size on each member (e.g. 1 TB + 2 TB in RAID 1 gives 1 TB).

> **Key idea:** RAID is **not a backup**. It protects against disk failure, not against accidental deletion, malware or fire.
>
> **বাংলায়:** RAID 5-এ একটা ডিস্ক parity-র জন্য "খরচ" হয় তাই usable = (n−1)C; RAID 6-এ দুটো, তাই (n−2)C। RAID 1 ও 10-এ অর্ধেক জায়গা mirror-এ যায়।

## 9. A small simulator in C

The program below reproduces the main totals of Section 4 (direction: up, last cylinder 199).

```c
#include <stdio.h>
#include <stdlib.h>

#define N 8
int req[N] = {98, 183, 37, 122, 14, 124, 65, 67};

int cmp(const void *a, const void *b) { return *(int *)a - *(int *)b; }

int fcfs(int head) {
    int total = 0;
    for (int i = 0; i < N; i++) { total += abs(req[i] - head); head = req[i]; }
    return total;
}

int sstf(int head) {
    int done[N] = {0}, total = 0;
    for (int k = 0; k < N; k++) {
        int best = -1;
        for (int i = 0; i < N; i++)
            if (!done[i] && (best < 0 || abs(req[i] - head) < abs(req[best] - head)))
                best = i;
        total += abs(req[best] - head); head = req[best]; done[best] = 1;
    }
    return total;
}

/* head moving toward higher cylinders; max = last cylinder (199) */
int scan(int head, int max) {
    int s[N]; for (int i = 0; i < N; i++) s[i] = req[i];
    qsort(s, N, sizeof(int), cmp);
    int lowest = s[0];
    if (lowest >= head) return s[N - 1] - head;      /* nothing below the head */
    return (max - head) + (max - lowest);            /* up to the end, then back */
}

int cscan(int head, int max, int countJump) {
    int s[N]; for (int i = 0; i < N; i++) s[i] = req[i];
    qsort(s, N, sizeof(int), cmp);
    int highestBelow = -1;
    for (int i = 0; i < N; i++) if (s[i] < head) highestBelow = s[i];
    if (highestBelow < 0) return s[N - 1] - head;
    return (max - head) + (countJump ? max : 0) + highestBelow;
}

int main(void) {
    int head = 53, max = 199;
    printf("FCFS   %d\n", fcfs(head));
    printf("SSTF   %d\n", sstf(head));
    printf("SCAN   %d\n", scan(head, max));
    printf("C-SCAN %d (jump counted) / %d (jump not counted)\n",
           cscan(head, max, 1), cscan(head, max, 0));
    return 0;
}
```

Output:

```text
FCFS   640
SSTF   236
SCAN   331
C-SCAN 382 (jump counted) / 183 (jump not counted)
```

The SSTF loop breaks ties in favour of the request that appears **first in the queue** (because of the strict `<`). Writing LOOK and C-LOOK is a good exercise: replace `max` by the highest request.

> **বাংলায়:** সিমুলেটর লিখলে বোঝা যায় প্রতিটা algorithm আসলে "পরের request কোনটা" বেছে নেওয়ার একটা নিয়ম মাত্র।

## 10. Exam variants you must be able to solve

| Asked | What to do |
|---|---|
| "Find total head movement using X" | Write the service order, the distance of each move, the sum; state direction and convention |
| "Draw the head-movement chart" | Cylinder axis on top (0 … max), one row per request, arrows between them |
| "Find seek time" given time per cylinder | Total cylinders × time per cylinder (e.g. 640 × 0.1 ms = **64 ms** for FCFS, 236 × 0.1 ms = **23.6 ms** for SSTF) |
| "Average seek length" | Total head movement ÷ number of requests (FCFS: 640 ÷ 8 = 80) |
| "Which algorithm gives minimum movement?" | Compute all; usually LOOK/SSTF; note SSTF is not always optimal |
| "Head was previously at X" | That tells you the **direction**: previous 40, now 53 → moving up |
| Access time / RPM / capacity | Section 2 formulas |
| RAID usable capacity / failures tolerated | Section 8.3 |

**A second practice queue** (worked answers verified by simulator): queue 82, 170, 43, 140, 24, 16, 190; head at 50; cylinders 0–199; moving up.

| Algorithm | Order | Total |
|---|---|---|
| FCFS | 50→82→170→43→140→24→16→190 | **642** |
| SSTF | 50→43→24→16→82→140→170→190 | **208** |
| SCAN | 50→82→140→170→190→199→43→24→16 | **332** |
| C-SCAN | 50→82→140→170→190→199→0→16→24→43 | **391** (192 without return) |
| LOOK | 50→82→140→170→190→43→24→16 | **314** |
| C-LOOK | 50→82→140→170→190→16→24→43 | **341** (167 without jump) |

## 11. Common mistakes

- Forgetting to state the **direction** and the **C-SCAN/C-LOOK convention**, so the examiner cannot match your number.
- In SCAN, stopping at the last request (that is LOOK) or going to the end in LOOK (that is SCAN).
- In C-SCAN, serving requests on the way back.
- In C-LOOK, jumping to cylinder 0 instead of to the lowest pending request.
- Starting from the first request instead of from the **head position**.
- Adding cylinder numbers instead of **differences**.
- Saying SSTF is optimal. It is greedy and can be beaten; it can also starve requests.
- RAID 5 capacity as $nC/2$ or RAID 1 as $(n-1)C$; and treating RAID as a backup.

## 12. Viva quick answers

- **What dominates disk access time?** Seek time, then rotational latency; transfer is small.
- **Average rotational latency at 7,200 RPM?** Half of 8.33 ms = 4.17 ms.
- **Why is SCAN called the elevator algorithm?** The arm goes to one end serving requests, then reverses, like a lift.
- **SCAN vs C-SCAN?** C-SCAN serves in one direction only and returns without serving, giving more uniform waiting time.
- **SCAN vs LOOK?** LOOK reverses at the last request instead of at the disk edge.
- **Which algorithm can starve?** SSTF.
- **Which algorithm for SSDs?** FCFS/NOOP (none), because there is no seek.
- **What is a cylinder?** The same track position on all surfaces; accessed without moving the arm.
- **RAID 5 vs RAID 6?** One distributed parity (survives 1 failure) vs two parities (survives any 2).
- **Is RAID a backup?** No; it only handles hardware failure.
- **RAID 0 usable capacity with 4 × 1 TB?** 4 TB, with no fault tolerance.
- **What is the small-write penalty?** RAID 5 needs 4 I/Os (2 reads, 2 writes) to update one block.

## Summary

- Access time = seek + rotational latency + transfer; average latency = half a rotation.
- The OS reduces **seek** by reordering the request queue; head movement is the measure.
- Textbook queue (98, 183, 37, 122, 14, 124, 65, 67; head 53; moving up; 0–199): **FCFS 640, SSTF 236, SCAN 331, C-SCAN 382 (183 without return), LOOK 299, C-LOOK 322 (153 without jump)**. Moving down: SCAN 236, LOOK 208.
- SSTF can starve; SCAN/LOOK are fair; C-SCAN/C-LOOK give the most uniform wait.
- RAID capacity: 0 → $nC$, 1 and 10 → $nC/2$, 5 → $(n-1)C$, 6 → $(n-2)C$. Parity uses XOR.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Mass-Storage Structure" (HDD scheduling and RAID sections); Stallings, *Operating Systems: Internals and Design Principles*, "I/O Management and Disk Scheduling"; Tanenbaum & Bos, *Modern Operating Systems*, "Disks".
