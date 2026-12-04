# Deadlock Conditions & Prevention

> **In one line:** A deadlock is a set of processes in which each one waits for an event (usually the release of a resource) that only another process in the same set can cause; it can occur only if **mutual exclusion, hold and wait, no preemption and circular wait** all hold at once, so the OS can *prevent* it by breaking one condition, *avoid* it, *detect and recover* from it, or *ignore* it.
>
> **বাংলায়:** কয়েকটা process যখন একে অপরের হাতে থাকা resource-এর জন্য চিরকাল অপেক্ষা করে আর কেউই এগোতে পারে না, সেটাই deadlock। চারটা শর্ত একসাথে সত্য হলেই কেবল deadlock হয়, তাই যেকোনো একটা শর্ত ভেঙে দিলেই deadlock আর সম্ভব না।

**Learning objectives.** After this lecture you can:

1. Define deadlock precisely and distinguish it from starvation and livelock.
2. State and explain the four **Coffman conditions**, and say why they are necessary but (in general) not sufficient.
3. Show how to **prevent** deadlock by breaking each condition, with the cost of each method, and prove that resource ordering prevents circular wait.
4. Compare the four strategies: prevention, avoidance, detection and recovery, and ignoring.
5. Run the **detection algorithm** for multiple-instance resources and identify the deadlocked processes.
6. Choose a recovery method (termination or preemption) and a victim, and solve "minimum resources" numericals.

**Where it sits.** Deadlock follows *process synchronisation* (mutex locks and semaphores are themselves resources that can deadlock). The graph view is covered in *Resource allocation graph & wait-for graph*, and the avoidance algorithm in *Banker's algorithm*. This lecture is the umbrella that ties those together.

## 1. The system model and the definition

A system has a finite number of **resource types** $R_1, \dots, R_m$ (CPU cycles, memory pages, files, mutex locks, printers), each with $W_i$ identical **instances**. A process uses a resource in three steps:

```text
request  →  use  →  release
(may wait)          (system call / unlock / signal)
```

**Definition (Silberschatz):** a set of processes is in a **deadlocked state** when every process in the set is waiting for an event that can be caused only by another process in the set. The event is usually the release of a resource, but it can also be a message or a signal.

Two everyday pictures:

```text
Traffic gridlock:          Two threads, two locks:
   ┌──► car A ──┐             T1 holds L1, wants L2
   │            ▼             T2 holds L2, wants L1
 car D        car B           → both wait forever
   ▲            │
   └── car C ◄──┘
```

**Deadlock vs starvation vs livelock.**

| | Deadlock | Starvation | Livelock |
|---|---|---|---|
| Are the processes running? | No, all blocked | Others run; the victim never gets its turn | Yes, busy changing state |
| Progress of the set | None | Others progress | None |
| Typical cause | Circular waiting on resources | Unfair scheduling / priorities | Both sides keep "politely" backing off and retrying together |
| Cure | Prevention / avoidance / detection | Aging, fair queues | Random back-off, ordering |

Livelock example: two people meet in a corridor, both step left, then both step right, forever. In code: two threads use `pthread_mutex_trylock()`, each grabs one lock, fails on the other, releases and retries at exactly the same rhythm.

> **বাংলায়:** Deadlock-এ সবাই আটকে বসে থাকে; starvation-এ বাকিরা কাজ করে কিন্তু একজন কখনো সুযোগ পায় না; livelock-এ সবাই ব্যস্তভাবে অবস্থা বদলায় অথচ কাজ এগোয় না।

## 2. The four necessary conditions (Coffman et al., 1971)

Deadlock can arise **only if all four** hold simultaneously:

| # | Condition | Meaning |
|---|---|---|
| 1 | **Mutual exclusion** | At least one resource is non-sharable: only one process can use it at a time. |
| 2 | **Hold and wait** | A process holds at least one resource while waiting to acquire more that are held by others. |
| 3 | **No preemption** | A resource can be released only voluntarily by the process holding it, after it finishes with it. |
| 4 | **Circular wait** | There is a chain $P_0 \to P_1 \to \dots \to P_n \to P_0$ where each $P_i$ waits for a resource held by $P_{i+1}$ and $P_n$ waits for one held by $P_0$. |

**In depth:**

1. **Mutual exclusion.** A read-only file can be shared, so it never causes deadlock. A printer, a mutex or a write lock cannot be shared. Without at least one non-sharable resource nobody ever waits for a *holder*.
2. **Hold and wait.** The process is *greedy in steps*: it keeps what it has while asking for more. If a process asks for everything at once, or holds nothing when it asks, this condition fails.
3. **No preemption.** The OS cannot snatch the resource. Note that the CPU and memory **are** preemptible (context switch, swapping), which is why CPU scheduling itself does not deadlock; printers and mutexes in the middle of an update are not.
4. **Circular wait.** The closing of the loop. It actually **implies** hold and wait (every process in the cycle holds one and waits for another), so the four conditions are not fully independent, but they are listed separately because each suggests its own prevention method.

**Necessary, not sufficient.** All four are necessary. Are they sufficient? With **one instance per resource type**, a circular wait means deadlock, so yes. With **multiple instances**, a cycle may exist without deadlock, because a process outside the cycle can release an instance and break the chain (see the RAG topic for the counterexample). So the precise statement is: *the four conditions are necessary; with single-instance resources they are also sufficient.*

> **Key idea:** Break **any one** of the four conditions and deadlock becomes impossible. That is the whole idea of *prevention*.
>
> **বাংলায়:** চারটা শর্ত deadlock-এর জন্য আবশ্যক। প্রতিটা resource-এর একটা করে instance থাকলে চক্র (circular wait) মানেই deadlock, কিন্তু একাধিক instance থাকলে চক্র থাকলেও deadlock না-ও হতে পারে।

## 3. Four ways to handle deadlock

```text
                         Deadlock handling
     ┌──────────────┬──────────────┬───────────────────┬──────────────┐
 Prevention      Avoidance     Detection +         Ignore
 (design time:   (run time:    Recovery            ("ostrich":
  make one        grant only    (let it happen,     reboot when
  condition       safe          find it, fix it)    it happens)
  impossible)     requests)
```

Most general-purpose OSs (Linux, Windows) **ignore** deadlock in the kernel for user resources and leave it to programmers, because deadlocks are rare and the other methods are costly. Databases, by contrast, routinely **detect** deadlocks among transactions and abort a victim.

## 4. Prevention: breaking each condition

### 4.1 Breaking mutual exclusion

Make resources sharable where possible: read-only files, **spooling** a printer (processes write to a spool directory on disk; only the printer daemon touches the real printer), lock-free data structures.
**Limit:** some resources are intrinsically non-sharable (a mutex exists *to* be exclusive). So in general **this condition cannot be denied**.

### 4.2 Breaking hold and wait

Guarantee that a process never holds one resource while asking for another. Two protocols:

- **Protocol A (all at once):** a process requests and is allocated *all* its resources before it starts.
- **Protocol B (release before request):** a process may request resources only when it holds none; to get more it must first release everything.

Silberschatz-style example: a process copies data from a DVD drive to a disk file, sorts the file, then prints it.

| | Protocol A | Protocol B |
|---|---|---|
| Steps | Gets DVD, disk file and printer at the start; holds the printer for the whole run | Gets DVD + disk file, copies, releases both; then gets disk file + printer, prints, releases |
| Cost | Printer idle but held for a long time | Data might change between phases; more requests |

**Disadvantages:** low resource **utilisation** (resources held long before use) and possible **starvation** (a process needing several popular resources may wait forever for all of them to be free at once).

### 4.3 Breaking no preemption

Allow resources to be taken away:

- **Protocol 1:** if a process holding resources requests one that cannot be granted immediately, it **releases all** its current resources (they are implicitly preempted); it restarts only when it can regain the old ones plus the new one.
- **Protocol 2:** if the requested resource is held by a process that is itself **waiting**, preempt it from that waiting process and give it to the requester.

**Works for** resources whose state can be saved and restored: CPU registers, memory pages. **Fails for** printers (half a page printed) and mutex locks (the data is half-updated).

### 4.4 Breaking circular wait (the practical one)

Impose a **total ordering** on resource types, $F: R \to \mathbb{N}$, and require each process to request resources in **strictly increasing order** of $F$. If a process needs several instances of one type, it requests them together. Equivalently: a process requesting $R_j$ must first release every $R_i$ with $F(R_i) \ge F(R_j)$.

Example ordering: $F(\text{tape}) = 1$, $F(\text{disk}) = 5$, $F(\text{printer}) = 12$. A process needing the printer and the tape must ask for the tape first.

**Proof that no cycle is possible.** Suppose a circular wait $P_0 \to P_1 \to \dots \to P_n \to P_0$ exists, where $P_i$ holds $R_i$ and waits for $R_{i+1}$ (held by $P_{i+1}$), and $P_n$ holds $R_n$ and waits for $R_0$. Since $P_i$ holds $R_i$ while requesting $R_{i+1}$, the ordering rule gives $F(R_i) < F(R_{i+1})$ for every $i$, and $F(R_n) < F(R_0)$. Chaining:

$$F(R_0) < F(R_1) < \dots < F(R_n) < F(R_0),$$

which is impossible. Hence no circular wait, hence no deadlock. ∎

**In practice:** lock hierarchies (Linux kernel lock ordering, checked at run time by `lockdep`; FreeBSD's `witness`). The weak point: the programmer must follow the order, and with dynamically acquired locks (e.g. "lock the two accounts in a transfer") the order must be computed, e.g. lock the account with the smaller ID first.

### 4.5 Summary of prevention

| Condition | How to break it | Practical? | Cost |
|---|---|---|---|
| Mutual exclusion | Sharable resources, spooling | Rarely | Not possible for intrinsically exclusive resources |
| Hold and wait | All at once / release before request | Sometimes | Low utilisation, starvation |
| No preemption | Preempt on failed request | For CPU / memory only | Cannot save state of printers, locks |
| Circular wait | Global resource ordering | **Yes, most used** | Programmer discipline; may request earlier than needed |

> **বাংলায়:** চারটা শর্তের মধ্যে circular wait ভাঙাই সবচেয়ে বাস্তবসম্মত: সব resource-কে একটা ক্রমিক নম্বর দাও, আর সবাইকে ছোট নম্বর থেকে বড় নম্বরের দিকে চাইতে বাধ্য করো; তাহলে কখনো চক্র তৈরি হতে পারবে না।

## 5. A deadlock in C, and its fix by ordering

```c
#include <pthread.h>
#include <stdio.h>
pthread_mutex_t A = PTHREAD_MUTEX_INITIALIZER, B = PTHREAD_MUTEX_INITIALIZER;

void *t1(void *x) {
    pthread_mutex_lock(&A);      /* holds A            */
    pthread_mutex_lock(&B);      /* waits for B        */
    puts("t1 in");
    pthread_mutex_unlock(&B); pthread_mutex_unlock(&A);
    return NULL;
}
void *t2(void *x) {
    pthread_mutex_lock(&B);      /* holds B            */
    pthread_mutex_lock(&A);      /* waits for A → cycle */
    puts("t2 in");
    pthread_mutex_unlock(&A); pthread_mutex_unlock(&B);
    return NULL;
}
int main(void) {
    pthread_t x, y;
    pthread_create(&x, NULL, t1, NULL); pthread_create(&y, NULL, t2, NULL);
    pthread_join(x, NULL); pthread_join(y, NULL);
    puts("done");
}
```

**Output is not deterministic.** If t1 finishes both locks before t2 starts (common), it prints `t1 in`, `t2 in`, `done`. If the scheduler switches after t1 locks A and t2 then locks B, all four conditions hold and the program **hangs with no output**. That is why deadlocks are hard to test: they depend on timing.

**Fix (break circular wait):** make t2 lock `A` before `B`, exactly like t1. Now whichever thread gets A first will also get B; the other waits on A while holding nothing.

## 6. Avoidance (overview)

Avoidance needs **advance information**: each process declares the maximum it may ever request. On every request the OS asks: *if I grant this, is the system still in a safe state?*

- A state is **safe** if there is some order (a *safe sequence*) in which every process can obtain its maximum and finish. Safe ⇒ no deadlock; unsafe ⇒ deadlock possible; deadlock ⊂ unsafe.
- **Single instance per type:** the **resource-allocation-graph algorithm** with *claim edges*: grant a request only if converting the claim edge to an assignment edge creates no cycle.
- **Multiple instances:** **Banker's algorithm** (Dijkstra), with Available, Max, Allocation and Need matrices; cost $O(m n^2)$ per request. See the *Banker's algorithm* topic for the full safety and request algorithms and worked examples.

Avoidance is less restrictive than prevention (all four conditions may exist) but it is expensive and the maximum claims are rarely known.

## 7. Detection

If neither prevention nor avoidance is used, the system needs (1) an algorithm that examines the state to find deadlock and (2) a recovery method.

### 7.1 Single instance of each resource type

Collapse the resource-allocation graph into a **wait-for graph** (edge $P_i \to P_j$ if $P_i$ waits for a resource held by $P_j$). **Deadlock ⇔ the wait-for graph has a cycle.** Cycle detection by DFS costs $O(n^2)$ for $n$ processes. Details in the *RAG & wait-for graph* topic.

### 7.2 Multiple instances: the detection algorithm

Data: `Available[m]`, `Allocation[n][m]`, and `Request[n][m]` (what each process is *currently* asking for).

```text
1. Work := Available
   for each i: Finish[i] := (Allocation[i] == 0)   // holds nothing → cannot be in a deadlock
2. find i with Finish[i] == false AND Request[i] <= Work
   if none, go to 4
3. Work := Work + Allocation[i]; Finish[i] := true; go to 2
                // optimistic: assume Pi will finish and release everything
4. if some Finish[i] == false → the system is deadlocked,
   and exactly those Pi with Finish[i] == false are deadlocked
```

Complexity: $O(m \times n^2)$. **Differences from Banker's safety algorithm:** it uses **Request** (actual current requests) instead of **Need** (possible future requests), and a process holding nothing starts as finished. It is optimistic: if a process can get what it asks for now, we assume it will finish without asking more; if it does ask more later, the next detection run will catch any deadlock.

### 7.3 Worked example 1 (Silberschatz's data)

Resources A, B, C with 7, 2, 6 instances. Available = (0, 0, 0).

| P | Allocation (A B C) | Request (A B C) |
|---|---|---|
| P0 | 0 1 0 | 0 0 0 |
| P1 | 2 0 0 | 2 0 2 |
| P2 | 3 0 3 | 0 0 0 |
| P3 | 2 1 1 | 1 0 0 |
| P4 | 0 0 2 | 0 0 2 |

Scanning P0 → P4 repeatedly:

| Check | Request ≤ Work? | Work after |
|---|---|---|
| start | | (0,0,0) |
| P0 (0,0,0) | yes | (0,1,0) |
| P1 (2,0,2) | no | (0,1,0) |
| P2 (0,0,0) | yes | (3,1,3) |
| P3 (1,0,0) | yes | (5,2,4) |
| P4 (0,0,2) | yes | (5,2,6) |
| P1 (2,0,2) | yes | **(7,2,6)** |

All finish → **not deadlocked**; sequence ⟨P0, P2, P3, P4, P1⟩ (⟨P0, P2, P3, P1, P4⟩ is also valid). Final Work = total (7,2,6) ✓.

Now suppose **P2 requests one more C**: Request[P2] = (0, 0, 1). Work starts (0,0,0); P0 finishes → (0,1,0). Now P1 needs (2,0,2), P2 (0,0,1), P3 (1,0,0), P4 (0,0,2): none fits (0,1,0). **Deadlock: P1, P2, P3, P4.** P0's single B does not help anyone.

### 7.4 Worked example 2 (partial deadlock and recovery)

Total (A, B, C) = (4, 3, 3).

| P | Allocation | Request |
|---|---|---|
| P0 | 1 0 1 | 0 2 0 |
| P1 | 1 1 0 | 1 0 0 |
| P2 | 0 1 1 | 0 0 2 |
| P3 | 1 1 0 | 0 2 1 |
| P4 | 0 0 1 | 2 0 0 |

ΣAllocation = (3, 3, 3), so Available = **(1, 0, 0)**.

| Check | Request ≤ Work? | Work after |
|---|---|---|
| P0 (0,2,0) ≤ (1,0,0)? | no | (1,0,0) |
| P1 (1,0,0) ≤ (1,0,0)? | **yes** | (2,1,0) |
| P2 (0,0,2) ≤ (2,1,0)? | no | |
| P3 (0,2,1) ≤ (2,1,0)? | no | |
| P4 (2,0,0) ≤ (2,1,0)? | **yes** | (2,1,1) |
| P0, P2, P3 again vs (2,1,1) | no, no, no | stuck |

**Deadlocked set = {P0, P2, P3}.** P1 and P4 can finish.

**Recovery by aborting one victim** (re-running the algorithm each time):

| Abort | Available becomes | Result |
|---|---|---|
| P0 | (2,0,1) | P1 → P4 → P2 → P3: all finish, Work (4,3,3) |
| P2 | (1,1,1) | P1 → P3 → P4 → P0: all finish |
| P3 | (2,1,0) | P1 → P4 → P0 → P2: all finish |

Any one victim is enough here, so we choose by cost (Section 8).

### 7.5 When to run detection

- On **every** request that cannot be granted immediately: finds the culprit at once, but expensive.
- **Periodically** (e.g. once an hour) or **when CPU utilisation drops** below, say, 40% (deadlocked processes leave the CPU idle): cheaper, but the graph may contain many cycles and the original cause is unclear.

> **বাংলায়:** Detection algorithm দেখতে Banker's safety algorithm-এর মতো, তবে এখানে Need-এর বদলে বর্তমান Request ব্যবহার হয়। শেষে যাদের Finish false থাকে, ঠিক তারাই deadlock-এ আটকে আছে।

## 8. Recovery

### 8.1 Process termination

- **Abort all deadlocked processes:** guaranteed and quick, but throws away a lot of computation.
- **Abort one at a time** until the cycle disappears: less waste, but the detection algorithm must run after each abort.

**Victim selection (minimum cost)** considers: priority; how long it has run and how long it still needs; resources it holds (and what kind: easily preempted?); resources it still needs; how many processes must be terminated; interactive vs batch. Terminating in the middle of a file update may leave the file inconsistent.

### 8.2 Resource preemption

Take resources from some processes and give them to others until the cycle breaks. Three issues:

1. **Selecting a victim:** minimise cost (resources held, time consumed).
2. **Rollback:** the victim cannot continue normally; roll it back to a safe checkpoint, or in the simplest case **total rollback** (abort and restart). Requires the system to keep state information.
3. **Starvation:** the same process may be picked as victim every time. Fix: include the **number of rollbacks** in the cost factor so a victim is chosen only a bounded number of times.

> **বাংলায়:** Recovery-র দুটো উপায়: কিছু process মেরে ফেলা, অথবা কারো কাছ থেকে resource কেড়ে নিয়ে তাকে আগের checkpoint-এ ফেরত পাঠানো। একই process যেন বারবার শিকার না হয়, সেজন্য rollback-এর সংখ্যাও খরচের হিসাবে ধরতে হয়।

## 9. Comparing the strategies

| | Prevention | Avoidance | Detection & recovery | Ignore |
|---|---|---|---|---|
| Idea | Deny one condition | Stay in safe states | Allow, find, fix | Do nothing |
| Advance info | None | Max claims | None | None |
| Resource utilisation | Low | Medium | High | High |
| Run-time cost | Low | High ($O(mn^2)$ per request) | Periodic $O(mn^2)$ | Zero |
| Restricts programs? | Yes (ordering, all-at-once) | Yes (declare max) | No | No |
| Used by | Lock ordering in kernels | Some real-time/embedded systems | Databases, some mainframes | Linux, Windows (user resources) |

## 10. Exam variants you must be able to solve

### 10.1 Minimum resources so that deadlock is impossible

$n$ processes each need at most $k$ instances of one type. Worst case: all hold $k-1$ and wait. So

$$R_{\min} = n(k-1) + 1, \qquad \text{or in general } R_{\min} = \sum_i (k_i - 1) + 1.$$

| Data | Answer (verified by brute force over all states) |
|---|---|
| 3 processes, each needs 2 | 4 |
| 4 processes, each needs 3 | 9 |
| 5 processes, each needs 2 | 6 |
| maxima 3, 4, 5 | 2 + 3 + 4 + 1 = 10 |

### 10.2 Maximum number of processes

$R$ instances, each process needs $k$: deadlock-free iff $n(k-1) < R$, i.e. $n_{\max} = \left\lfloor \frac{R-1}{k-1} \right\rfloor$.

| R | k | $n_{\max}$ |
|---|---|---|
| 6 | 2 | 5 |
| 6 | 3 | 2 |
| 10 | 3 | 4 |

### 10.3 Typical question patterns

| Asked | What to do |
|---|---|
| "State and explain the necessary conditions" | Table of four + one-line example each |
| "How can each condition be prevented?" | Section 4.5 table, with disadvantages |
| "Prove resource ordering prevents deadlock" | The $F(R_0) < \dots < F(R_0)$ contradiction |
| "Is the system deadlocked? Which processes?" | Detection algorithm table with Request |
| "Minimum / maximum resources or processes" | $n(k-1)+1$ |
| "Deadlock vs starvation" | Table in Section 1 |
| "Difference between detection and Banker's safety algorithm" | Request vs Need; Allocation = 0 → finished |

## 11. Common mistakes

- Saying the four conditions are **sufficient** in general (only for single-instance resources).
- Claiming mutual exclusion can usually be removed (it cannot for intrinsically exclusive resources).
- Confusing **prevention** (design-time rules) with **avoidance** (run-time safe-state checks).
- Using **Need** instead of **Request** in the detection algorithm.
- Forgetting that a process with zero allocation starts as finished in detection.
- Calling an unsafe state "deadlocked".
- Writing $nk + 1$ instead of $n(k-1) + 1$ for minimum resources.

## 12. Viva quick answers

- **Define deadlock.** Every process in a set waits for an event only another process in the set can cause.
- **Four conditions?** Mutual exclusion, hold and wait, no preemption, circular wait (Coffman, 1971).
- **Which condition is easiest to break in practice?** Circular wait, by ordering resources.
- **Which can generally not be broken?** Mutual exclusion.
- **Are the conditions sufficient?** Only when every resource type has one instance.
- **Deadlock vs starvation?** Deadlock: nobody in the set progresses. Starvation: others progress, one waits indefinitely.
- **What is livelock?** Processes keep changing state in response to each other without making progress.
- **What does Linux do about deadlock?** Essentially ignores it for user resources (ostrich), uses lock ordering and `lockdep` inside the kernel.
- **Detection vs safety algorithm?** Request vs Need; detection is optimistic.
- **Two recovery methods?** Process termination, resource preemption (with rollback).
- **Why include rollback count in victim cost?** To prevent starvation of the same victim.

## Summary

- Deadlock needs **all four**: mutual exclusion, hold and wait, no preemption, circular wait.
- **Prevention** denies one condition; ordering resources (break circular wait) is the practical one, proved by $F(R_0) < \dots < F(R_0)$.
- **Avoidance** keeps the system safe (RAG claim edges for single instances, Banker's for multiple).
- **Detection** uses wait-for graph cycles (single instance) or the Request-based algorithm (multiple instances); recovery by termination or preemption with rollback.
- Minimum resources $n(k-1)+1$; maximum processes $\lfloor (R-1)/(k-1) \rfloor$.
- Starvation and livelock are different from deadlock.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Deadlocks"; Tanenbaum & Bos, *Modern Operating Systems*, chapter "Deadlocks"; Coffman, Elphick & Shoshani, "System Deadlocks", *Computing Surveys*, 1971.
