# Threads & Multithreading

> **In one line:** A **thread** is the basic unit of CPU utilisation (its own thread ID, program counter, register set and stack) that **shares** code, data and open files with the other threads of the same process; multithreading makes programs more responsive, cheaper to run and able to use many cores, but **Amdahl's law** limits the speed-up by the serial part of the program.
>
> **বাংলায়:** একটা process-এর ভেতরে একাধিক thread থাকতে পারে; প্রত্যেক thread-এর নিজস্ব PC, register আর stack থাকে, কিন্তু code, data আর file তারা ভাগ করে ব্যবহার করে। তাই thread বানানো ও বদলানো process-এর চেয়ে সস্তা, আর multicore CPU-তে একসাথে চলতে পারে। তবে প্রোগ্রামের serial অংশ যত বড়, speed-up তত সীমিত (Amdahl's law)।

**Learning objectives.** After this lecture you can:

1. Define a thread, draw single- vs multithreaded processes, and compare **thread vs process** point by point.
2. State the four **benefits** of multithreading and the challenges of multicore programming (concurrency vs parallelism, data vs task parallelism).
3. Apply **Amdahl's law**: find speed-up, efficiency, the maximum speed-up, the required parallel fraction or the required number of cores.
4. Distinguish **user threads and kernel threads**, and explain the **many-to-one, one-to-one, many-to-many** and two-level models with their pros, cons and examples.
5. Write and trace **Pthreads** programs (`pthread_create`, `pthread_join`, mutex) and predict their output.
6. Answer the classic threading-issue questions: `fork()`/`exec()` in a threaded program, cancellation, signals, thread pools, thread-local storage.

**Where it sits.** Threads come right after *Process concept* and *Process creation (`fork`)*. They are the units that the *CPU scheduler* actually schedules on modern systems, they are the reason we need *Process synchronisation* (race conditions, mutexes, semaphores), and a multithreaded server is the natural partner of *Socket communication*.

## 1. What is a thread?

> **Key idea:** A **thread** is a basic unit of CPU utilisation; it comprises a **thread ID**, a **program counter**, a **register set** and a **stack**. It shares with other threads belonging to the same process its **code section**, **data section** and other operating-system resources such as **open files and signals**. A traditional (heavyweight) process has a single thread of control.

```text
      single-threaded process               multithreaded process
 +-------------------------------+   +-----------------------------------+
 |  code   |  data   |  files    |   |   code    |   data    |  files    |   <- shared
 +-------------------------------+   +-----------------------------------+
 |  registers   |    stack       |   | registers | registers | registers |   <- private
 +-------------------------------+   |  stack    |  stack    |  stack    |      per thread
 |                               |   |  PC       |  PC       |  PC       |
 |          thread  ~~>          |   |   ~~>     |   ~~>     |   ~~>     |
 +-------------------------------+   +-----------------------------------+
```

The OS keeps a small **thread control block (TCB)** per thread (ID, state, saved registers, stack pointer, priority), while the **process control block (PCB)** holds what all threads share (address space, open-file table, owner, accounting).

**Typical examples.** A word processor has one thread displaying graphics, another reading keystrokes and a third doing spell-checking in the background. A web browser downloads images in one thread while the user scrolls. A web server creates a thread per client request instead of a whole process. The Linux kernel itself is multithreaded (`kthreadd` and its children handle flushing, memory management, interrupts).

> **বাংলায়:** Thread হলো CPU ব্যবহারের মূল একক। প্রত্যেক thread-এর আলাদা thread ID, PC, register আর stack থাকে; কিন্তু একই process-এর সব thread code, data আর open file ভাগ করে নেয়।

## 2. Thread vs process

| Point | Process | Thread |
|---|---|---|
| Definition | A program in execution; unit of **resource ownership** | Unit of **execution / CPU scheduling** inside a process |
| Address space | Its own, separate | **Shares** the process's address space |
| What is private | Everything: code, data, heap, files, PCB | Only thread ID, PC, registers, **stack** (and thread-local storage) |
| Creation cost | High (`fork` copies or maps a whole address space) | Low (allocate a stack and a TCB) |
| Context-switch cost | High: change address space, flush TLB entries | Low between threads of one process: same address space |
| Communication | Needs IPC: pipes, sockets, shared memory, messages | Directly through shared variables (needs synchronisation) |
| Isolation / protection | Strong: a crash usually affects only that process | Weak: one faulty thread can crash the whole process |
| Called | Heavyweight process | **Lightweight process (LWP)** |
| Created by | `fork()`, `CreateProcess()` | `pthread_create()`, `CreateThread()`, `new Thread()` |

Silberschatz quotes a measurement from Solaris: **creating a process is about 30 times slower** than creating a thread, and **context switching is about 5 times slower**.

> **বাংলায়:** Process হলো resource-এর মালিক, thread হলো execution-এর একক। Thread নিজের address space রাখে না বলে বানানো ও context switch দুটোই সস্তা, আর shared variable দিয়ে সরাসরি কথা বলতে পারে; কিন্তু এক thread ভুল করলে পুরো process ভেঙে পড়তে পারে।

## 3. Benefits of multithreading

The textbook's four benefits (learn them in this order: **R-R-E-S**):

1. **Responsiveness.** Part of a program can keep running even if another part is blocked or doing a lengthy operation. A GUI stays responsive while a separate thread does a long computation or download.
2. **Resource sharing.** Threads share the memory and resources of their process by default; processes can share only through explicit techniques such as shared memory or message passing.
3. **Economy.** Allocating memory and resources for process creation is costly; because threads share resources, it is more economical to create and context-switch threads.
4. **Scalability.** In a multiprocessor/multicore architecture, threads can run **in parallel** on different cores. A single-threaded process can run on only one core, however many are available.

> **বাংলায়:** চারটা সুবিধা: responsiveness (একটা অংশ আটকে থাকলেও বাকিটা চলে), resource sharing, economy (কম খরচে তৈরি ও switch) আর scalability (multicore-এ একসাথে চলে)।

## 4. Multicore programming: concurrency, parallelism and their challenges

- **Concurrency:** more than one task **makes progress**; on a single core this happens by interleaving (time-slicing).
- **Parallelism:** more than one task **executes at the same instant**; requires multiple cores.

So you can have concurrency without parallelism, but not parallelism without concurrency.

```text
 Concurrent execution on a single-core system:
 core  | T1 | T2 | T3 | T4 | T1 | T2 | T3 | T4 | T1 | ...   time ->

 Parallel execution on a multicore system:
 core 1 | T1 | T3 | T1 | T3 | T1 | ...
 core 2 | T2 | T4 | T2 | T4 | T2 | ...                       time ->
```

**Types of parallelism.**

- **Data parallelism:** distribute subsets of the **same data** across cores and do the **same operation** on each (e.g. summing an array of N elements: core 0 sums [0 … N/2−1], core 1 sums [N/2 … N−1]).
- **Task parallelism:** distribute **different tasks (threads)** across cores, each doing a different operation, possibly on the same data (e.g. one thread computes the mean of an array, another its standard deviation).

**Five challenges** of programming multicore systems: (1) **identifying tasks** that can run concurrently, (2) **balance**: tasks should do equal work, (3) **data splitting**, (4) **data dependency**: tasks that depend on each other's results need synchronisation, (5) **testing and debugging**: many possible execution orders make bugs hard to reproduce.

> **বাংলায়:** Concurrency মানে একাধিক কাজ এগোচ্ছে (single core-এ পালা করে); parallelism মানে একই মুহূর্তে একাধিক কাজ চলছে (একাধিক core লাগে)। Data parallelism-এ একই কাজ ভিন্ন ডেটায়, task parallelism-এ ভিন্ন ভিন্ন কাজ।

## 5. Amdahl's law

If a fraction $S$ of an application is **serial** (must run on one core) and the remaining $1-S$ is perfectly **parallel**, then on $N$ processing cores:

$$\text{speedup} \le \frac{1}{S + \dfrac{1-S}{N}}$$

Writing $P = 1 - S$ for the parallel fraction, the same law is $\text{speedup} = \dfrac{1}{(1-P) + P/N}$. Related quantities:

- **Execution time** on $N$ cores: $T_N = T_1\left(S + \dfrac{1-S}{N}\right)$.
- **Efficiency** $= \dfrac{\text{speedup}}{N}$ (how well each core is used).
- **Maximum speed-up** as $N \to \infty$: $\dfrac{1}{S}$. This is the punchline: the **serial portion caps the speed-up**, no matter how many cores you add.

### 5.1 Worked example 1 (the textbook example)

An application is **75 % parallel and 25 % serial** ($S = 0.25$).

**On 2 cores:** $\dfrac{1}{0.25 + 0.75/2} = \dfrac{1}{0.25 + 0.375} = \dfrac{1}{0.625} = $ **1.6**.

**On 4 cores:** $\dfrac{1}{0.25 + 0.75/4} = \dfrac{1}{0.25 + 0.1875} = \dfrac{1}{0.4375} \approx $ **2.29** (2.2857).

**On 8 cores:** $\dfrac{1}{0.25 + 0.09375} = \dfrac{1}{0.34375} \approx $ **2.91**.

**As $N \to \infty$:** $\dfrac{1}{0.25} = $ **4**.

Efficiency: 2 cores $1.6/2 = $ **0.80**; 4 cores $2.2857/4 \approx $ **0.57**; 8 cores $\approx$ **0.36**. Doubling the cores from 4 to 8 adds only 0.62 to the speed-up.

**Self-check:** speed-up must always lie between 1 and $\min(N, 1/S)$. Here $1.6 \le 2$, $2.29 \le 4$, $2.91 \le 4$ ✓.

### 5.2 Worked example 2 (execution time)

A program takes **100 s** on one core; **90 %** of it can be parallelised. How long on **10 cores**, and what is the speed-up?

Serial part = 10 s (stays 10 s). Parallel part = 90 s → 90/10 = 9 s.
$T_{10} = 10 + 9 = $ **19 s**. Speed-up $= 100/19 \approx $ **5.26**. Formula check: $1/(0.1 + 0.9/10) = 1/0.19 \approx 5.263$ ✓. Maximum possible speed-up $= 1/0.1 = 10$.

### 5.3 Worked example 3 (find the required parallel fraction)

We want a speed-up of **4 on 8 cores**. What fraction $P$ must be parallel?

$$\frac{1}{4} = (1-P) + \frac{P}{8} \;\Rightarrow\; 0.25 = 1 - \frac{7P}{8} \;\Rightarrow\; P = \frac{0.75 \times 8}{7} = \frac{6}{7} \approx 0.857$$

So at least **85.7 %** of the program must be parallel. General formula: $P = \dfrac{1 - 1/S_{\text{target}}}{1 - 1/N}$.

### 5.4 Worked example 4 (find the required number of cores)

90 % parallel; target speed-up **5**. $\dfrac{1}{5} = 0.1 + \dfrac{0.9}{N} \Rightarrow \dfrac{0.9}{N} = 0.1 \Rightarrow N = $ **9** cores.
With 80 % parallel, a speed-up of **5** is **impossible** with any finite $N$, because the maximum is $1/0.2 = 5$, reached only as $N \to \infty$; a speed-up of 4 needs $0.25 = 0.2 + 0.8/N \Rightarrow N = 16$.

### 5.5 Quick table (computed by script)

| Parallel fraction $P$ | N = 2 | N = 4 | N = 8 | N = 16 | N → ∞ |
|---|---|---|---|---|---|
| 0.50 | 1.333 | 1.600 | 1.778 | 1.882 | 2 |
| 0.60 | 1.429 | 1.818 | 2.105 | 2.286 | 2.5 |
| 0.75 | 1.600 | 2.286 | 2.909 | 3.368 | 4 |
| 0.90 | 1.818 | 3.077 | 4.706 | 6.400 | 10 |
| 0.95 | 1.905 | 3.478 | 5.926 | 9.143 | 20 |

**Gustafson's law (mention for full marks).** Amdahl fixes the problem size. If the problem grows with the number of cores (bigger data on bigger machines), the *scaled* speed-up is $N - S(N-1)$; e.g. $S = 0.1$, $N = 10$ gives $10 - 0.9 = 9.1$. This explains why massively parallel machines are still useful.

> **বাংলায়:** Amdahl's law বলে: serial অংশ S হলে N core-এ speed-up ≤ 1/(S + (1−S)/N), আর যত core-ই দাও, সর্বোচ্চ speed-up 1/S। 25% serial হলে 2 core-এ 1.6, 4 core-এ প্রায় 2.29, অসীম core-এও 4-এর বেশি নয়।

## 6. User threads and kernel threads

| | **User-level threads** | **Kernel-level threads** |
|---|---|---|
| Managed by | A thread library in user space, **without kernel support** | The **operating system kernel** directly |
| Kernel knows about them? | No: kernel sees only the process | Yes: each is scheduled by the kernel |
| Create / switch cost | Very low (no system call, no mode switch) | Higher (system call, kernel data structures) |
| Blocking system call | **Blocks the whole process** (all its threads) | Blocks only that thread |
| Multicore parallelism | No (the kernel gives the process one CPU) | **Yes** |
| Scheduling | Application-specific, by the library | By the kernel scheduler |
| Portability | Runs on any OS | OS-specific |
| Examples | GNU Portable Threads, early Java green threads | Windows, Linux, macOS, Solaris threads |

User threads must ultimately be mapped to kernel threads; the mapping is the **multithreading model**.

> **বাংলায়:** User thread library দিয়ে user space-এ চলে, kernel জানেই না; তাই দ্রুত, কিন্তু একটা thread blocking system call করলে পুরো process আটকে যায় আর multicore ব্যবহার হয় না। Kernel thread kernel নিজে চালায়, তাই এই দুটো সমস্যা নেই, কিন্তু খরচ বেশি।

## 7. Multithreading models

### 7.1 Many-to-one

```text
   user threads:    U   U   U   U
                     \   \  /   /
                      \   \/   /
   kernel thread:         K
```

- Many user-level threads mapped to **one** kernel thread; thread management is done by the library in user space, so it is efficient.
- **Drawbacks:** the entire process blocks if one thread makes a blocking system call; only one thread can access the kernel at a time, so threads **cannot run in parallel** on multicore systems.
- **Examples:** Solaris **Green Threads**, **GNU Portable Threads**. Very few systems use it today.

### 7.2 One-to-one

```text
   user threads:    U   U   U   U
                    |   |   |   |
   kernel threads:  K   K   K   K
```

- Each user thread maps to its **own kernel thread**.
- **Advantages:** more concurrency; another thread can run when one blocks; multiple threads run **in parallel** on multiprocessors.
- **Drawback:** creating a user thread requires creating a kernel thread, and too many kernel threads burden the system, so many systems **limit the number of threads**.
- **Examples:** **Linux**, the **Windows** family (and Solaris 9 onward).

### 7.3 Many-to-many

```text
   user threads:    U   U   U   U   U
                     \  |  \ /  |  /
                      \ |   X   | /
   kernel threads:      K   K   K        (m <= n)
```

- Multiplexes many user threads onto a **smaller or equal** number of kernel threads; the number of kernel threads may depend on the application or machine (an application may get more kernel threads on an 8-core machine than on a 4-core one).
- **Advantages:** developers can create as many user threads as they need; the corresponding kernel threads run in parallel; when a thread blocks, the kernel can schedule another.
- **Drawback:** complex to implement (needs coordination between the user library and kernel, e.g. **scheduler activations** with *upcalls* and **lightweight processes (LWPs)** as virtual processors).
- **Examples:** Solaris before version 9, Windows with the **ThreadFiber** package.

**Two-level model:** a variation of many-to-many that **also** allows a user thread to be **bound** to a kernel thread. Examples: IRIX, HP-UX, Tru64 UNIX, Solaris 8 and earlier.

### 7.4 Comparison

| | Many-to-one | One-to-one | Many-to-many |
|---|---|---|---|
| Mapping | n user : 1 kernel | 1 : 1 | n user : m kernel (m ≤ n) |
| Parallelism on multicore | **No** | Yes | Yes |
| One thread blocks | **Whole process blocks** | Only that thread | Only that thread |
| Thread-creation cost | Lowest | Highest (kernel thread each) | Medium |
| Limit on number of threads | No | Often yes | No |
| Implementation | Simple | Simple | **Complex** |
| Examples | Green threads, GNU Portable Threads | Linux, Windows | Old Solaris, Windows ThreadFiber |

> **Key idea:** Most modern OSs (Linux, Windows) use **one-to-one** because cores are plentiful and kernel threads are cheap enough; many-to-many's flexibility is now found in language runtimes (Go goroutines, Java virtual threads) that multiplex many light threads onto a pool of kernel threads.

> **বাংলায়:** Many-to-one-এ অনেক user thread একটা kernel thread-এ: একটা আটকালে সব আটকায়, parallel চলে না। One-to-one-এ প্রতিটার জন্য আলাদা kernel thread: parallel চলে, কিন্তু thread সংখ্যা সীমিত রাখতে হয় (Linux, Windows)। Many-to-many দুটোর সুবিধা দেয় কিন্তু বানানো জটিল।

## 8. Thread libraries and Pthreads code

The three main thread libraries are **POSIX Pthreads** (a *specification*, implemented on UNIX, Linux, macOS; may be user- or kernel-level), **Windows threads** (kernel-level) and **Java threads** (implemented using the host system's library). Two general strategies exist: **asynchronous threading** (parent creates a child and both run independently, e.g. a server) and **synchronous threading** (parent waits for children to finish: the **fork-join** pattern).

Key Pthreads calls:

| Call | Purpose |
|---|---|
| `pthread_create(&tid, &attr, func, arg)` | Create a thread running `func(arg)`; returns 0 on success |
| `pthread_join(tid, &ret)` | Wait for thread `tid` to terminate (like `wait()` for processes) |
| `pthread_exit(val)` | Terminate the calling thread |
| `pthread_self()` | ID of the calling thread |
| `pthread_attr_init(&attr)` | Default attributes (stack size, scheduling) |
| `pthread_mutex_lock/unlock(&m)` | Mutual exclusion on shared data |
| `pthread_cancel(tid)` | Request cancellation of a thread |

Compile with `gcc prog.c -pthread`.

### 8.1 Program 1: summation thread (textbook style)

```c
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
int sum;                              /* shared by all threads of the process */
void *runner(void *param) {
    int upper = atoi(param);
    sum = 0;
    for (int i = 1; i <= upper; i++) sum += i;
    pthread_exit(0);
}
int main(int argc, char *argv[]) {
    pthread_t tid;
    pthread_attr_t attr;
    pthread_attr_init(&attr);
    pthread_create(&tid, &attr, runner, argv[1]);
    pthread_join(tid, NULL);          /* wait: otherwise sum may still be 0 */
    printf("sum = %d\n", sum);
    return 0;
}
```

Run as `./sum 10` → **`sum = 55`**; `./sum 100` → **`sum = 5050`** (verified). The output is deterministic **only because of `pthread_join`**: `main` reads `sum` after the thread has finished. The global `sum` is visible to both threads because they share the data section.

### 8.2 Program 2: several threads, fork-join

```c
#include <pthread.h>
#include <stdio.h>
#define T 4
int square[T];
void *work(void *arg) {
    int id = *(int *)arg;
    square[id] = id * id;            /* each thread writes its own slot */
    return NULL;
}
int main(void) {
    pthread_t tid[T]; int ids[T];
    for (int i = 0; i < T; i++) { ids[i] = i; pthread_create(&tid[i], NULL, work, &ids[i]); }
    for (int i = 0; i < T; i++) pthread_join(tid[i], NULL);
    int total = 0;
    for (int i = 0; i < T; i++) { printf("%d ", square[i]); total += square[i]; }
    printf("\ntotal = %d\n", total);
    return 0;
}
```

Output (verified): **`0 1 4 9`** then **`total = 14`**. The threads may *run* in any order, but the printing happens in `main` after all joins, and each thread writes a different array element, so the output is always the same. A common bug: passing `&i` instead of `&ids[i]`; the loop variable keeps changing, so several threads may see the same value.

### 8.3 Program 3: a race condition

```c
#include <pthread.h>
#include <stdio.h>
#define N 1000000
long counter = 0;
pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
int use_lock;
void *inc(void *arg) {
    for (int i = 0; i < N; i++) {
        if (use_lock) pthread_mutex_lock(&m);
        counter++;                       /* load, add, store: not atomic */
        if (use_lock) pthread_mutex_unlock(&m);
    }
    return NULL;
}
int main(int argc, char *argv[]) {
    use_lock = argc > 1;
    pthread_t t1, t2;
    pthread_create(&t1, NULL, inc, NULL);
    pthread_create(&t2, NULL, inc, NULL);
    pthread_join(t1, NULL);
    pthread_join(t2, NULL);
    printf("counter = %ld\n", counter);
    return 0;
}
```

Without the lock, five runs on a multicore Linux machine printed 1110177, 1137950, 1106275, 1047598 and 1052153: **unpredictable and less than 2,000,000**, because two threads can load the same old value and both store value+1, losing an update. With the mutex (`./race lock`) it prints **`counter = 2000000`** every time. In an exam, the correct answer for the unlocked version is "**nondeterministic, at most 2,000,000** (usually less)"; with the lock, exactly 2,000,000. Do not claim the result is at least 1,000,000: with unlucky interleavings the theoretical minimum is far lower (2), even though real runs land near 1–1.2 million.

> **বাংলায়:** pthread_create() নতুন thread চালায়, pthread_join() সেটা শেষ হওয়া পর্যন্ত অপেক্ষা করে। Global variable সব thread দেখে, তাই lock ছাড়া counter++ করলে update হারিয়ে যায় (race condition); mutex দিলে ফল সবসময় 2,000,000।

## 9. Threading issues (classic exam questions)

### 9.1 `fork()` and `exec()` in a multithreaded program

- If one thread calls `fork()`, does the new process duplicate **all threads** or only the **calling thread**? Some UNIX systems provide both versions. **POSIX `fork()` duplicates only the calling thread.**
- If a thread calls `exec()`, the program specified **replaces the entire process, including all threads**.
- So: if `exec()` is called immediately after `fork()`, duplicating all threads is unnecessary.

### 9.2 Verified output: thread inside a child process

```c
#include <pthread.h>
#include <stdio.h>
#include <unistd.h>
#include <sys/wait.h>
int value = 0;
void *runner(void *param) { value = 5; pthread_exit(0); }
int main(void) {
    pid_t pid = fork();
    if (pid == 0) {                                /* child  */
        pthread_t tid;
        pthread_create(&tid, NULL, runner, NULL);
        pthread_join(tid, NULL);
        printf("CHILD: value = %d\n", value);      /* LINE C */
    } else if (pid > 0) {                          /* parent */
        wait(NULL);
        printf("PARENT: value = %d\n", value);     /* LINE P */
    }
    return 0;
}
```

Output (verified):

```text
CHILD: value = 5
PARENT: value = 0
```

The thread shares the **child's** address space, so the child sees 5. The parent has its own copy of `value` after `fork()`, which nobody changed, so it prints 0. This single question tests both ideas: threads share memory, processes do not.

### 9.3 Counting processes and threads

```c
pid_t pid = fork();
if (pid == 0) {          /* child only */
    fork();
    thread_create(...);
}
fork();
```

Trace: the first `fork` gives 2 processes (parent P0, child P1). Only P1 runs the `if` block: its `fork` creates P2, and **both P1 and P2** call `thread_create` → **2 threads** created. Then all three processes execute the last `fork` → 6 processes. Answer: **6 unique processes, 2 unique threads** (checked by a simulation script). The children of the last `fork` copy only the calling thread, so no extra threads appear.

### 9.4 Other issues (one line each)

- **Signal handling:** a signal may be delivered to the thread it applies to, to every thread, to certain threads, or to a designated thread. Synchronous signals (e.g. illegal memory access) go to the thread that caused them; `kill(pid, sig)` targets a process, `pthread_kill(tid, sig)` a thread.
- **Thread cancellation:** terminating a thread before it finishes. **Asynchronous cancellation** kills the target immediately (dangerous: it may hold locks or be mid-update). **Deferred cancellation** (the Pthreads default) lets the target check periodically at *cancellation points* and exit cleanly.
- **Thread pools:** create a number of threads at start-up and let them wait for work. Benefits: serving a request with an existing thread is faster than creating one, and the pool **bounds** the number of threads, protecting the system.
- **Thread-local storage (TLS):** each thread's own copy of certain data that persists across function calls (unlike local variables), e.g. a transaction ID per thread; `__thread` in GCC, `ThreadLocal` in Java.
- **Scheduler activations:** in many-to-many and two-level models, the kernel provides **lightweight processes (LWPs)** as virtual processors and informs the library of events through **upcalls**, so the library can keep the right number of kernel threads.
- **Implicit threading:** let compilers and run-time libraries manage threads: thread pools, **fork-join**, **OpenMP** (`#pragma omp parallel`), Grand Central Dispatch, Intel TBB.

> **বাংলায়:** POSIX-এ fork() শুধু ডাকা thread-টাকেই কপি করে, আর exec() পুরো process (সব thread) বদলে দেয়। Child-এর thread value বদলালে শুধু child-এ 5 হয়, parent-এ 0 থাকে, কারণ process memory আলাদা কিন্তু thread memory ভাগ করে।

## 10. Exam variants you must be able to solve

| Asked | What to write |
|---|---|
| "Define thread. Differentiate thread and process." | Definition with the four private items + comparison table |
| "State the benefits of multithreading." | Responsiveness, resource sharing, economy, scalability, each with an example |
| "User vs kernel threads." | Table in Section 6 |
| "Explain the multithreading models with figures." | Three figures + pros/cons + examples; mention two-level |
| Amdahl: "find the speed-up on N cores" | $1/(S + (1-S)/N)$; show substitution; give max $1/S$ |
| Amdahl: "find the required parallel fraction / cores" | Rearrange: $P = (1 - 1/S_t)/(1 - 1/N)$, $N = P/(1/S_t - S)$ |
| "Concurrency vs parallelism; data vs task parallelism." | Section 4 with the Gantt figures |
| Output of a Pthreads program | Check for `pthread_join`; shared vs per-thread data; race conditions |
| `fork()` + thread questions | Section 9.2 (CHILD 5 / PARENT 0) and 9.3 (6 processes, 2 threads) |

## 11. Common mistakes

- Saying threads share the **stack** or **registers**. Each thread has its **own** stack, PC and registers.
- Saying user-level threads can run in parallel on multiple cores under many-to-one. They cannot.
- In Amdahl problems, plugging the **parallel** fraction where the formula needs the **serial** fraction.
- Claiming speed-up grows linearly with the number of cores. The limit is $1/S$.
- Forgetting efficiency is speed-up **divided by** N.
- Predicting a fixed answer for an unsynchronised counter. It is nondeterministic.
- Forgetting `pthread_join`, then claiming `main` will print the final result.
- Saying `fork()` in a threaded program copies all threads (POSIX copies only the caller).

## 12. Viva quick answers

- **What is a thread?** A basic unit of CPU utilisation with its own thread ID, PC, registers and stack, sharing code, data and files with other threads of its process.
- **Why is a thread called a lightweight process?** It has less state of its own, so creating and switching threads is much cheaper than for processes.
- **Four benefits?** Responsiveness, resource sharing, economy, scalability.
- **What do threads of one process not share?** Stack, registers, program counter, thread ID (and TLS).
- **Which model does Linux use?** One-to-one (each thread is a kernel task created with `clone()`).
- **Main drawback of many-to-one?** One blocking system call blocks all threads; no parallelism on multicore.
- **Amdahl's law in one sentence?** Speed-up on N cores is at most $1/(S + (1-S)/N)$, so the serial fraction $S$ limits it to $1/S$.
- **Concurrency vs parallelism?** Concurrency = progress on several tasks (can be interleaved on one core); parallelism = simultaneous execution on several cores.
- **What does `pthread_join` do?** Waits for the given thread to terminate, like `wait()` for a child process.
- **Asynchronous vs deferred cancellation?** Immediate kill vs the target checking at cancellation points; deferred is safer and the Pthreads default.
- **Why thread pools?** Faster service with pre-created threads and a bound on the number of threads.
- **Does `exec()` in one thread keep the other threads?** No, it replaces the whole process, all threads included.

## Summary

- **Thread** = thread ID + PC + registers + stack; shares code, data, files with its process; process = resource owner, thread = unit of scheduling.
- **Benefits:** responsiveness, resource sharing, economy (Solaris: process creation about 30× slower, switch about 5× slower), scalability.
- **Concurrency ≠ parallelism**; data vs task parallelism; five multicore challenges.
- **Amdahl:** speed-up $\le 1/(S + (1-S)/N)$, max $1/S$; 25 % serial → 1.6 (2 cores), 2.29 (4 cores), 4 (∞).
- **User vs kernel threads**; models: **many-to-one** (no parallelism, blocking blocks all), **one-to-one** (Linux, Windows), **many-to-many** (flexible, complex), two-level.
- **Pthreads:** `pthread_create`, `pthread_join`, mutex; summation → 55; unsynchronised counter is nondeterministic, with a mutex exactly 2,000,000.
- `fork()` copies only the calling thread; `exec()` replaces all threads; child-thread write → CHILD 5, PARENT 0.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Threads & Concurrency"; Tanenbaum & Bos, *Modern Operating Systems*, "Threads"; Stallings, *Operating Systems*, "Threads".
