# Process Synchronisation

**When timing changes the answer**

Operating Systems · Process Synchronisation

Note: Open with a question: "Two ATMs withdraw 1,000 from the same 10,000 balance at the same moment. Can the final balance be 9,000?" Let students argue, then promise the answer is yes. Duration: about 40 minutes plus a 10-minute exercise.

---

## Today's plan

1. Independent vs cooperating processes
2. The shared counter and why `counter++` breaks
3. Race condition: traces and all possible outcomes
4. Atomicity and the critical section
5. Naive locks that fail
6. Hardware help: test-and-set, compare-and-swap

Note: Tell students that "list all possible values of x" questions are now common in M.Sc. admission and lecturer written tests.

---

## Independent vs cooperating

| | Independent | Cooperating |
|---|---|---|
| Shares data | No | Yes |
| Result | Deterministic | Depends on timing |
| Needs sync | No | **Yes** |

Why cooperate: **information sharing, speed-up, modularity, convenience**

Note: Ask the class for one real example of each reason. Mention shared memory vs message passing; today is about shared memory.

---

## Bernstein's conditions

S1 ‖ S2 safely if

- R(S1) ∩ W(S2) = ∅
- W(S1) ∩ R(S2) = ∅
- W(S1) ∩ W(S2) = ∅

`a = x + y` ‖ `b = x * 2` ✓ · `x = x + 1` ‖ `y = x` ✗

Note: Quick check: reading the same variable together is fine; any write that overlaps a read or write is a conflict.

---

## The shared counter

```c
/* producer */            /* consumer */
buffer[in] = item;        item = buffer[out];
in = (in+1) % SIZE;       out = (out+1) % SIZE;
counter++;                counter--;
```

Each side is correct alone. Together?

Note: Silberschatz's bounded-buffer with a counter. Let students guess what can go wrong before the next slide.

---

## counter++ is three instructions

```text
r1 = counter      LOAD
r1 = r1 + 1       ADD
counter = r1      STORE
```

A context switch can occur **between** any two

Note: Emphasise that each process has its own saved register copy in its PCB, so the switch is invisible to the code.

---

## The classic trace (counter = 5)

| Step | Who | Action | counter |
|---|---|---|---|
| T0 | P | r1 = 5 | 5 |
| T1 | P | r1 = 6 | 5 |
| T2 | C | r2 = 5 | 5 |
| T3 | C | r2 = 4 | 5 |
| T4 | P | store 6 | 6 |
| T5 | C | store 4 | **4** |

Correct answer: 5 · swap T4/T5 → **6**

Note: Act it out with two students, each with a sticky note as their register. The lost update becomes obvious.

---

## All 20 interleavings

| Final counter | Interleavings |
|---|---|
| 4 | 9 |
| **5** | 2 |
| 6 | 9 |

Only the two **serial** orders are correct

Note: C(6,3) = 20 interleavings, enumerated by program. Ask: "If 18 of 20 are wrong, why do real programs usually work?" Because switches at exactly those points are rare, which is what makes the bug hard to find.

---

## Race condition

> Several processes access shared data concurrently and the **result depends on the order** of access.

- Lost update · check-then-act · duplicate PIDs in `fork()`
- Non-deterministic, hard to reproduce
- Cure: make the update **atomic**

Note: Give the ticket-booking example: two users see one seat left and both book it.

---

## Possible-values questions

| Program | Values |
|---|---|
| x=0; `x++` ‖ `x++` | 1, 2 |
| x=0; `x=x+1` ‖ `x=x+2` | 1, 2, 3 |
| x=1; `x=x+1` ‖ `x=x*2` | 2, 3, 4 |
| x=0; 2 threads × n `x++` | 2 … 2n |

Note: Method: split each statement into LOAD/op/STORE and try "both read the old value". The 2-to-2n result surprises everyone; sketch the schedule that gives 2.

---

## The critical section

```text
entry section
    critical section
exit section
    remainder section
```

1. **Mutual exclusion**
2. **Progress**
3. **Bounded waiting**

Note: Keep this brief: the next class covers Peterson's algorithm and the full critical-section problem. Today: the definitions only.

---

## A lock variable that fails

```c
while (lock == 1) ;   /* test */
lock = 1;             /* set  */
/* critical section */
lock = 0;
```

P0 reads 0 → P1 reads 0 → both set → **both enter**

12 of 20 interleavings break mutual exclusion

Note: The lock has its own race condition: the gap between test and set. Ask how to close the gap; lead to hardware help.

---

## Disabling interrupts?

- Uniprocessor: no interrupt → no switch → atomic
- **Multiprocessor:** other CPUs still run
- Unsafe to give users this power
- Used only for tiny kernel sections

Note: Ask: "Why does turning off interrupts on CPU 0 not stop CPU 1?" Simple but often missed in viva.

---

## test_and_set

```c
bool test_and_set(bool *t) {   /* atomic */
    bool rv = *t; *t = true; return rv;
}
while (test_and_set(&lock)) ;  /* spin */
/* critical section */
lock = false;
```

Test and set in **one** indivisible step

Note: Trace it: the first caller gets false and enters; everyone after gets true and spins. Mutual exclusion and progress hold, bounded waiting does not.

---

## compare_and_swap

```c
int cas(int *v, int expected, int new) {  /* atomic */
    int old = *v;
    if (*v == expected) *v = new;
    return old;
}
while (cas(&lock, 0, 1) != 0) ;
```

x86 `lock cmpxchg` · basis of `atomic_fetch_add`, `AtomicInteger`

Note: Show the lock-free increment loop: read, CAS, retry if someone changed the value. No update is lost.

---

## Spinlock vs blocking lock

| | Spinlock | Blocking lock |
|---|---|---|
| Waiting | Busy loop | Sleep |
| Context switch | None | Two |
| Best for | Short holds, multicore | Long holds |
| Bounded waiting | Not by default | Depends on queue |

Note: Rule of thumb: spin if the lock will be released sooner than two context switches would take.

---

## Exam patterns

- Independent vs cooperating (+ 4 reasons)
- Why `counter++` is unsafe: give a trace
- List **all** possible values of x
- Does this lock ensure mutual exclusion?
- Explain TAS / CAS and their limits

Note: Remind students: for "possible values" questions the examiner wants the full set, not only the correct one.

---

## Summary

- Cooperating processes share data → races
- `counter++` = LOAD, ADD, STORE
- ++ and −− from 5 → 4, 5, 6 (2 of 20 correct)
- CS needs ME, progress, bounded waiting
- TAS / CAS make read-modify-write atomic

**Exercise:** x = 1; T1: `x = x + 1` ‖ T2: `x = x * 2`. All possible final values?

Note: Answer: 2, 3, 4. 4 = add then double, 3 = double then add, 2 = both read 1 and T1's store of 2 or T2's store of 2 is the last write. If each statement were atomic, only 3 and 4 would be possible.
