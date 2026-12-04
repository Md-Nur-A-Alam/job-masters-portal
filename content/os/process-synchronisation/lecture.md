# Process Synchronisation

> **In one line:** When cooperating processes or threads share data, the final result can depend on the exact order in which their instructions interleave (a **race condition**); **process synchronisation** is the set of techniques (atomic hardware instructions, locks, semaphores, monitors) that force the shared-data operations to behave as if they were indivisible.
>
> **বাংলায়:** একাধিক process বা thread যখন একই data ব্যবহার করে, তখন কার instruction কখন চলবে তার ওপর ফলাফল বদলে যেতে পারে; একে race condition বলে। Synchronisation মানে এমন ব্যবস্থা করা যাতে shared data-র ওপর কাজগুলো "একবারে পুরোটা" (atomic) হয়, মাঝপথে অন্য কেউ ঢুকতে না পারে।

**Learning objectives.** After this lecture you can:

1. Distinguish **independent** and **cooperating** processes, and list why processes cooperate.
2. Explain why `counter++` is not atomic and trace an interleaving that produces a wrong value.
3. Define **race condition**, **atomicity** and **critical section**, and state the three requirements of a critical-section solution.
4. Enumerate all possible outcomes of small concurrent programs (an exam favourite).
5. Explain the hardware instructions **test-and-set** and **compare-and-swap** and use them to build a lock.
6. Explain why a plain lock variable fails and why disabling interrupts does not scale to multiprocessors.

**Where it sits.** This topic follows *processes and threads* and *inter-process communication* (shared memory). It is the doorway to *the critical-section problem and its solutions* (Peterson's algorithm, bakery algorithm), *semaphores*, *monitors*, the *classical problems* (producer–consumer, readers–writers, dining philosophers) and, when synchronisation goes wrong, *deadlock*.

## 1. Independent vs cooperating processes

| | Independent process | Cooperating process |
|---|---|---|
| Definition | Cannot affect or be affected by other executing processes | Can affect or be affected by other processes |
| Shares data? | No | Yes (shared memory, files, messages) |
| Result | Deterministic: depends only on its input | Can be non-deterministic: depends on relative timing |
| Reproducible? | Always | Not necessarily |
| Needs synchronisation? | No | **Yes** |

**Why let processes cooperate?** (Silberschatz lists four reasons.)

1. **Information sharing:** several applications use the same data (a shared file, a clipboard).
2. **Computation speed-up:** split a task into subtasks that run in parallel on multiple cores.
3. **Modularity:** build the system as separate processes or threads.
4. **Convenience:** a user edits, compiles and prints at the same time.

Cooperating processes communicate by **shared memory** (fast, but the programmer must synchronise) or **message passing** (the kernel synchronises; slower). This lecture is about the shared-memory case.

**Bernstein's conditions** give a precise test for when two statements $S_1, S_2$ can run concurrently without interfering. With $R(S)$ the set of variables read and $W(S)$ the set written:

$$R(S_1) \cap W(S_2) = \varnothing,\quad W(S_1) \cap R(S_2) = \varnothing,\quad W(S_1) \cap W(S_2) = \varnothing.$$

Example: `a = x + y` and `b = x * 2` can run concurrently (both only read `x`). `x = x + 1` and `y = x` cannot ($W(S_1) \cap R(S_2) = \{x\}$).

> **বাংলায়:** Independent process অন্য কারো ওপর প্রভাব ফেলে না, তাই তার ফলাফল সবসময় একই। Cooperating process data ভাগ করে নেয়, তাই কে কখন চলল তার ওপর ফলাফল বদলাতে পারে; এখানেই synchronisation দরকার।

## 2. The motivating example: producer–consumer with a counter

A bounded buffer of size `BUFFER_SIZE` shared by a producer and a consumer, with a shared integer `counter` = number of full slots (Silberschatz's version):

```c
/* producer */                          /* consumer */
while (true) {                          while (true) {
    /* produce next_produced */             while (counter == 0)
    while (counter == BUFFER_SIZE)              ;            /* buffer empty */
        ;                /* buffer full */  next_consumed = buffer[out];
    buffer[in] = next_produced;             out = (out + 1) % BUFFER_SIZE;
    in = (in + 1) % BUFFER_SIZE;            counter--;
    counter++;                              /* consume next_consumed */
}                                       }
```

Each routine is correct on its own. Run concurrently, they can corrupt `counter`.

## 3. Why `counter++` is not atomic

A single C statement compiles to several machine instructions:

```text
counter++                          counter--
  register1 = counter   (LOAD)       register2 = counter   (LOAD)
  register1 = register1 + 1 (ADD)    register2 = register2 - 1 (SUB)
  counter = register1   (STORE)      counter = register2   (STORE)
```

`register1` and `register2` may even be the same physical register: each process has its own saved copy in its PCB, so a context switch between instructions is invisible to the code.

**The classic trace** (counter = 5, one `++` and one `--` run concurrently; the correct answer is 5):

| Step | Who | Instruction | register1 | register2 | counter |
|---|---|---|---|---|---|
| T0 | producer | register1 = counter | 5 | | 5 |
| T1 | producer | register1 = register1 + 1 | 6 | | 5 |
| T2 | consumer | register2 = counter | 6 | 5 | 5 |
| T3 | consumer | register2 = register2 − 1 | 6 | 4 | 5 |
| T4 | producer | counter = register1 | 6 | 4 | **6** |
| T5 | consumer | counter = register2 | 6 | 4 | **4** |

Final value **4**, which is wrong. If T4 and T5 are swapped, the final value is **6**, also wrong.

**All possible outcomes.** Each side has 3 instructions, so there are $\binom{6}{3} = 20$ interleavings. Enumerating all of them by program gives:

| Final counter | Number of interleavings |
|---|---|
| 4 | 9 |
| **5** (correct) | 2 |
| 6 | 9 |

Only the 2 **serial** orders (all of one before all of the other) give 5. So in this model, **18 of 20 interleavings are wrong**. Real hardware switches rarely, so the bug appears only occasionally, which makes it hard to reproduce and debug.

> **Key idea:** A **race condition** is a situation where several processes access and manipulate the same data concurrently and the outcome depends on the particular order in which the accesses take place. The cure is to make sure only one process at a time manipulates the shared data.
>
> **বাংলায়:** `counter++` আসলে তিনটা আলাদা machine instruction (LOAD, ADD, STORE)। মাঝখানে context switch হলে দুই process একই পুরনো মান পড়ে, আর একজনের update হারিয়ে যায় (lost update)।

## 4. More race outcomes examiners ask

All of these were enumerated by brute force over every interleaving of LOAD / operate / STORE.

| Program (shared x) | Possible final values |
|---|---|
| x = 0; T1: `x++`; T2: `x++` | **1, 2** (2 only in 2 of 20 interleavings) |
| x = 0; T1: `x = x + 1`; T2: `x = x + 2` | **1, 2, 3** |
| x = 1; T1: `x = x + 1`; T2: `x = x * 2` | **2, 3, 4** |
| x = 0; three threads each `x++` once | **1, 2, 3** |
| x = 0; two threads each run `x++` **n** times (n ≥ 2) | every value from **2 to 2n** |

If each statement were atomic, `x = x + 1` ‖ `x = x * 2` from 1 could give only 4 (add first) or 3 (double first). The value 2 is possible only because the statements are not atomic: both read 1, and the last store wins.

**Why can the loop version end at 2 (not n)?** Schedule (n ≥ 2):

1. T1 loads 0 and is preempted.
2. T2 runs $n-1$ complete increments (x = n − 1).
3. T1 adds 1 to its stale 0 and stores **1**.
4. T2 loads 1 for its last increment and is preempted.
5. T1 runs its remaining $n-1$ increments to completion.
6. T2 adds 1 to its stale 1 and stores **2**.

The enumeration for n = 2, 3, 4 confirms outcomes {2..4}, {2..6}, {2..8}.

## 5. Real-world races

- **Bank account:** two ATMs withdraw from the same balance; both read 10,000, both subtract, the last write wins and one withdrawal is lost.
- **Kernel data:** two processes call `fork()` at once and the kernel variable `next_available_pid` is read by both: two children could get the same PID unless the kernel protects it. Lists of open files, memory allocation tables and interrupt handlers are similar.
- **Check-then-act on files:** `if (!exists(f)) create(f);` in two processes (time-of-check to time-of-use, a security bug class).
- **Ticket booking:** two users see "1 seat left" and both book it.

## 6. Atomicity and the critical section

An operation is **atomic** if it appears to the rest of the system to happen **all at once or not at all**: no other process can observe or interfere with an intermediate state.

The **critical section (CS)** of a process is the segment of code in which it accesses shared data. Every process is structured as:

```text
do {
    [ entry section ]      ← ask permission
        critical section   ← touch shared data
    [ exit section ]       ← announce leaving
        remainder section
} while (true);
```

A solution to the **critical-section problem** must satisfy three requirements:

1. **Mutual exclusion:** if one process is in its CS, no other process is in its CS.
2. **Progress:** if no process is in its CS and some want to enter, only processes not in their remainder section take part in deciding who enters next, and the decision cannot be postponed indefinitely.
3. **Bounded waiting:** there is a bound on how many times others may enter their CS after a process has requested entry and before it is granted.

(Assumption: each process runs at non-zero speed; no assumption about relative speeds.) Solutions such as Peterson's algorithm, semaphores and monitors are covered in the next topics. Here we see why the naive approaches fail and what hardware gives us.

> **বাংলায়:** Critical section হলো কোডের সেই অংশ যেখানে shared data পরিবর্তন হয়। সঠিক সমাধানে তিনটা শর্ত লাগবে: একসাথে একজনই ঢুকবে (mutual exclusion), কেউ না থাকলে সিদ্ধান্ত আটকে থাকবে না (progress), আর কাউকে অনন্তকাল অপেক্ষা করতে হবে না (bounded waiting)।

## 7. Two naive solutions that fail

### 7.1 A plain lock variable

```c
int lock = 0;                 /* shared */
while (lock == 1) ;           /* entry: wait until free  */
lock = 1;                     /*        then take it      */
/* critical section */
lock = 0;                     /* exit */
```

The **test** (`lock == 1`) and the **set** (`lock = 1`) are two separate steps. Trace:

| Step | P0 | P1 | lock |
|---|---|---|---|
| 1 | reads lock = 0 | | 0 |
| 2 | | reads lock = 0 | 0 |
| 3 | sets lock = 1 | | 1 |
| 4 | **enters CS** | | 1 |
| 5 | | sets lock = 1 | 1 |
| 6 | | **enters CS** | 1 |

**Both are in the critical section:** mutual exclusion is violated. Enumerating all 20 interleavings of (read, set, enter) for two processes, **12** put both processes in the CS at once. The lock itself has a race condition.

### 7.2 Disabling interrupts

On a **uniprocessor**, a process can disable interrupts before its CS and enable them after: no timer interrupt means no context switch, so the sequence runs atomically. Problems:

- On a **multiprocessor** it does not help: another CPU runs concurrently anyway, and disabling interrupts on all CPUs is slow (messages to every processor) and delays entry to every CS.
- Giving user processes the power to disable interrupts is dangerous (a buggy process could never re-enable them), and the system clock may drift if it is updated by interrupts.
- So it is used only inside the kernel for very short sections on a single CPU.

## 8. Hardware support: atomic instructions

Modern processors provide instructions that **read and modify a memory word atomically**, as one indivisible bus operation. If two such instructions are issued simultaneously on different CPUs, they are executed sequentially in some order.

### 8.1 test_and_set

```c
/* semantics; executed atomically by the hardware */
bool test_and_set(bool *target) {
    bool rv = *target;
    *target = true;
    return rv;                  /* old value */
}

bool lock = false;              /* shared */
do {
    while (test_and_set(&lock)) ;      /* spin while it was already true */
        /* critical section */
    lock = false;
        /* remainder section */
} while (true);
```

The first process to execute `test_and_set` gets back `false` (the lock was free) and has already set it to `true` in the same atomic step, so the gap of Section 7.1 is gone. Enumerating all interleavings of the atomic version confirms that **at most one** process is ever in the CS.

### 8.2 compare_and_swap (CAS)

```c
/* semantics; executed atomically */
int compare_and_swap(int *value, int expected, int new_value) {
    int temp = *value;
    if (*value == expected)
        *value = new_value;
    return temp;                /* always returns the original value */
}

int lock = 0;
do {
    while (compare_and_swap(&lock, 0, 1) != 0) ;   /* acquire */
        /* critical section */
    lock = 0;                                      /* release */
        /* remainder section */
} while (true);
```

On x86 it is the `lock cmpxchg` instruction; ARM uses the load-linked / store-conditional pair (`LDREX/STREX`, `LDXR/STXR`).

**CAS without a lock (lock-free increment):**

```c
void increment(atomic_int *v) {
    int temp;
    do {
        temp = *v;                                    /* read           */
    } while (temp != compare_and_swap(v, temp, temp + 1));  /* retry if changed */
}
```

If another thread changed `*v` between the read and the CAS, the CAS fails and the loop retries with the new value: no update is lost. This is how `atomic_fetch_add` (C11), `AtomicInteger.incrementAndGet()` (Java) and `std::atomic<int>::operator++` behave.

### 8.3 Properties

| | test_and_set lock | CAS lock |
|---|---|---|
| Mutual exclusion | Yes | Yes |
| Progress | Yes | Yes |
| **Bounded waiting** | **No** (a process can lose the race forever) | **No** |
| Busy waiting | Yes (spinlock) | Yes |

Bounded waiting can be added with a `waiting[n]` array: on exit, a process scans the array cyclically and hands the CS directly to the next waiting process, so any waiter enters within $n - 1$ turns.

**Spinlocks vs blocking locks.** A lock that busy-waits is a **spinlock**. It wastes CPU while waiting, but avoids a context switch, so it is good on multiprocessors when the lock is held for a very short time (shorter than two context switches). For long waits, a blocking lock (mutex or semaphore that puts the process to sleep) is better.

> **বাংলায়:** test_and_set আর compare_and_swap হার্ডওয়্যারের এমন instruction যা "পড়া আর লেখা" একসাথে, মাঝে বিরতি ছাড়া করে। তাই সাধারণ lock variable-এর ফাঁকটা (দুজনেই 0 পড়ে ফেলা) আর থাকে না। তবে সাধারণ রূপে bounded waiting নিশ্চিত হয় না।

## 9. A race you can run (C, pthreads)

```c
#include <pthread.h>
#include <stdio.h>
#define N 1000000
long counter = 0;
pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;

void *work(void *arg) {
    for (int i = 0; i < N; i++) {
        /* pthread_mutex_lock(&m);   ← uncomment to fix */
        counter++;
        /* pthread_mutex_unlock(&m); */
    }
    return NULL;
}
int main(void) {
    pthread_t a, b;
    pthread_create(&a, NULL, work, NULL);
    pthread_create(&b, NULL, work, NULL);
    pthread_join(a, NULL); pthread_join(b, NULL);
    printf("%ld\n", counter);
}
```

**Expected output:** without the mutex, on a multicore machine the printed value is usually **less than 2000000** and changes from run to run (compile without optimisation; an optimising compiler may keep `counter` in a register and make the loss even larger). Theoretically any value from 2 to 2,000,000 is possible (Section 4). With the mutex (or with `_Atomic long counter` / `atomic_fetch_add`), it always prints **2000000**.

## 10. Exam variants you must be able to solve

| Asked | What to do |
|---|---|
| "What are the possible values of x?" | Break each statement into LOAD/op/STORE; try "both read the old value" orders; list the set |
| "Show an interleaving that gives value v" | Write a step table like Section 3 |
| "Why is counter++ not atomic?" | Three machine instructions + context switch between them |
| "Does this lock guarantee mutual exclusion?" | Look for a gap between test and set; give the trace |
| "Explain test-and-set / CAS" | Semantics + lock code + note on bounded waiting |
| "Independent vs cooperating" | Table in Section 1 + four reasons |
| "Can S1 and S2 run concurrently?" | Bernstein's conditions |

## 11. Common mistakes

- Assuming one line of C is one machine instruction.
- Listing only the "correct" result for a race question; examiners want **all** possible values.
- Saying the minimum of "two threads × n increments" is n (it is 2 for n ≥ 2).
- Claiming disabling interrupts solves the problem on multiprocessors.
- Saying test-and-set alone guarantees bounded waiting.
- Confusing **race condition** (wrong result due to timing) with **deadlock** (no progress at all).
- Thinking `volatile` in C makes `x++` atomic (it only prevents caching in a register; the three steps remain).

## 12. Viva quick answers

- **Race condition?** Outcome depends on the order of concurrent accesses to shared data.
- **Cooperating process?** One that can affect or be affected by others, usually by sharing data.
- **Why is counter++ unsafe?** It is LOAD, ADD, STORE; a switch in between loses an update.
- **Atomic operation?** Executes as one indivisible step; no intermediate state is visible.
- **Critical section?** Code that accesses shared data; only one process may be inside.
- **Three requirements?** Mutual exclusion, progress, bounded waiting.
- **test_and_set?** Atomically returns the old value and sets the word to true.
- **CAS?** Atomically sets the word to a new value only if it equals the expected value; returns the old value.
- **Spinlock?** A lock that busy-waits; good for short waits on multiprocessors.
- **Why not disable interrupts?** Fails on multiprocessors and is unsafe for user code.
- **Is message passing free of races?** The kernel synchronises the channel, but logic races between processes can still occur.

## Summary

- **Independent** processes share nothing; **cooperating** processes share data and need synchronisation.
- `counter++` = LOAD, ADD, STORE; with ++ and −− from 5, outcomes are 4, 5, 6 (only 2 of 20 interleavings give 5).
- A **race condition** makes the result depend on timing; the fix is to make the shared-data operation **atomic** by protecting it as a **critical section**.
- CS solutions need **mutual exclusion, progress, bounded waiting**.
- A plain lock variable fails (test and set are separate); disabling interrupts fails on multiprocessors.
- Hardware **test_and_set** and **compare_and_swap** make read-modify-write atomic; simple spinlocks built on them lack bounded waiting.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Synchronization Tools"; Tanenbaum & Bos, *Modern Operating Systems*, "Race conditions" and "Mutual exclusion with busy waiting"; Stallings, *Operating Systems*, "Concurrency: Mutual Exclusion and Synchronization".
