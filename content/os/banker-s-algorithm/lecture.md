# Banker's Algorithm

> **In one line:** Banker's algorithm is a *deadlock-avoidance* algorithm. Before granting any request, the OS pretends to grant it and checks whether every process could still finish in some order. If yes (a *safe state*), it grants the request; if not, the process waits.
>
> **বাংলায়:** ব্যাংক যেমন সব গ্রাহককে একসাথে পুরো লোন দেয় না, কিন্তু এমনভাবে দেয় যাতে কোনো এক ক্রমে সবাইকে শেষ পর্যন্ত পুরো টাকা দেওয়া যায়, Banker's algorithm-ও ঠিক তেমনি রিসোর্স দেয়, যাতে সিস্টেম কখনো deadlock-এ না পড়ে।

**Learning objectives.** After this lecture you can:

1. Explain *safe state*, *unsafe state* and *safe sequence*, and how they relate to deadlock.
2. Build the **Available**, **Max**, **Allocation** and **Need** matrices from a problem statement.
3. Run the **safety algorithm** by hand and write down a safe sequence, showing every step.
4. Run the **resource-request algorithm** and decide whether a request can be granted at once.
5. Solve the common exam variants (find *Need*, find total resources, find the minimum resources, find an unknown value).
6. State the algorithm's complexity, its assumptions and its limits, and compare avoidance with prevention and detection.

**Where it sits.** Deadlock handling has four strategies: *prevention* (break one of the four Coffman conditions), **avoidance** (never enter an unsafe state: Banker's algorithm), *detection and recovery* (let it happen, find it, fix it) and *ignorance* (the "ostrich" approach most desktop OSs use). Banker's algorithm was proposed by **Edsger W. Dijkstra (1965)** for the THE operating system.

## 1. Safe state, unsafe state and safe sequence

A **state** is the current snapshot of who holds what and who may still ask for what.

- A state is **safe** if there exists at least one ordering of all processes $\langle P_{i_1}, P_{i_2}, \dots, P_{i_n}\rangle$ such that each process $P_{i_k}$ can obtain all the resources it may still need using **what is available now plus what all earlier processes in the order will release** when they finish. Such an ordering is a **safe sequence**.
- A state is **unsafe** if no safe sequence exists.

The relationship is the single most-asked viva point:

| State | Deadlock? |
|---|---|
| Safe | **No deadlock is possible** (the OS can always schedule a safe sequence). |
| Unsafe | Deadlock is **possible but not certain** (processes may release resources early or never ask for their maximum). |
| Deadlocked | Always unsafe. Deadlock ⊂ unsafe. |

> **Key idea:** *Unsafe ≠ deadlock.* Unsafe means the OS has lost the guarantee. Banker's algorithm keeps the system inside the safe region, so it never even risks deadlock.
>
> **বাংলায়:** Unsafe মানেই deadlock নয়; unsafe মানে "deadlock হতে পারে"। Banker's algorithm তাই unsafe অবস্থায় যাওয়ার আগেই থামিয়ে দেয়।

A safe sequence need not be unique. Any valid one earns full marks unless the question asks for a specific scanning order.

## 2. Assumptions the algorithm makes

Banker's algorithm works only when:

1. **The number of processes is fixed** while the algorithm runs.
2. **The number of resource instances is fixed** (no device is added or removed).
3. **Every process declares its maximum claim in advance**, the most it will ever request of each resource type.
4. A process that gets all its maximum **will finish in finite time and release everything**.
5. A request may be made to wait; it is granted only if the resulting state is safe.

These assumptions are also its main weakness (Section 8).

## 3. Data structures (n processes, m resource types)

| Name | Shape | Meaning |
|---|---|---|
| `Available` | vector, length *m* | `Available[j] = k` → *k* free instances of resource type $R_j$ right now |
| `Max` | *n × m* | `Max[i][j]` = most instances of $R_j$ that $P_i$ may ever request |
| `Allocation` | *n × m* | `Allocation[i][j]` = instances of $R_j$ held by $P_i$ now |
| `Need` | *n × m* | `Need[i][j]` = instances of $R_j$ that $P_i$ may still request |

The two formulas you must write in every answer:

$$\text{Need}[i][j] = \text{Max}[i][j] - \text{Allocation}[i][j]$$

$$\text{Available}[j] = \text{Total}[j] - \sum_{i=0}^{n-1} \text{Allocation}[i][j]$$

**Vector comparison.** For vectors $X, Y$ of length $m$: $X \le Y$ **iff** $X[j] \le Y[j]$ for **every** $j$. For example $(1,2,2) \le (3,3,2)$ is true, but $(6,0,0) \le (5,3,2)$ is false, because $6 > 5$ in the first position. Students often lose marks by comparing only the sum.

> **বাংলায়:** Vector তুলনা করার সময় প্রতিটা কলাম আলাদা করে মিলাতে হবে; একটা কলামেও বড় হলে শর্ত ব্যর্থ।

## 4. The safety algorithm

The safety algorithm answers one question: *is the current state safe?*

```text
1. Work   := Available            // copy: resources free for "imaginary" finishing
   Finish[i] := false  for all i
2. Find an i such that  Finish[i] == false  AND  Need[i] <= Work
   If no such i exists, go to step 4.
3. Work      := Work + Allocation[i]   // Pi finishes and returns what it holds
   Finish[i] := true
   append Pi to the safe sequence; go to step 2
4. If Finish[i] == true for all i  → SAFE (the sequence found is a safe sequence)
   else                             → UNSAFE
```

Why do we add **Allocation** (not Need, not Max) in step 3? Because when $P_i$ finishes it releases what it **holds**. It held `Allocation[i]` and was given `Need[i]` more, then gives back `Allocation[i] + Need[i] = Max[i]`. But the `Need[i]` it borrowed came from `Work` itself, so the net gain to `Work` is exactly `Allocation[i]`.

**Complexity:** at most $n$ passes, each scanning $n$ processes and comparing $m$ values, so $O(m \times n^2)$.

> **বাংলায়:** একটা process শেষ হলে সে যা ধরে রেখেছিল (Allocation) সব ফেরত দেয়, তাই Work-এর সাথে Allocation যোগ হয়।

## 5. The resource-request algorithm

When process $P_i$ makes a request vector `Request_i`:

```text
1. If Request_i <= Need[i]       go to 2, else ERROR  (process exceeded its maximum claim)
2. If Request_i <= Available     go to 3, else Pi must WAIT (resources not free now)
3. Pretend to allocate:
       Available     := Available     - Request_i
       Allocation[i] := Allocation[i] + Request_i
       Need[i]       := Need[i]       - Request_i
4. Run the safety algorithm on this new state.
       SAFE   → grant the request (keep the new state)
       UNSAFE → Pi WAITS; restore the old state
```

Two different outcomes are easy to mix up in exams:

- **Error** (step 1): the process asks for more than it declared. That is a bug in the process, not a waiting condition.
- **Wait** (step 2 or step 4): the request is legal but cannot be granted *now*.

## 6. Worked example (the classic five-process problem)

Five processes $P_0 \dots P_4$; three resource types A, B, C with **total instances (10, 5, 7)**.

| Process | Allocation (A B C) | Max (A B C) |
|---|---|---|
| P0 | 0 1 0 | 7 5 3 |
| P1 | 2 0 0 | 3 2 2 |
| P2 | 3 0 2 | 9 0 2 |
| P3 | 2 1 1 | 2 2 2 |
| P4 | 0 0 2 | 4 3 3 |

### Step 1: Available

Sum of Allocation = (0+2+3+2+0, 1+0+0+1+0, 0+0+2+1+2) = (7, 2, 5).
Available = Total − ΣAllocation = (10−7, 5−2, 7−5) = **(3, 3, 2)**.

### Step 2: Need = Max − Allocation

| Process | Need (A B C) |
|---|---|
| P0 | 7 4 3 |
| P1 | 1 2 2 |
| P2 | 6 0 0 |
| P3 | 0 1 1 |
| P4 | 4 3 1 |

### Step 3: Safety algorithm

We scan P0 → P4 repeatedly, picking every process whose Need ≤ Work.

| Pass | Check | Need ≤ Work? | Work after |
|---|---|---|---|
| 1 | P0: (7,4,3) ≤ (3,3,2)? | No (7 > 3) | (3,3,2) |
| 1 | P1: (1,2,2) ≤ (3,3,2)? | **Yes** | (3,3,2) + (2,0,0) = **(5,3,2)** |
| 1 | P2: (6,0,0) ≤ (5,3,2)? | No (6 > 5) | (5,3,2) |
| 1 | P3: (0,1,1) ≤ (5,3,2)? | **Yes** | (5,3,2) + (2,1,1) = **(7,4,3)** |
| 1 | P4: (4,3,1) ≤ (7,4,3)? | **Yes** | (7,4,3) + (0,0,2) = **(7,4,5)** |
| 2 | P0: (7,4,3) ≤ (7,4,5)? | **Yes** | (7,4,5) + (0,1,0) = **(7,5,5)** |
| 2 | P2: (6,0,0) ≤ (7,5,5)? | **Yes** | (7,5,5) + (3,0,2) = **(10,5,7)** |

All `Finish` are true → the state is **SAFE**, with safe sequence **⟨P1, P3, P4, P0, P2⟩**.

**Check your work:** the final `Work` must equal the **Total** (10, 5, 7). If it doesn't, you made an addition mistake.

Other valid safe sequences exist, for example ⟨P1, P3, P4, P2, P0⟩ or ⟨P3, P1, P4, P0, P2⟩. Write the one your scanning order produces, and say which order you used.

### Step 4: Can P1's request (1, 0, 2) be granted?

1. Request ≤ Need[P1]? (1,0,2) ≤ (1,2,2) → yes.
2. Request ≤ Available? (1,0,2) ≤ (3,3,2) → yes.
3. Pretend: Available = (3,3,2) − (1,0,2) = **(2,3,0)**; Allocation[P1] = **(3,0,2)**; Need[P1] = **(0,2,0)**.
4. Safety with Work = (2,3,0):
   - P0 (7,4,3)? no · **P1 (0,2,0) yes** → (5,3,2) · P2 (6,0,0)? no · **P3 yes** → (7,4,3) · **P4 yes** → (7,4,5)
   - next pass: **P0 yes** → (7,5,5) · **P2 yes** → (10,5,7)

Safe sequence ⟨P1, P3, P4, P0, P2⟩ → **grant the request immediately.**

### Step 5: Then P4 requests (3, 3, 0)

Available is now (2,3,0). Is (3,3,0) ≤ (2,3,0)? No, because 3 > 2 for A. **P4 must wait**: the resources are simply not free. No safety check is needed.

### Step 6: Then P0 requests (0, 2, 0)

1. (0,2,0) ≤ Need[P0] = (7,4,3) → yes.
2. (0,2,0) ≤ Available = (2,3,0) → yes.
3. Pretend: Available = **(2,1,0)**; Need[P0] = (7,2,3).
4. Safety with Work = (2,1,0): P0 (7,2,3) no; P1 (0,2,0) no (2 > 1); P2 (6,0,0) no; P3 (0,1,1) no (1 > 0); P4 (4,3,1) no.

No process can proceed → **UNSAFE** → **deny; P0 waits** and the state is rolled back. The resources *are* free, but granting them would remove the guarantee. That is the whole point of avoidance.

> **বাংলায়:** রিসোর্স ফাঁকা থাকলেও দেওয়া হয়নি, কারণ দিলে সিস্টেম unsafe হয়ে যেত। প্রশ্নে এই পার্থক্যটা ("free আছে কিন্তু safe নয়") লিখলে পূর্ণ নম্বর পাওয়া যায়।

## 7. Exam variants you must be able to solve

### 7.1 Single resource type (tape drives)

Total 12 tape drives. P0: Max 10, holds 5; P1: Max 4, holds 2; P2: Max 9, holds 2.
Available = 12 − 9 = 3. Need = (5, 2, 7).
Work 3 → P1 (needs 2) → Work 5 → P0 (needs 5) → Work 10 → P2 (needs 7) → Work 12. **Safe: ⟨P1, P0, P2⟩.**

If P2 is given **one more** drive (holds 3, Need 6, Available 2): Work 2 → P1 → Work 4 → P0 needs 5 > 4 and P2 needs 6 > 4 → **unsafe**. So that one extra drive must not be granted.

### 7.2 Minimum resources for a deadlock-free system

If $n$ processes each need at most $k$ instances of one resource type, the system is guaranteed deadlock-free when

$$R \ge n(k-1) + 1.$$

Reason: the worst case is every process holding $k-1$ and waiting for one more. That uses $n(k-1)$ instances; **one extra** instance lets some process finish, which then releases its $k$ instances, and so on.
Example: 3 processes, each needs 2 → $R \ge 3(1)+1 = 4$. With 3 instances, each process could hold one and wait forever.

A general form for different maxima $k_1,\dots,k_n$: $R \ge \sum_i (k_i - 1) + 1$.

### 7.3 Typical question patterns

| Asked | What to do |
|---|---|
| "Find the Need matrix" | Max − Allocation, row by row |
| "Find Available / total instances" | Total − ΣAllocation, or Available + ΣAllocation |
| "Is the system safe? Give a safe sequence" | Safety algorithm table, end with Work = Total |
| "Can request X by Pi be granted immediately?" | Three checks: ≤ Need, ≤ Available, pretend + safety |
| "Find the minimum value of x so the state is safe" | Treat x as unknown in Available or Allocation; find the smallest x that lets the first process run, then verify |
| "Why is Banker's algorithm not used in practice?" | Section 8 |

## 8. Limitations and practical use

1. **Maximum claims must be known in advance.** Real programs rarely know this.
2. **The set of processes and resources must stay fixed.** Real systems create processes and hot-plug devices constantly.
3. **Cost:** $O(m n^2)$ on *every* request is heavy for systems with thousands of processes.
4. **Low resource utilisation:** it may make processes wait even when resources are free (Step 6 above).
5. **Processes must eventually release resources;** a process that loops forever breaks the guarantee.

Because of this, general-purpose OSs (Windows, Linux) do **not** use Banker's algorithm for ordinary resources. Its ideas appear in admission control, some real-time and embedded systems, database lock managers and cloud capacity planning.

## 9. Avoidance compared with the other strategies

| | Prevention | **Avoidance (Banker's)** | Detection & recovery |
|---|---|---|---|
| Idea | Make one Coffman condition impossible | Grant only requests that keep the state safe | Allow deadlock, find cycles, then recover |
| Needs future info | No | **Yes, maximum claims** | No |
| When it acts | Design time | **Every request** | Periodically, or when CPU use drops |
| Resource utilisation | Low | Medium | High |
| Run-time cost | Low | **High, $O(mn^2)$ per request** | Detection $O(mn^2)$ each run |
| Example | Order all resources (break circular wait) | Banker's algorithm; RAG claim edges for single instances | Wait-for graph, the detection algorithm, killing/preempting |

For **single-instance** resources, avoidance can use the **resource-allocation graph with claim edges** (a dashed edge $P_i \dashrightarrow R_j$): a request is granted only if converting the claim edge to an assignment edge creates no cycle. Banker's algorithm is needed when resource types have **multiple instances**.

**The detection algorithm** looks almost identical to the safety algorithm, but uses **Request** (current outstanding requests) instead of **Need**, and any process with Allocation = 0 starts as finished. Examiners like to ask for this difference.

## 10. A small implementation (C)

```c
#include <stdbool.h>
#define N 5   /* processes */
#define M 3   /* resource types */

bool is_safe(int avail[M], int alloc[N][M], int need[N][M], int seq[N]) {
    int work[M]; bool finish[N] = {false};
    for (int j = 0; j < M; j++) work[j] = avail[j];
    int count = 0;
    while (count < N) {
        bool found = false;
        for (int i = 0; i < N; i++) {
            if (finish[i]) continue;
            int j;
            for (j = 0; j < M && need[i][j] <= work[j]; j++);
            if (j == M) {                       /* Need[i] <= Work */
                for (int k = 0; k < M; k++) work[k] += alloc[i][k];
                finish[i] = true; seq[count++] = i; found = true;
            }
        }
        if (!found) return false;               /* nobody can proceed: unsafe */
    }
    return true;
}
```

The demo-class version: draw the four matrices on the board, fill *Need* together with the students, then run the safety table one row at a time and ask the class "can this one finish?" before each row.

## 11. Common mistakes

- Adding **Need** or **Max** to Work instead of **Allocation**.
- Comparing vectors by their sum instead of element by element.
- Forgetting to update **all three** structures (Available, Allocation, Need) when pretending to grant.
- Calling an unsafe state "deadlocked".
- Skipping the *Request ≤ Need* check (that check decides **error**, not wait).
- Not finishing the safety run: you must show that **every** process finishes.
- Not checking that the final Work equals the Total.

## 12. Viva quick answers

- **Who proposed it?** Edsger Dijkstra, 1965.
- **Why "banker"?** A bank never lends so much that it can no longer satisfy all customers' maximum credit lines in some order.
- **Safe vs unsafe?** Safe means a safe sequence exists, so no deadlock is possible; unsafe means deadlock is possible but not certain.
- **Complexity?** $O(m \times n^2)$ for the safety algorithm.
- **Prevention or avoidance?** Avoidance.
- **Which data must be known in advance?** Each process's maximum claim.
- **Can it be used with single-instance resources?** Yes, but the RAG claim-edge algorithm is simpler there.
- **Why not in Linux/Windows?** Unknown maximum claims, dynamic processes and run-time cost.

## Summary

- Banker's algorithm **avoids** deadlock by keeping the system in a **safe state**.
- **Need = Max − Allocation**; **Available = Total − ΣAllocation**.
- **Safety algorithm:** repeatedly find a process with Need ≤ Work, add its Allocation to Work; safe iff all finish. $O(mn^2)$.
- **Request algorithm:** ≤ Need (else error) → ≤ Available (else wait) → pretend → safe? grant : wait and roll back.
- Minimum resources for $n$ processes each needing $k$: $n(k-1)+1$.
- It is rarely used in general-purpose OSs because maximum claims are unknown and checks are costly.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Deadlocks" (Banker's algorithm section); Tanenbaum & Bos, *Modern Operating Systems*, "Deadlock avoidance".
