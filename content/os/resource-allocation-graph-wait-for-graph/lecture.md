# Resource Allocation Graph & Wait-for Graph

> **In one line:** A **resource-allocation graph (RAG)** draws processes, resources and who holds or wants what; a cycle in it is *necessary* for deadlock and, when every resource has a single instance, also *sufficient*; collapsing the resource nodes gives the **wait-for graph**, where deadlock detection is just cycle detection.
>
> **বাংলায়:** RAG হলো একটা ছবি: কোন process কোন resource ধরে আছে আর কোনটা চাইছে। গ্রাফে চক্র না থাকলে deadlock নেই; প্রতিটা resource-এর একটাই instance হলে চক্র মানেই deadlock। Resource node-গুলো সরিয়ে দিলে পাওয়া যায় wait-for graph, যেখানে শুধু চক্র খুঁজলেই deadlock ধরা যায়।

**Learning objectives.** After this lecture you can:

1. Draw a RAG from a textual description using the standard notation (processes, resources, instances, request, assignment and claim edges).
2. State exactly when a cycle implies deadlock, and give a counterexample for multiple instances.
3. Decide whether a multi-instance RAG is deadlocked by **graph reduction**.
4. Convert a single-instance RAG into a **wait-for graph** and detect cycles with DFS in $O(n^2)$.
5. Use claim edges for deadlock **avoidance** with single-instance resources.
6. Translate a RAG into Allocation/Request matrices and back.

**Where it sits.** This topic is the graphical side of *Deadlock conditions & prevention* (it makes the circular-wait condition visible), and its matrix form is the detection algorithm and *Banker's algorithm*. Database lock managers use exactly the wait-for graph to detect deadlocks between transactions.

## 1. Notation

The RAG is a directed graph $G = (V, E)$ with two kinds of vertices:

- $P = \{P_1, \dots, P_n\}$: **processes**, drawn as circles.
- $R = \{R_1, \dots, R_m\}$: **resource types**, drawn as rectangles; each **dot** inside is one **instance**.

and three kinds of edges:

| Edge | Direction | Meaning | Drawn as |
|---|---|---|---|
| **Request** edge | $P_i \to R_j$ | $P_i$ has requested an instance of $R_j$ and is waiting | arrow to the **rectangle's border** |
| **Assignment** edge | $R_j \to P_i$ | an instance of $R_j$ is allocated to $P_i$ | arrow from a **dot** |
| **Claim** edge | $P_i \dashrightarrow R_j$ | $P_i$ *may* request $R_j$ in future (avoidance only) | dashed arrow |

Life cycle of an edge:

```text
claim  P ---> R      (declared in advance, avoidance only)
   │ P requests R
   ▼
request  P ──▶ R     (waiting)
   │ request granted
   ▼
assignment R ──▶ P   (holding)
   │ P releases R
   ▼
(claim edge again, or nothing)
```

An ASCII convention used in this lecture: `(P1)` is a process, `[R1 ●●]` is a resource with two instances.

```text
     (P1) ──request──▶ [R1 ●]
                          │ assignment (from the dot)
                          ▼
                        (P2)
```

> **বাংলায়:** বৃত্ত = process, আয়তক্ষেত্র = resource, ভিতরের বিন্দু = instance। P → R মানে "চাইছে" (request), R → P মানে "পেয়ে গেছে" (assignment), আর ড্যাশ দেওয়া P ⇢ R মানে "ভবিষ্যতে চাইতে পারে" (claim)।

## 2. Cycle and deadlock: the exact rules

| Graph | Conclusion |
|---|---|
| **No cycle** | **No deadlock.** (Certain.) |
| Cycle, **every resource in the cycle has one instance** | **Deadlock.** Every process in the cycle is deadlocked. |
| Cycle, some resource has **several instances** | **Deadlock possible, not certain.** Must check further (graph reduction / detection algorithm). |

Why? With one instance, each resource in the cycle is held by exactly the next process in the cycle, so nobody outside can free it. With several instances, an instance may be held by a process **outside** the cycle that can finish and release it.

In short: a cycle is **necessary** for deadlock; it is **sufficient** only when each resource type has a single instance. A cycle in the RAG is the picture of the **circular wait** condition.

## 3. Example A: no cycle, no deadlock

Resources: R1 (1 instance), R2 (2), R3 (1), R4 (3). Processes P1, P2, P3.

- P1 holds one R2 and requests R1.
- P2 holds R1 and one R2, and requests R3.
- P3 holds R3 and one R4.

```text
(P1) ──req──▶ [R1 ●] ──assign──▶ (P2) ──req──▶ [R3 ●] ──assign──▶ (P3)
  ▲                                ▲                                ▲
  │ assign                  assign │                         assign │
  └────────────── [R2 ● ●] ────────┘                [R4 ● ● ●] ─────┘
```

Edges: P1→R1, R1→P2, P2→R3, R3→P3, R2→P1, R2→P2, R4→P3 (one R2 dot points to P1, the other to P2).
**No cycle** → no deadlock. Order of completion: P3 (needs nothing) finishes and releases R3 → P2 gets R3, finishes, releases R1 and its R2 → P1 gets R1 and finishes. Free R4 instances at start: 3 − 1 = 2.

## 4. Example B: add one edge, get a deadlock

Same graph, but now **P3 requests R2** (add the edge `(P3) ──req──▶ [R2 ● ●]`). Both R2 instances are held (by P1 and P2), so P3 waits.

Cycles (verified by enumerating all simple cycles):

```text
C1: P1 → R1 → P2 → R3 → P3 → R2 → P1
C2: P2 → R3 → P3 → R2 → P2
```

R2 has two instances, so the cycle alone does not prove deadlock. Check by reasoning: P3 waits for R2, held by P1 and P2; P1 waits for R1 held by P2; P2 waits for R3 held by P3. No process can proceed and none is outside the cycles holding something useful. **Deadlock: P1, P2, P3.**

## 5. Example C: a cycle without deadlock

R1 (2 instances), R2 (2 instances). Processes P1–P4.

- R1: one instance to P2, one to P3. R2: one instance to P1, one to P4.
- P1 requests R1; P3 requests R2.

```text
(P1) ──req──▶ [R1 ● ●] ──assign──▶ (P3)
  ▲               │                   │
  │               │ assign            │ req
  │               ▼                   ▼
  │             (P2)              [R2 ● ●] ──assign──▶ (P4)
  │                                   │
  └────────────── assign ─────────────┘
```

Cycle: **P1 → R1 → P3 → R2 → P1.** But P2 and P4 are not waiting for anything. P2 finishes and releases its R1 → P1 gets R1, finishes, releases R2 → P3 gets R2 and finishes. Completion order (graph reduction): P2, P4, P1, P3. **Cycle, but no deadlock.** This is the standard counterexample examiners ask for.

> **বাংলায়:** একাধিক instance থাকলে চক্র থাকলেও deadlock না-ও হতে পারে, কারণ চক্রের বাইরের কোনো process (এখানে P2 বা P4) কাজ শেষ করে একটা instance ছেড়ে দিলে চক্র ভেঙে যায়।

## 6. Graph reduction (deciding multi-instance graphs)

Reduction is the graphical form of the detection algorithm:

```text
repeat
   find a process P that is not blocked: every request edge of P can be
        satisfied by currently free instances (or P has no request edges)
   "reduce" P: delete all its edges; its held instances become free
until no such P
If all edges are gone (graph completely reducible) → no deadlock
else the processes that remain are deadlocked
```

The result does not depend on the order in which reducible processes are chosen.

**Translating a RAG into matrices.** Assignment edges give **Allocation**; request edges give **Request**; Available = instances − assignments. Example C:

| P | Allocation (R1 R2) | Request (R1 R2) |
|---|---|---|
| P1 | 0 1 | 1 0 |
| P2 | 1 0 | 0 0 |
| P3 | 1 0 | 0 1 |
| P4 | 0 1 | 0 0 |

Available = (2−2, 2−2) = (0, 0). Running the detection algorithm: P2 → Work (1,0); P4 → (1,1); P1 → (1,2); P3 → (2,2). All finish ✓.

## 7. The wait-for graph

For **single-instance** resources, the resource nodes carry no extra information: if $P_i$ requests $R_q$ and $R_q$ is assigned to $P_j$, then $P_i$ simply waits for $P_j$. So we collapse:

$$P_i \to R_q \to P_j \quad\Longrightarrow\quad P_i \to P_j \text{ in the wait-for graph}$$

**Deadlock ⇔ the wait-for graph has a cycle** (single instances only). The OS maintains the wait-for graph and periodically runs cycle detection.

### 7.1 Worked conversion

Single-instance resources R1–R5. Assignments: R1→P2, R2→P3, R3→P4, R4→P1, R5→P5. Requests: P1→R1, P2→R2, P2→R3, P3→R3, P4→R4, P4→R5.

```text
RAG                                   Wait-for graph
(P1)──▶[R1]──▶(P2)                    P1 ──▶ P2
(P2)──▶[R2]──▶(P3)                    P2 ──▶ P3
(P2)──▶[R3]──▶(P4)                    P2 ──▶ P4
(P3)──▶[R3]──▶(P4)                    P3 ──▶ P4
(P4)──▶[R4]──▶(P1)                    P4 ──▶ P1
(P4)──▶[R5]──▶(P5)                    P4 ──▶ P5
```

Drawn:

```text
P1 ◀──────────────────┐
│                     │
▼                     │
P2 ──▶ P3 ──▶ P4 ─────┘
│             ▲  │
└─────────────┘  └──▶ P5
```

Cycles: **P1 → P2 → P3 → P4 → P1** and **P1 → P2 → P4 → P1**. **Deadlocked: P1, P2, P3, P4.** P5 waits for nobody; it is not deadlocked (it will finish and release R5, but P4 still needs R4 from P1).

**Variant:** if P4 did *not* request R4, the edge P4 → P1 disappears; the graph is acyclic (P5, P4, P3, P2, P1 can finish in that order) → **no deadlock**.

### 7.2 What about multiple instances?

The wait-for graph is **not** applicable: a waiting process could be served by *any* of several holders, so an edge "waits for P_j" is not well defined. Use graph reduction or the matrix detection algorithm ($O(m n^2)$).

> **বাংলায়:** প্রতিটা resource-এর একটাই instance হলে P → R → P' কে সরাসরি P → P' লিখে wait-for graph বানাই; তখন চক্র থাকা আর deadlock থাকা একই কথা। একাধিক instance হলে wait-for graph চলে না, matrix-ভিত্তিক detection algorithm লাগে।

## 8. Cycle detection by DFS

Colour every vertex WHITE (unvisited), GREY (on the current DFS path) or BLACK (finished). An edge to a **GREY** vertex is a **back edge**, which means a cycle.

```c
#define N 5
int adj[N][N];             /* adj[i][j] = 1  if  Pi waits for Pj */
int color[N];              /* 0 white, 1 grey, 2 black            */

int dfs(int u) {
    color[u] = 1;                              /* on the stack   */
    for (int v = 0; v < N; v++)
        if (adj[u][v]) {
            if (color[v] == 1) return 1;       /* back edge: cycle */
            if (color[v] == 0 && dfs(v)) return 1;
        }
    color[u] = 2;                              /* fully explored */
    return 0;
}
int has_deadlock(void) {
    for (int i = 0; i < N; i++) color[i] = 0;
    for (int i = 0; i < N; i++)
        if (color[i] == 0 && dfs(i)) return 1;
    return 0;
}
```

**Complexity.** With an adjacency matrix each vertex scans a row of $n$ entries, so $O(n^2)$ for $n$ processes, the figure Silberschatz quotes. With adjacency lists it is $O(V + E)$, and $E$ can be as large as $n^2$. On the graph of Section 7.1, DFS from P1 visits P1 → P2 → P3 → P4 and finds the back edge P4 → P1 (GREY): cycle P1 → P2 → P3 → P4 → P1.

**Why GREY and not just "visited"?** In a directed graph, reaching an already-finished (BLACK) vertex is not a cycle (e.g. P2 → P4 after P3 → P4 has been explored). Only an edge back to the current path is.

## 9. Claim edges: avoidance with single instances

Each process declares in advance (as claim edges) which resources it may use. A request $P_i \to R_j$ is granted **only if converting it to an assignment edge $R_j \to P_i$ does not create a cycle** (counting claim edges as edges). Cycle check: $O(n^2)$.

Example: R1 is assigned to P1; P2 requests R1; both P1 and P2 have a claim edge to R2 (currently free).

```text
            [R1 ●]
           │      ▲
    assign ▼      │ request
          (P1)   (P2)
            ⇣      ⇣        ⇣ = claim edge
            [R2 ●]
```

If P2 now requests R2 and we grant it, we get R2 → P2 plus the claim P1 ⇢ R2: cycle P1 ⇢ R2 → P2 → R1 → P1. The state is **unsafe** (if P1 then requests R2, the system deadlocks), so P2's request is **refused** even though R2 is free. If instead P1 requests R2, granting it creates no cycle → granted.

## 10. Exam variants you must be able to solve

| Asked | What to do |
|---|---|
| "Draw the RAG for this description" | Circles, rectangles with dots, request to border, assignment from dot |
| "Is there a deadlock?" | Find cycles; single instance → cycle ⇒ deadlock; multi → reduce |
| "Give a RAG with a cycle but no deadlock" | Example C (two instances per resource, holders outside the cycle) |
| "Convert to a wait-for graph" | $P_i \to R \to P_j$ becomes $P_i \to P_j$ |
| "Which processes are deadlocked?" | Those on (or waiting on) a cycle that cannot be reduced |
| "Complexity of detection" | $O(n^2)$ for wait-for graph; $O(mn^2)$ matrix algorithm |
| "Claim edge / avoidance" | Grant only if no cycle appears |

**Quick exercise (multi-instance).** R1 (2 instances: held by P1 and P3), R2 (1 instance: held by P2). P1 requests R2, P2 requests R1. Cycle P1 → R2 → P2 → R1 → P1 exists, but P3 is not waiting: it finishes and frees R1 → P2 → P1. **No deadlock.** Change it so that R1 has one instance (held by P1), R2 has two instances (held by P2 and P3), R3 one instance (held by P2); P1 requests R2, P2 requests R1, P3 requests R3: now no process can be reduced → **deadlock {P1, P2, P3}**.

## 11. Common mistakes

- Saying "cycle ⇒ deadlock" without checking the number of instances.
- Drawing the request edge to a dot, or the assignment edge from the rectangle's border (lose figure marks).
- Building a wait-for graph for multi-instance resources.
- In DFS, treating any visited vertex as a cycle (needs a GREY vertex).
- Declaring a process deadlocked just because it waits for a deadlocked process: it is blocked forever too, but say so explicitly ("P3 is also blocked because it waits on the cycle").
- Forgetting that a process with no request edges can always be reduced.

## 12. Viva quick answers

- **What is a RAG?** A directed graph of processes and resources with request and assignment edges.
- **Request vs assignment edge?** $P \to R$ is waiting; $R \to P$ is holding.
- **What is a claim edge?** A dashed $P \dashrightarrow R$ meaning "may request later"; used for avoidance.
- **No cycle?** No deadlock, always.
- **Cycle with single instances?** Deadlock.
- **Cycle with multiple instances?** Maybe; reduce the graph.
- **What is a wait-for graph?** The RAG with resource nodes removed, $P_i \to P_j$ if $P_i$ waits for a resource held by $P_j$.
- **Cost of cycle detection?** $O(n^2)$ for $n$ processes.
- **Can the wait-for graph handle multiple instances?** No.
- **Where is it used in practice?** Database lock managers (e.g. transaction deadlock detection), and debugging tools.

## Summary

- RAG: circles (processes), rectangles with dots (instances); request $P \to R$, assignment $R \to P$, claim $P \dashrightarrow R$.
- No cycle ⇒ no deadlock; cycle + single instances ⇒ deadlock; cycle + multiple instances ⇒ maybe (reduce).
- Example C (P1 → R1 → P3 → R2 → P1 with free-able instances held by P2, P4) is the standard "cycle without deadlock".
- Wait-for graph: collapse $P_i \to R \to P_j$ to $P_i \to P_j$; deadlock ⇔ cycle; DFS with grey/black colours, $O(n^2)$.
- Claim edges give single-instance avoidance: grant only if no cycle results.

**Further reading:** Silberschatz, Galvin & Gagne, *Operating System Concepts*, chapter "Deadlocks" (resource-allocation graph, wait-for graph); Holt, "Some Deadlock Properties of Computer Systems", *Computing Surveys*, 1972; Tanenbaum & Bos, *Modern Operating Systems*, "Deadlock modeling".
