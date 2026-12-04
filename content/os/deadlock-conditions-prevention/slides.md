# Deadlock Conditions & Prevention

**Four conditions, break one, and deadlock is impossible**

Operating Systems · Deadlocks

Note: Start with a picture of four cars gridlocked at a crossroads. Ask: "Who should move first?" Nobody can, and that is deadlock. Duration: about 40 minutes plus a 10-minute exercise.

---

## Today's plan

1. Definition: deadlock, starvation, livelock
2. The four Coffman conditions
3. Prevention: breaking each condition
4. Avoidance in one slide
5. Detection algorithm with an example
6. Recovery, comparison, exam patterns

Note: Tell students this is a four-star topic: almost every written exam has "state the necessary conditions and how to prevent them".

---

## Definition

A set of processes is **deadlocked** when each waits for an event that only another process **in the set** can cause.

```text
T1: lock(A) ... lock(B)   ← waits for B
T2: lock(B) ... lock(A)   ← waits for A
```

Resource use: **request → use → release**

Note: Act it out with two students and two board markers: each holds one and wants the other's. Ask: "Is anyone running?"

---

## Deadlock vs starvation vs livelock

| | Running? | Progress |
|---|---|---|
| Deadlock | No, all blocked | None in the set |
| Starvation | Others run | Victim never served |
| Livelock | Yes, busy retrying | None |

Livelock: two people in a corridor stepping aside together

Note: Viva favourite. Starvation is cured by aging; livelock by random back-off.

---

## The four necessary conditions

1. **Mutual exclusion:** a non-sharable resource
2. **Hold and wait:** hold one, wait for another
3. **No preemption:** only voluntary release
4. **Circular wait:** P0 → P1 → … → Pn → P0

All four must hold **simultaneously** (Coffman, 1971)

Note: Map each condition onto the two-marker demo. Ask which condition would disappear if one student could grab the marker from the other (no preemption).

---

## Necessary vs sufficient

- All four are **necessary**
- Single instance per type: circular wait ⇒ **deadlock**
- Multiple instances: a cycle may exist **without** deadlock
- Circular wait implies hold and wait

Note: Promise the counterexample in the RAG class. Key exam sentence: "necessary, and sufficient only for single-instance resources".

---

## Breaking mutual exclusion & hold and wait

- **ME:** share what you can (read-only files, spooling); a mutex cannot be shared → usually **impossible**
- **H&W A:** request everything at the start
- **H&W B:** request only when holding nothing
- Cost: **low utilisation, starvation**

Note: Use the DVD → disk → printer example: under protocol A the printer is held idle for the whole copy and sort.

---

## Breaking no preemption

- Failed request → **release everything** held, retry later
- Or preempt from a process that is itself waiting
- Works for **CPU registers, memory**
- Fails for **printers, mutexes** (state cannot be saved)

Note: Ask: "Why does CPU scheduling never deadlock?" Because the CPU is preemptible.

---

## Breaking circular wait (the practical one)

Order resources: F(tape)=1, F(disk)=5, F(printer)=12

Request only in **increasing** F

Proof: a cycle would need

$$F(R_0) < F(R_1) < \dots < F(R_n) < F(R_0)$$

Contradiction ∎

Note: Write the proof fully on the board; it is a 3-mark question. Mention Linux lockdep and "lock the smaller account ID first" for bank transfers.

---

## Prevention at a glance

| Condition | Break by | Cost |
|---|---|---|
| Mutual exclusion | Sharing, spooling | Rarely possible |
| Hold & wait | All-at-once | Utilisation, starvation |
| No preemption | Preempt | Only saveable state |
| Circular wait | **Ordering** | Discipline |

Note: Students should be able to reproduce this table from memory. Give them 30 seconds to cover it and recite.

---

## Avoidance in one slide

- Processes declare **maximum** needs
- Grant only if the state stays **safe**
- Single instance: **RAG claim edges**
- Multiple instances: **Banker's algorithm**, O(m·n²)

Safe ⇒ no deadlock · deadlock ⊂ unsafe

Note: Point to the Banker's algorithm class for the full method. Today we only place it on the map.

---

## Detection algorithm (multiple instances)

```text
Work = Available
Finish[i] = (Allocation[i] == 0)
repeat: find i, !Finish[i], Request[i] <= Work
        Work += Allocation[i]; Finish[i] = true
Finish[i] == false  ⇒  Pi deadlocked
```

Uses **Request**, not Need · O(m·n²)

Note: Ask the class to spot the two differences from the safety algorithm. Explain the optimism: if a process can get what it asks for now, assume it finishes.

---

## Example: is it deadlocked?

Total (4,3,3) · Available **(1,0,0)**

| P | Alloc | Request |
|---|---|---|
| P0 | 1 0 1 | 0 2 0 |
| P1 | 1 1 0 | 1 0 0 |
| P2 | 0 1 1 | 0 0 2 |
| P3 | 1 1 0 | 0 2 1 |
| P4 | 0 0 1 | 2 0 0 |

Note: Let students compute Available themselves: 4,3,3 minus column sums 3,3,3. Then ask who can run first (P1).

---

## Example: the answer

| Pick | Work |
|---|---|
| start | 1 0 0 |
| P1 | 2 1 0 |
| P4 | 2 1 1 |
| P0, P2, P3 | stuck |

**Deadlocked: {P0, P2, P3}**

Abort any one of them (e.g. P3 → Available (2,1,0)) and all finish

Note: Re-run after aborting P3: P1 → (3,2,0), P4 → (3,2,1), P0 → (4,2,2), P2 → (4,3,3). Victim choice then depends on cost.

---

## Recovery

- **Terminate all** deadlocked processes, or **one at a time**
- Victim cost: priority, time used/left, resources held, interactive?
- **Preempt** resources: select victim → **roll back** → avoid **starvation**
- Count rollbacks in the cost

Note: Ask: "If we always pick the cheapest victim, what can go wrong?" Same process starves.

---

## Strategies compared

| | Prevention | Avoidance | Detection | Ignore |
|---|---|---|---|---|
| Info | None | Max claims | None | None |
| Utilisation | Low | Medium | High | High |
| Cost | Low | Per request | Periodic | Zero |
| Used in | Lock order | RT systems | Databases | Linux/Windows |

Note: Explain why the ostrich approach is rational for desktops: deadlocks are rare and reboot is cheap compared with constant checking.

---

## Exam patterns

- State and explain the **four conditions**
- How to **prevent** each, with disadvantages
- **Prove** ordering prevents circular wait
- Run the **detection** algorithm; list deadlocked processes
- **n(k−1)+1** minimum resources; ⌊(R−1)/(k−1)⌋ max processes

Note: Quick numbers: 4 processes needing 3 each → 9 instances; 6 instances, each needs 3 → at most 2 processes.

---

## Summary

- Deadlock needs all four Coffman conditions
- Prevention: break one (ordering is practical)
- Avoidance: safe states (Banker's)
- Detection: Request-based algorithm / wait-for cycle
- Recovery: terminate or preempt + rollback

**Exercise:** 5 processes, each needs at most 2 printers. Minimum printers for guaranteed deadlock freedom?

Note: Answer: n(k−1)+1 = 5 × 1 + 1 = 6. With 5 printers, each process could hold one and wait for a second.
