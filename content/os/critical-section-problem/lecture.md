# Critical Section Problem

> **In one line:** When several processes share data, the code that touches that data (the *critical section*) must be run by only one process at a time; the critical-section problem is to design an entry/exit protocol that guarantees **mutual exclusion, progress and bounded waiting**, using software (Peterson), hardware instructions, mutex locks or semaphores.
>
> **বাংলায়:** একাধিক process যখন একই shared data বদলায়, তখন যে অংশে data বদলানো হয় (critical section) সেখানে একসাথে একজনের বেশি ঢুকতে দেওয়া যাবে না। কে কখন ঢুকবে আর বের হবে, সেই নিয়মটা এমনভাবে বানাতে হবে যাতে mutual exclusion, progress আর bounded waiting তিনটাই বজায় থাকে।

**Learning objectives.** After this lecture you can:

1. Explain a **race condition** with the `count++` / `count--` example and list every possible final value.
2. State the **three requirements** of a correct solution in textbook wording, and test any proposed algorithm against them.
3. Write **Peterson's solution** and give a proof sketch of all three requirements.
4. Explain hardware support (`test_and_set`, `compare_and_swap`), **mutex locks** and **spinlocks**.
5. Define **counting** and **binary semaphores**, write `wait()`/`signal()`, and trace semaphore values and waiting queues by hand.
6. Solve the three classic problems: **bounded buffer (producer-consumer)**, **readers-writers** and **dining philosophers**.
7. Answer output/trace questions: "which output is possible?", "final semaphore value?", "can this code deadlock?".

**Where it sits.** This topic follows *processes and threads* (where we learn that processes run concurrently and can be preempted at any instruction) and comes before *deadlocks* (where badly ordered locks cause permanent blocking). It also connects to *monitors* and to *CPU scheduling* (priority inversion). In Silberschatz it is the chapter "Synchronization Tools" followed by "Synchronization Examples"; Tanenbaum calls it "Interprocess Communication: race conditions and mutual exclusion".

## 1. Race condition: why we need synchronisation

A **race condition** is a situation where several processes access and manipulate the same data concurrently, and the outcome depends on the particular order in which the accesses take place.

The classic example: a shared `count = 5`. The producer executes `count++` and the consumer executes `count--`. In machine language each statement is **three** instructions:

```text
count++                    count--
  r1 = count   (load)        r2 = count   (load)
  r1 = r1 + 1  (add)         r2 = r2 - 1  (sub)
  count = r1   (store)       count = r2   (store)
```

One bad interleaving:

| Step | Executes | r1 | r2 | count |
|---|---|---|---|---|
| T0 | producer: r1 = count | 5 | | 5 |
| T1 | producer: r1 = r1 + 1 | 6 | | 5 |
| T2 | consumer: r2 = count | 6 | 5 | 5 |
| T3 | consumer: r2 = r2 − 1 | 6 | 4 | 5 |
| T4 | producer: count = r1 | 6 | 4 | **6** |
| T5 | consumer: count = r2 | 6 | 4 | **4** |

The correct answer is 5, but we got 4. Enumerating **all** interleavings (verified by a script) gives exactly three possible final values: **{4, 5, 6}**. Similarly, with `x = 0`, if P1 does `x = x + 1` and P2 does `x = x + 2`, the possible final values are **{1, 2, 3}**.

A harder classic: two threads each run `x++` (load, add, store) **n** times starting from 0. For $n \ge 2$ the final value can be anything from **2** to **2n** (script-verified for n = 2…5). It is **not** "n to 2n", because one thread can overwrite many of the other's updates.

> **Key idea:** a race needs (1) shared data, (2) at least one writer, (3) a non-atomic read-modify-write, and (4) preemption or true parallelism between the steps.
>
> **বাংলায়:** `count++` আসলে তিনটা আলাদা instruction; মাঝখানে context switch হলে একজনের update আরেকজন মুছে ফেলে। এটাই race condition।

## 2. The critical section and its structure

A **critical section** (CS) is a segment of code in which a process accesses (and usually updates) shared data. The **critical-section problem** is to design a protocol that processes can use to cooperate so that **no two processes are executing in their critical sections at the same time**.

```text
do {
    +-----------------+
    |  entry section  |   <- ask permission
    +-----------------+
    |critical section |   <- touch shared data
    +-----------------+
    |  exit section   |   <- announce leaving
    +-----------------+
    remainder section     <- everything else
} while (true);
```

> **বাংলায়:** প্রতিটা process-এর কোড চার ভাগে: entry section (অনুমতি চাওয়া), critical section, exit section (বের হওয়ার ঘোষণা) আর remainder section।

## 3. The three requirements (memorise the wording)

A solution to the critical-section problem must satisfy:

1. **Mutual exclusion.** If process $P_i$ is executing in its critical section, then no other process can be executing in its critical section.
2. **Progress.** If no process is in its critical section and some processes wish to enter, then only those processes that are **not executing in their remainder sections** can take part in deciding which will enter next, and this selection **cannot be postponed indefinitely**. (No deadlock, and a process that does not want the CS cannot block others.)
3. **Bounded waiting.** There exists a **bound** on the number of times other processes are allowed to enter their critical sections after a process has made a request to enter and before that request is granted. (No starvation.)

Assumptions: each process runs at a non-zero speed, but we make **no assumption about relative speeds** or the number of CPUs.

| Requirement | It forbids | Typical violation |
|---|---|---|
| Mutual exclusion | Two in the CS at once | "Check-then-set" flags |
| Progress | Deadlock, or blocking by an uninterested process | Strict alternation; "set flag then wait" |
| Bounded waiting | Starvation | Plain `test_and_set` spinlock; readers-preference RW lock (writers) |

Mutual exclusion is a **safety** property; progress and bounded waiting are **liveness** properties. Examiners often ask: *"Progress implies bounded waiting?"* No. Progress says *someone* enters; bounded waiting says *I* will eventually enter.

> **বাংলায়:** Mutual exclusion = একসাথে একজন; Progress = CS ফাঁকা থাকলে আর কেউ চাইলে সিদ্ধান্ত আটকে থাকবে না; Bounded waiting = আমার আগে অন্যরা সীমিত সংখ্যকবারই ঢুকতে পারবে, অর্থাৎ starvation নেই।

## 4. Failed software attempts (two processes)

Testing broken algorithms is the fastest way to understand the requirements. Each claim below was checked by exhaustively exploring every interleaving with a small model-checking script.

**Attempt 1: strict alternation (shared `turn`).**

```c
while (turn != i) ;      /* entry */
/* critical section */
turn = j;                /* exit  */
```

Mutual exclusion: **holds**. Progress: **violated.** If $P_1$ stays in its remainder section forever, then after $P_0$ exits once (setting `turn = 1`) it can never enter again, even though the CS is empty.

**Attempt 2: set my flag, then wait.**

```c
flag[i] = true;
while (flag[j]) ;
/* critical section */
flag[i] = false;
```

Mutual exclusion holds, but if both set their flags before either tests, both spin forever: **deadlock, so progress is violated** (the script finds a stuck state).

**Attempt 3: wait, then set my flag.** Both can see `flag[j] == false`, both set their flags and both enter: **mutual exclusion violated.**

> **বাংলায়:** শুধু turn দিলে progress ভাঙে, শুধু flag দিলে হয় deadlock নয়তো দুজনই ঢুকে যায়। Peterson এই দুটোকে মিলিয়ে সমাধান করেন।

## 5. Peterson's solution

Peterson (1981) combined the two ideas for **two processes** $P_0, P_1$, with shared variables `int turn; boolean flag[2];`.

```c
/* code for process Pi;  j = 1 - i */
do {
    flag[i] = true;                 /* I want to enter            */
    turn = j;                       /* but you may go first       */
    while (flag[j] && turn == j)    /* wait while you want it AND */
        ;                           /* it is your turn            */

    /* critical section */

    flag[i] = false;                /* I am out                   */

    /* remainder section */
} while (true);
```

### Proof sketch

**(a) Mutual exclusion.** Suppose both are in the CS. Then `flag[0] == flag[1] == true`. $P_i$ could pass its `while` only if `flag[j] == false` or `turn == i`. Since both flags are true, $P_0$ passed because `turn == 0` and $P_1$ passed because `turn == 1`. But `turn` holds a single value. More precisely, whichever process wrote `turn` **last** wrote the other's number and must therefore still be waiting (the other's flag is true and `turn` equals the other's number). Contradiction.

**(b) Progress.** $P_i$ can be stuck only in `while (flag[j] && turn == j)`. If $P_j$ is not interested, `flag[j] == false` and $P_i$ enters. If both are interested, `turn` is either 0 or 1, so exactly one of them gets through; there is no deadlock. A process in its remainder section has `flag = false`, so it never blocks anyone.

**(c) Bounded waiting (bound = 1).** If $P_i$ waits while $P_j$ is in the CS, then when $P_j$ exits it sets `flag[j] = false`, and if it tries to re-enter it first sets `turn = i`. Now $P_j$ waits and $P_i$ enters. So $P_i$ waits for **at most one** entry by $P_j$.

**Caveats examiners like.**

- Swapping the first two lines (`turn = j` *before* `flag[i] = true`) breaks mutual exclusion (the script finds a state with both in the CS).
- Peterson uses **busy waiting**.
- On modern CPUs and compilers, loads and stores may be **reordered**, so Peterson's algorithm is not guaranteed to work without a **memory barrier** (fence). It is taught because it shows the ideas cleanly.
- For $n$ processes, use the **filter (generalised Peterson)** or **Lamport's bakery algorithm** (take a number; smallest number enters; ties broken by process id).

> **বাংলায়:** Peterson-এ flag বলে "আমি ঢুকতে চাই", আর turn বলে "তুমি আগে যাও"। যে শেষে turn লেখে সে অপেক্ষা করে, তাই একসাথে দুজন ঢোকে না, আর অপেক্ষার সীমা মাত্র একবার।

## 6. Hardware support

**Disabling interrupts.** On a uniprocessor, disabling interrupts around the CS prevents preemption. It fails on multiprocessors and is dangerous in user mode, so only kernels use it for very short sections.

**Atomic instructions.** Modern CPUs provide instructions that read and write a word **atomically** (as one uninterruptible unit).

```c
boolean test_and_set(boolean *target) {   /* executed atomically */
    boolean rv = *target;
    *target = true;
    return rv;
}
/* lock initialised to false */
while (test_and_set(&lock)) ;   /* spin */
/* critical section */
lock = false;
```

```c
int compare_and_swap(int *value, int expected, int new_value) {  /* atomic */
    int temp = *value;
    if (*value == expected) *value = new_value;
    return temp;
}
while (compare_and_swap(&lock, 0, 1) != 0) ;
```

Both give **mutual exclusion and progress** but **not bounded waiting**: a fast process can keep winning. Silberschatz shows a bounded-waiting version using a `waiting[n]` array, where the exiting process scans $i+1, i+2, \dots$ cyclically and hands the CS directly to the next waiting process, so every process waits at most $n-1$ turns.

> **বাংলায়:** Hardware-এর atomic instruction (test_and_set, CAS) পড়া-লেখা একসাথে করে, মাঝখানে কেউ ঢুকতে পারে না। তবে শুধু এটা দিয়ে bounded waiting নিশ্চিত হয় না।

## 7. Mutex locks

A **mutex lock** is the simplest software tool for the CS: a boolean `available` with two atomic operations.

```c
acquire() {
    while (!available) ;   /* busy wait */
    available = false;
}
release() {
    available = true;
}
```

If `acquire()` busy-waits, the lock is a **spinlock**. Spinning wastes CPU cycles, but it avoids a context switch, so spinlocks are good on **multiprocessors** when the lock is held for a **short time** (shorter than two context switches). On a single CPU, spinning is pointless because the holder cannot run while you spin. Blocking mutexes (e.g. `pthread_mutex_lock`) put the caller to sleep instead.

**C demonstration (POSIX threads).**

```c
#include <stdio.h>
#include <pthread.h>
#define N 1000000
long count = 0;
pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;

void *work(void *arg) {
    for (int k = 0; k < N; k++) {
        pthread_mutex_lock(&m);    /* remove these two lines to see the race */
        count++;
        pthread_mutex_unlock(&m);
    }
    return NULL;
}
int main(void) {
    pthread_t a, b;
    pthread_create(&a, NULL, work, NULL);
    pthread_create(&b, NULL, work, NULL);
    pthread_join(a, NULL);
    pthread_join(b, NULL);
    printf("count = %ld\n", count);
    return 0;
}
```

With the mutex the output is always `count = 2000000`. Without it the output varies from run to run and is usually below 2,000,000; in theory it can be as low as 2.

> **বাংলায়:** Mutex হলো একটা তালা: ঢোকার আগে acquire, বের হয়ে release। যে তালা পাওয়ার জন্য ঘুরতে থাকে (busy wait) তাকে spinlock বলে; multicore-এ ছোট CS-এর জন্য এটা ভালো।

## 8. Semaphores

A **semaphore** S (Dijkstra, 1965) is an integer variable that, apart from initialisation, is accessed only through two **atomic** operations: `wait()` (originally **P**, *proberen*, "test") and `signal()` (originally **V**, *verhogen*, "increment").

**Busy-waiting definition (classic textbook form):**

```c
wait(S)   { while (S <= 0) ; S--; }
signal(S) { S++; }
```

**Blocking implementation (no busy waiting):**

```c
typedef struct { int value; struct process *list; } semaphore;

wait(semaphore *S) {
    S->value--;
    if (S->value < 0) { add this process to S->list; sleep(); }
}
signal(semaphore *S) {
    S->value++;
    if (S->value <= 0) { remove a process P from S->list; wakeup(P); }
}
```

In this version the value **can become negative**, and **|value| = number of processes waiting** on S.

| | Counting semaphore | Binary semaphore |
|---|---|---|
| Range | Any integer ≥ 0 (busy-wait form) | 0 or 1 |
| Use | Pool of N identical resources; counting items | Mutual exclusion (like a mutex) |
| Initial value | N (number of resources) | 1 for a lock, 0 for ordering |

A mutex has an **owner** (only the locker may unlock); a binary semaphore has no owner, so one process can `signal` what another `wait`ed. That makes semaphores usable for **ordering**:

```c
/* run S1 (in P1) before S2 (in P2); synch = 0 */
P1:  S1;  signal(synch);
P2:  wait(synch);  S2;
```

### 8.1 Semaphore arithmetic (very common MCQ)

The final value is just **initial − (number of waits) + (number of signals)**, provided every operation completes.

| Initial | waits (P) | signals (V) | Final value |
|---|---|---|---|
| 10 | 6 | 4 | **8** |
| 7 | 20 | 15 | **2** |
| 17 | 23 | 18 | **12** |

A counting semaphore initialised to *k* lets **at most k** processes be inside the protected section at once.

### 8.2 Trace with a waiting queue (blocking semaphore, S = 1)

| Operation | S after | Queue | Effect |
|---|---|---|---|
| P1 wait | 0 | – | P1 enters |
| P2 wait | −1 | P2 | P2 blocks |
| P3 wait | −2 | P2, P3 | P3 blocks |
| P1 signal | −1 | P3 | wakes P2 |
| P2 signal | 0 | – | wakes P3 |
| P3 signal | 1 | – | nobody waiting |

### 8.3 Deadlock, starvation and priority inversion with semaphores

```c
/* S = 1, Q = 1 */
P0: wait(S); wait(Q); ... signal(S); signal(Q);
P1: wait(Q); wait(S); ... signal(Q); signal(S);
```

If P0 gets S and P1 gets Q, each waits forever for the other: **deadlock** (the script finds it; the other runs print normally). If the waiting list is LIFO, a process can **starve**. **Priority inversion**: a high-priority process waits for a lock held by a low-priority one, which is preempted by a medium-priority one (Mars Pathfinder, 1997); the fix is **priority inheritance**.

> **বাংলায়:** Semaphore একটা integer, যাকে শুধু wait (কমাও) আর signal (বাড়াও) দিয়ে ছোঁয়া যায়। Blocking version-এ মান negative হলে তার absolute value = কতজন queue-তে অপেক্ষা করছে। ভুল ক্রমে wait দিলে deadlock হতে পারে।

## 9. Bounded buffer (producer-consumer)

A producer puts items into a buffer of **N** slots; a consumer removes them. Three semaphores:

| Semaphore | Initial | Meaning |
|---|---|---|
| `mutex` | 1 | mutual exclusion on the buffer |
| `empty` | N | number of empty slots |
| `full` | 0 | number of full slots |

```c
/* producer */                     /* consumer */
do {                               do {
    /* produce next_item */            wait(full);
    wait(empty);                       wait(mutex);
    wait(mutex);                       /* remove item from buffer */
    /* add item to buffer */           signal(mutex);
    signal(mutex);                     signal(empty);
    signal(full);                      /* consume item */
} while (true);                    } while (true);
```

Invariant: `empty + full = N` whenever nobody is in the middle of an operation.

**Trace (N = 5):** produce, produce, produce → empty 2, full 3; consume → empty 3, full 2; produce ×3 → empty 0, full 5; the next produce **blocks** on `wait(empty)` (script-verified).

**The famous trap.** If the producer does `wait(mutex)` **before** `wait(empty)` and the buffer is full, it holds `mutex` and sleeps on `empty`; the consumer then blocks on `wait(mutex)` and can never free a slot: **deadlock**. Order of the `signal`s does not matter for correctness; order of the `wait`s does.

**POSIX version (output question).**

```c
#include <stdio.h>
#include <pthread.h>
#include <semaphore.h>
#define N 5
int buf[N], in = 0, out = 0;
sem_t empty, full;
pthread_mutex_t mutex = PTHREAD_MUTEX_INITIALIZER;

void *producer(void *a) {
    for (int i = 1; i <= 10; i++) {
        sem_wait(&empty);
        pthread_mutex_lock(&mutex);
        buf[in] = i; in = (in + 1) % N;
        pthread_mutex_unlock(&mutex);
        sem_post(&full);
    }
    return NULL;
}
void *consumer(void *a) {
    int sum = 0;
    for (int i = 0; i < 10; i++) {
        sem_wait(&full);
        pthread_mutex_lock(&mutex);
        sum += buf[out]; out = (out + 1) % N;
        pthread_mutex_unlock(&mutex);
        sem_post(&empty);
    }
    printf("sum = %d\n", sum);
    return NULL;
}
int main(void) {
    pthread_t p, c;
    sem_init(&empty, 0, N);
    sem_init(&full, 0, 0);
    pthread_create(&p, NULL, producer, NULL);
    pthread_create(&c, NULL, consumer, NULL);
    pthread_join(p, NULL);
    pthread_join(c, NULL);
    return 0;
}
```

Output is **always** `sum = 55` (1 + 2 + … + 10). The interleaving changes, but every item is consumed exactly once.

> **বাংলায়:** empty গোনে খালি ঘর, full গোনে ভরা ঘর, mutex বাফারকে পাহারা দেয়। Producer যদি আগে mutex নিয়ে পরে empty-তে আটকে যায়, তাহলে consumer আর ঢুকতে পারে না: deadlock।

## 10. Readers-writers problem

Many **readers** may read shared data together, but a **writer** needs exclusive access. *First readers-writers problem* (readers preference):

```c
semaphore rw_mutex = 1;   /* writers (and the first/last reader) */
semaphore mutex = 1;      /* protects read_count */
int read_count = 0;

/* writer */                      /* reader */
wait(rw_mutex);                   wait(mutex);
  /* writing */                   read_count++;
signal(rw_mutex);                 if (read_count == 1) wait(rw_mutex);
                                  signal(mutex);
                                    /* reading */
                                  wait(mutex);
                                  read_count--;
                                  if (read_count == 0) signal(rw_mutex);
                                  signal(mutex);
```

The first reader locks writers out and the last reader lets them in. Writers can **starve** if readers keep arriving. The *second* readers-writers problem gives writers priority (then readers may starve). Linux and Pthreads provide `pthread_rwlock_t` for this pattern.

> **বাংলায়:** একসাথে অনেক reader পড়তে পারে, কিন্তু writer একা লিখবে। প্রথম reader দরজা বন্ধ করে, শেষ reader খোলে; তাই reader বেশি এলে writer starve করতে পারে।

## 11. Dining philosophers

Five philosophers sit around a table with five chopsticks; each needs **both** neighbouring chopsticks to eat.

```text
            P0
       c0        c1
   P4                P1
     c4            c2
       P3   c3   P2
```

Naïve semaphore solution (`chopstick[5]` all = 1):

```c
do {
    wait(chopstick[i]);
    wait(chopstick[(i + 1) % 5]);
    /* eat */
    signal(chopstick[i]);
    signal(chopstick[(i + 1) % 5]);
    /* think */
} while (true);
```

If all five pick up their left chopstick at once, everyone waits for the right one: **deadlock** (circular wait). Remedies:

1. Allow at most **four** philosophers at the table (a counting semaphore initialised to 4).
2. Pick up both chopsticks **only if both are free** (inside a critical section, or with a monitor using states THINKING/HUNGRY/EATING).
3. **Asymmetric** order: odd philosophers pick left first, even pick right first (breaks circular wait).

Deadlock-free does not mean starvation-free; the monitor solution can still starve a philosopher.

**Monitors (brief).** A monitor is a high-level construct where only one process can be active inside at a time; condition variables provide `x.wait()` and `x.signal()`. Unlike a semaphore's `signal`, a condition's `signal` has **no effect** if nobody is waiting.

> **বাংলায়:** পাঁচজনই যদি একসাথে বাম চপস্টিক তোলে, সবাই ডানেরটার জন্য অপেক্ষা করবে: deadlock। সমাধান: সর্বোচ্চ চারজন বসবে, বা দুটো একসাথে খালি থাকলেই তুলবে, বা জোড়-বিজোড় উল্টো ক্রমে তুলবে।

## 12. Exam variants you must be able to solve

### 12.1 "Which output is possible?"

Three processes share counting semaphore **S = 2**; process *k* runs `wait(S); print(k); print(k); signal(S);`.

- Possible: `112233`, `121233` (at most two processes inside at once).
- **Impossible:** `123123` and `123312`: printing 1, 2, 3 before anyone finishes needs **three** processes inside together.
- The script counts **54** possible outputs. With **S = 1** only the **6** "blocks of two" outputs remain (`112233`, `113322`, `221133`, `223311`, `331122`, `332211`).

### 12.2 Ordering with semaphores

`a = 0, b = 0`. P1: `wait(a); print("1"); signal(b);` P2: `wait(b); print("2");` P3: `print("3"); signal(a);` → the only output is **312**.

With `S = 0, T = 0`, P: `print A; signal(S); wait(T); print B;` and Q: `wait(S); print C; signal(T); print D;` the possible outputs are **ACBD** and **ACDB**.

### 12.3 Typical questions

| Asked | What to do |
|---|---|
| "Does this algorithm satisfy the CS requirements?" | Test ME, progress, bounded waiting separately; give a bad interleaving for any failure |
| "Final value of the semaphore?" | initial − #wait + #signal |
| "Which outputs are possible?" | Count how many processes can be inside at once; respect the ordering semaphores |
| "Find possible final values of x" | Split each statement into load/compute/store; try lost-update interleavings |
| "Can the code deadlock?" | Look for two locks taken in opposite orders, or `wait(mutex)` before `wait(empty)` |

## 13. Common mistakes

- Saying "progress means no starvation". That is **bounded waiting**.
- Writing Peterson with `turn = i` instead of `turn = j`, or swapping the first two lines.
- Thinking a binary semaphore and a mutex are identical: a mutex has an owner.
- Forgetting that `wait()` and `signal()` must themselves be **atomic**.
- Swapping `wait(empty)` and `wait(mutex)` in producer-consumer.
- Claiming spinlocks are always bad: they are the right choice for short sections on multiprocessors.
- Answering "x = 3 only" for `x+=1 || x+=2`: lost updates give 1 or 2 as well.

## 14. Viva quick answers

- **What is a race condition?** Outcome depends on the order of concurrent accesses to shared data.
- **Three requirements?** Mutual exclusion, progress, bounded waiting.
- **Which one prevents starvation?** Bounded waiting.
- **Is Peterson's solution for how many processes?** Two; bakery algorithm for n.
- **Why may Peterson fail on modern hardware?** Instruction/memory reordering; needs memory barriers.
- **P and V stand for?** Dutch *proberen* (test) and *verhogen* (increment): wait and signal.
- **Negative semaphore value means?** Its magnitude is the number of blocked processes.
- **Mutex vs binary semaphore?** Mutex has ownership and is for locking; a semaphore can also signal/order.
- **Spinlock good when?** Multiprocessor, very short critical sections.
- **Producer-consumer semaphores and initial values?** mutex = 1, empty = N, full = 0.
- **Why does the naïve dining philosophers deadlock?** All take the left chopstick: circular wait.
- **What is priority inversion and its fix?** High waits for low, which is preempted by medium; priority inheritance.

## Summary

- A **critical section** accesses shared data; without control we get **race conditions** (`count++` is load-add-store).
- Correct solutions need **mutual exclusion, progress and bounded waiting**.
- **Peterson:** `flag[i] = true; turn = j; while (flag[j] && turn == j);` gives all three for two processes (bound = 1).
- Hardware: `test_and_set`, `compare_and_swap` → spinlocks; no bounded waiting by themselves.
- **Semaphores:** `wait`/`signal`; final value = initial − waits + signals; negative value = number waiting.
- **Bounded buffer:** mutex 1, empty N, full 0; never take `mutex` before `empty`/`full`.
- **Readers-writers:** first reader locks out writers, last reader lets them in; writers may starve.
- **Dining philosophers:** naïve version deadlocks; allow 4, take both at once, or use asymmetric order.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapters "Synchronization Tools" and "Synchronization Examples"; Tanenbaum & Bos, *Modern Operating Systems*, "Interprocess Communication"; Stallings, *Operating Systems*, "Concurrency: Mutual Exclusion and Synchronization".
