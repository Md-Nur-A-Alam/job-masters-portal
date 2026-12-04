# Resource Allocation Graph & Wait-for Graph

**Draw it, find the cycle, decide the deadlock**

Operating Systems · Deadlocks

Note: Start by drawing two circles and two boxes on the board and asking: "How would you *see* a deadlock?" The RAG is the answer. Duration: about 40 minutes plus a 10-minute exercise.

---

## Today's plan

1. Notation: vertices and three edge types
2. Cycle ⇒ deadlock? The exact rules
3. Three worked graphs
4. Graph reduction for multiple instances
5. Wait-for graph and DFS cycle detection
6. Claim edges, exam patterns

Note: Tell students that the figure itself carries marks: a wrongly drawn edge loses marks even if the conclusion is right.

---

## Notation

| Symbol | Meaning |
|---|---|
| `(P1)` circle | process |
| `[R1 ● ●]` rectangle | resource type, dots = instances |
| P → R | **request** (waiting) |
| R → P | **assignment** (holding), from a dot |
| P ⇢ R | **claim** (may request; avoidance) |

Note: Emphasise: request edge touches the rectangle's border, assignment edge leaves from a specific dot. Ask a student to draw "P2 holds one of three printers".

---

## Edge life cycle

```text
claim  P ⇢ R
   ↓ request
request  P → R
   ↓ granted
assignment  R → P
   ↓ released
back to claim (or nothing)
```

Note: Point out that this is just request → use → release from the deadlock lecture, drawn as edges.

---

## The rules

| Graph | Verdict |
|---|---|
| No cycle | **No deadlock** |
| Cycle, single instances | **Deadlock** |
| Cycle, multiple instances | **Maybe**: reduce the graph |

Cycle = picture of **circular wait**

Note: Write "necessary, sufficient only for single instance" under the table. Ask: "Why can multiple instances save us?" Someone outside the cycle may release.

---

## Example A: no cycle

```text
(P1)─req─▶[R1 ●]─▶(P2)─req─▶[R3 ●]─▶(P3)
  ▲                 ▲                 ▲
  └──[R2 ● ●]───────┘     [R4 ●●●]────┘
```

No cycle → **no deadlock** · P3 → P2 → P1 finish

Note: Walk the reduction: P3 needs nothing, releases R3; P2 gets R3, releases R1; P1 gets R1.

---

## Example B: add P3 → R2

```text
C1: P1 → R1 → P2 → R3 → P3 → R2 → P1
C2: P2 → R3 → P3 → R2 → P2
```

Both R2 instances held by P1, P2 (inside the cycles)

**Deadlock: P1, P2, P3**

Note: Stress that R2 has two instances, so we had to check: both holders are inside the cycles, so nobody can help.

---

## Example C: cycle, no deadlock

```text
(P1)─req─▶[R1 ● ●]─▶(P3)
  ▲          │        │ req
  │          ▼        ▼
  │        (P2)    [R2 ● ●]─▶(P4)
  └──────────────────┘
```

Cycle P1 → R1 → P3 → R2 → P1, but **P2, P4** are free → finish → cycle breaks

Note: This is the most-asked counterexample. Ask the class to find the cycle first, then ask "is anyone outside the cycle holding an instance?"

---

## Graph reduction

```text
repeat
  pick P whose requests can all be met now
  delete P's edges; its instances become free
until stuck
all reduced → no deadlock; else leftovers are deadlocked
```

Example C: P2 → P4 → P1 → P3 ✓

Note: Show the matrix view: Allocation from assignment edges, Request from request edges, Available = instances − assignments. Reduction = the detection algorithm.

---

## The wait-for graph

Single instances only:

$$P_i \to R \to P_j \;\Rightarrow\; P_i \to P_j$$

**Deadlock ⇔ cycle** in the wait-for graph

Not valid for multiple instances

Note: Ask why multiple instances break it: if two processes hold an instance, whom does Pi "wait for"?

---

## Converting: the data

Single-instance R1–R5

- Held: R1→P2, R2→P3, R3→P4, R4→P1, R5→P5
- Wants: P1→R1, P2→R2, P2→R3, P3→R3, P4→R4, P4→R5

Note: Let students do the conversion in pairs for two minutes before the next slide.

---

## Converting: the result

```text
P1 ◀──────────────────┐
▼                     │
P2 ──▶ P3 ──▶ P4 ─────┘
│             ▲  └──▶ P5
└─────────────┘
```

Cycles: P1→P2→P3→P4→P1, P1→P2→P4→P1

**Deadlocked: P1–P4** · P5 is not

Note: Variant: remove P4's request for R4; the edge P4 → P1 vanishes and the graph is acyclic, so no deadlock.

---

## DFS cycle detection

- Colours: **white** (new), **grey** (on path), **black** (done)
- Edge to a **grey** vertex = back edge = **cycle**
- Edge to black ≠ cycle
- Adjacency matrix: **O(n²)**

Note: Trace DFS from P1 on the previous graph: P1 grey, P2 grey, P3 grey, P4 grey, edge P4 → P1 hits grey: cycle. Ask why a black hit is not a cycle (P2 → P4 after P4 finished).

---

## Claim edges (avoidance)

```text
R1 → P1,  P2 → R1,  P1 ⇢ R2,  P2 ⇢ R2   (R2 free)
```

- P2 asks for R2 → would make R2 → P2 → R1 → P1 ⇢ R2: **cycle → refuse**
- P1 asks for R2 → no cycle → **grant**

Note: Resources are free, yet a request is refused: this is avoidance, same spirit as Banker's algorithm.

---

## Exam patterns

- Draw the RAG from a description
- Cycle? → deadlock? (check instances)
- Give a cycle **without** deadlock
- Convert RAG → wait-for graph
- Detection cost: **O(n²)** WFG, **O(m·n²)** matrix

Note: Remind them to label every edge as request or assignment in the exam figure.

---

## Summary

- Request P → R, assignment R → P, claim P ⇢ R
- No cycle ⇒ safe from deadlock
- Single instance: cycle ⇔ deadlock
- Multiple instances: reduce the graph
- WFG: collapse resources; DFS grey/black

**Exercise:** R1 (2: P1, P3), R2 (1: P2); P1 wants R2, P2 wants R1. Deadlock?

Note: Answer: cycle P1 → R2 → P2 → R1 → P1 exists, but P3 is not waiting. P3 finishes and frees an R1 instance → P2 finishes, frees R2 → P1 finishes. No deadlock.
