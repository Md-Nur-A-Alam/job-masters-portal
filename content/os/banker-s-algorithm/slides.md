# Banker's Algorithm

**Deadlock avoidance** with safe states

Operating Systems · Deadlocks

Note: Open with the bank analogy: a bank with limited cash and customers with fixed credit lines. Ask the class: "How much can the bank lend today without risking that some customer can never be paid?" That is exactly the question this algorithm answers. Duration: about 40 minutes plus a 10-minute exercise.

---

## Today's plan

1. Safe state, unsafe state, safe sequence
2. Four data structures and two formulas
3. The safety algorithm
4. The resource-request algorithm
5. One full worked example
6. Exam patterns, limits, comparison

Note: Tell students the outcome: by the end they can decide, on paper, whether any request can be granted. That is a guaranteed exam question.

---

## Where it fits

| Strategy | Idea |
|---|---|
| Prevention | Break a Coffman condition |
| **Avoidance** | **Never enter an unsafe state** |
| Detection | Let it happen, find it, recover |
| Ignore | "Ostrich" approach |

Banker's algorithm = **avoidance** · Dijkstra, 1965

Note: Recall the four Coffman conditions from the previous class. Prevention attacks a condition; avoidance needs extra knowledge (maximum claims) and decides per request.

---

## Safe vs unsafe

- **Safe:** some order ⟨P₁ … Pₙ⟩ lets **every** process finish
- **Unsafe:** no such order exists
- Safe → **no deadlock possible**
- Unsafe → deadlock **possible, not certain**

> Deadlocked ⊂ Unsafe. Unsafe ≠ deadlock.

Note: Draw three nested regions on the board: safe (largest), unsafe, deadlock inside unsafe. Ask: "Is every unsafe state a deadlock?" Wait for answers before revealing "no".

---

## Assumptions

- Fixed number of processes and resources
- Each process declares its **maximum claim** in advance
- A process with all its maximum **finishes** and releases everything
- Requests may be made to **wait**

Note: These assumptions become the limitations at the end of the class. Plant that now: "remember these, we'll criticise them later".

---

## Data structures (n processes, m types)

| Name | Meaning |
|---|---|
| Available[m] | free instances now |
| Max[n][m] | maximum claim |
| Allocation[n][m] | currently held |
| Need[n][m] | may still request |

$$\text{Need} = \text{Max} - \text{Allocation}$$
$$\text{Available} = \text{Total} - \sum \text{Allocation}$$

Note: Stress the vector comparison rule: X ≤ Y only if every component is ≤. Show the counterexample (6,0,0) vs (5,3,2): the sum is smaller, but it is NOT ≤.

---

## Safety algorithm

```text
Work = Available; Finish[*] = false
repeat:
  find i: !Finish[i] and Need[i] <= Work
  Work += Allocation[i]; Finish[i] = true
until no such i
safe  ⇔  all Finish[i] == true
```

Cost: **O(m · n²)**

Note: Ask why we add Allocation, not Max. Answer: the Need it borrowed came out of Work, so the net return is exactly Allocation.

---

## Resource-request algorithm

1. Request ≤ Need? else **error** (exceeded claim)
2. Request ≤ Available? else **wait**
3. **Pretend** to allocate (update Available, Allocation, Need)
4. Safe? → **grant** · Unsafe → **wait + roll back**

Note: Distinguish error from wait. Error is a bug in the process; wait is normal.

---

## Example: the data

Total (A, B, C) = **(10, 5, 7)**

| | Alloc | Max | Need |
|---|---|---|---|
| P0 | 0 1 0 | 7 5 3 | 7 4 3 |
| P1 | 2 0 0 | 3 2 2 | 1 2 2 |
| P2 | 3 0 2 | 9 0 2 | 6 0 0 |
| P3 | 2 1 1 | 2 2 2 | 0 1 1 |
| P4 | 0 0 2 | 4 3 3 | 4 3 1 |

Available = (10,5,7) − (7,2,5) = **(3, 3, 2)**

Note: Let students compute Need themselves for two minutes before revealing the column.

---

## Example: safety run

| Step | Pick | Work after |
|---|---|---|
| start | | 3 3 2 |
| 1 | P1 | 5 3 2 |
| 2 | P3 | 7 4 3 |
| 3 | P4 | 7 4 5 |
| 4 | P0 | 7 5 5 |
| 5 | P2 | **10 5 7** = Total ✓ |

**Safe:** ⟨P1, P3, P4, P0, P2⟩

Note: Point out the self-check: final Work must equal Total. Mention other safe sequences are also correct.

---

## Example: three requests

- **P1 asks (1,0,2):** ≤ Need ✓ ≤ Avail ✓ → Avail (2,3,0) → still safe → **grant**
- **P4 asks (3,3,0):** > Available (2,3,0) → **wait**
- **P0 asks (0,2,0):** ≤ Need ✓ ≤ Avail ✓ → Avail (2,1,0) → nobody can finish → **unsafe → wait**

> Resources were free, yet P0 waits. That is avoidance.

Note: This is the "aha" slide. Ask: "Resources are free, why refuse?" Let them discover that the guarantee would be lost.

---

## Single resource & minimum resources

- 12 drives; Max (10, 4, 9), Held (5, 2, 2) → safe ⟨P1, P0, P2⟩
- Give P2 one more → unsafe

$$R_{\min} = n(k-1) + 1$$

3 processes × need 2 → **4** instances

Note: Explain the worst case: everyone holds k−1 and waits for one more; one extra unit breaks the stalemate.

---

## Exam patterns

- Find **Need** / **Available** / **Total**
- Is the state safe? Give a **safe sequence**
- Can request **X** by **Pi** be granted **immediately**?
- Find the minimum **x** for a safe state
- Why isn't it used in real OSs?

Note: Tell them to always draw the table and end with Work = Total. Marks are given for the steps.

---

## Limitations

- Maximum claims rarely known in advance
- Processes and devices change dynamically
- O(m·n²) on every request
- Low utilisation: may refuse while resources are free

Used in: admission control, some real-time systems, lock managers, capacity planning

Note: Connect back to the assumptions slide.

---

## Avoidance vs others

| | Prevention | Avoidance | Detection |
|---|---|---|---|
| Future info | No | **Max claims** | No |
| Acts | Design time | Each request | Periodically |
| Utilisation | Low | Medium | High |

Detection algorithm = safety algorithm with **Request** instead of **Need**

Note: The detection-vs-safety difference is a favourite viva question.

---

## Summary

- Keep the system **safe** → no deadlock
- **Need = Max − Allocation**
- Safety: Need ≤ Work → Work += Allocation
- Request: ≤ Need → ≤ Available → pretend → safe?
- **n(k−1)+1** minimum resources
- O(m·n²); rarely used in general OSs

**Exercise:** P3 requests (0,1,0) in the original state: grant or wait?

Note: Exercise answer: Request ≤ Need (0,1,1) ✓, ≤ Available (3,3,2) ✓, new Available (3,2,2): P1 can run → (5,2,2) → P3 Need (0,0,1) → (7,4,3) → P4 → (7,4,5) → P0 → (7,5,5) → P2 → (10,5,7). Safe → grant.
