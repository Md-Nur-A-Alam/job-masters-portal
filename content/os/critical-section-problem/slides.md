# Critical Section Problem

**One at a time:** mutual exclusion, progress, bounded waiting

Operating Systems · Process Synchronization

Note: Open with a story: two clerks update the same bank balance from two counters at the same moment, and one deposit disappears. Ask: "How can a deposit vanish if both clerks did their job correctly?" Duration: about 40 minutes plus a 5-minute exercise.

---

## Today's plan

1. Race condition: `count++` is three instructions
2. Critical section and the three requirements
3. Failed attempts → Peterson's solution
4. Hardware, mutex locks, spinlocks
5. Semaphores and traces
6. Producer-consumer, readers-writers, dining philosophers

Note: Promise the class that by the end they can judge any "solution" an examiner writes on the board.

---

## Race condition

```text
count++  →  r1 = count; r1 = r1 + 1; count = r1
count--  →  r2 = count; r2 = r2 - 1; count = r2
```

| count = 5, run ++ and -- together | Possible results |
|---|---|
| all interleavings | **4, 5, 6** |

Note: Act it out with two students holding cards for r1 and r2. Show the interleaving that gives 4. Ask: "What is the minimum ingredients for a race?" Shared data, a writer, non-atomic update, preemption.

---

## Structure of a process

```text
do {
    entry section       ← ask permission
      critical section  ← shared data
    exit section        ← announce leaving
    remainder section
} while (true);
```

Note: Emphasise that our whole job is to design the entry and exit sections. The CS and remainder are given.

---

## The three requirements

| Requirement | In plain words |
|---|---|
| **Mutual exclusion** | At most one process in its CS |
| **Progress** | CS free + someone wants it → decision is not postponed forever; remainder processes don't vote |
| **Bounded waiting** | A bound on how many others enter before me → no starvation |

No assumption about relative speeds.

Note: Ask the trap question: "Does progress guarantee that I will get in?" No, only that someone gets in. That is the bounded-waiting gap.

---

## Broken attempts

| Attempt | ME | Progress |
|---|---|---|
| Strict alternation `while(turn != i);` | ✓ | ✗ (uninterested peer blocks you) |
| `flag[i]=true; while(flag[j]);` | ✓ | ✗ (both spin: deadlock) |
| `while(flag[j]); flag[i]=true;` | ✗ | ✓ |

Note: These were verified by exploring all interleavings with a small script. Ask students to find the bad interleaving for row 3 themselves: both test, both see false, both enter.

---

## Peterson's solution (2 processes)

```c
flag[i] = true;
turn = j;
while (flag[j] && turn == j) ;
    /* critical section */
flag[i] = false;
```

- flag = "I want in", turn = "you go first"
- Whoever writes `turn` **last** waits

Note: Write it slowly. Ask: "Why turn = j and not turn = i?" Being polite is what gives bounded waiting.

---

## Peterson: proof sketch

- **ME:** both inside ⇒ both flags true ⇒ each needs `turn` = its own id; `turn` has one value ✗
- **Progress:** stuck only if `flag[j] && turn == j`; uninterested j has flag false
- **Bounded waiting:** j re-entering sets `turn = i` ⇒ i waits ≤ **1** entry
- Swap first two lines ⇒ ME breaks
- Real CPUs reorder memory ops ⇒ need **memory barriers**

Note: Mention the bakery algorithm for n processes. Keep the proof to the "last writer of turn waits" argument.

---

## Hardware & mutex locks

```c
while (test_and_set(&lock)) ;   /* spin */
    /* critical section */
lock = false;
```

- `test_and_set`, `compare_and_swap`: atomic read-modify-write
- ME ✓, progress ✓, bounded waiting ✗ (needs `waiting[]` array)
- **Spinlock** = busy-waiting mutex: good for short CS on multicore

Note: Ask: "Why is a spinlock pointless on a single CPU?" The lock holder cannot run while you spin.

---

## Semaphores

```c
wait(S)   { S--; if (S < 0)  block(); }
signal(S) { S++; if (S <= 0) wakeup(one); }
```

- **Counting** (pool of N) vs **binary** (0/1)
- Negative value ⇒ |S| processes waiting
- Final value = initial − #wait + #signal
- S = 10, 6 waits, 4 signals → **8**

Note: P and V come from Dutch: proberen, verhogen. Ask a quick MCQ: S = 7, 20 waits, 15 signals → 2.

---

## Worked trace (S = 1)

| Op | S | Queue |
|---|---|---|
| P1 wait | 0 | – (P1 in) |
| P2 wait | −1 | P2 |
| P3 wait | −2 | P2, P3 |
| P1 signal | −1 | P3 (P2 in) |
| P2 signal | 0 | – (P3 in) |
| P3 signal | 1 | – |

Note: Let students fill the S column before revealing. Point out that −2 means two processes are waiting.

---

## Producer-consumer (bounded buffer)

| Semaphore | Init |
|---|---|
| mutex | 1 |
| empty | N |
| full | 0 |

Producer: `wait(empty); wait(mutex); add; signal(mutex); signal(full);`
Consumer: `wait(full); wait(mutex); remove; signal(mutex); signal(empty);`

Note: Trace N = 5: three produces (empty 2, full 3), one consume (3, 2), three produces (0, 5), next produce blocks. Then ask what happens if the producer takes mutex before empty when the buffer is full: deadlock.

---

## Readers-writers & dining philosophers

- **Readers-writers:** first reader `wait(rw_mutex)`, last reader `signal(rw_mutex)` → writers may **starve**
- **Dining philosophers:** everyone grabs left chopstick → **deadlock**
- Fixes: at most 4 at the table · take both or none · odd/even order

Note: Draw the round table with five chopsticks. Ask which Coffman condition the asymmetric order breaks: circular wait.

---

## Output question pattern

S = 2; process k: `wait(S); print k; print k; signal(S);`

| Output | Possible? |
|---|---|
| 112233 | ✓ |
| 121233 | ✓ |
| 123123 | ✗ (3 inside at once) |

54 outputs possible with S = 2; only 6 with S = 1

Note: Rule: count how many prints can appear before the first process finishes. With S = 2 at most two different digits can be "open".

---

## Exam patterns

- State and explain the 3 requirements (5 marks)
- Prove Peterson satisfies them (10 marks)
- Test a given algorithm: find the bad interleaving
- Semaphore final value / trace / possible outputs
- Write bounded buffer, readers-writers code
- Why does the naïve dining philosophers deadlock?

Note: Remind students: in written answers always give a concrete interleaving when claiming a violation.

---

## Summary

- Race = order-dependent result on shared data
- Need **ME + progress + bounded waiting**
- Peterson: `flag[i]=true; turn=j; while(flag[j] && turn==j);`
- Spinlocks, mutexes, semaphores (wait/signal)
- Bounded buffer: mutex 1, empty N, full 0

**Exercise:** `x = 0`; P1 runs `x = x + 1`, P2 runs `x = x + 2` concurrently. List all possible final values of x.

Note: Exercise answer: {1, 2, 3}. 3 when they do not overlap; 1 when P2's store is overwritten by P1 (both loaded 0, P2 stores 2 first, P1 stores 1 last); 2 when P1's store is overwritten by P2. Verified by enumerating all 20 interleavings of the six instructions.
